// Build and run the app under test against the private stack. Production build
// and `next start` are steadier than `next dev`. The app gets its Supabase URL
// and publishable key only from the stack's own status, as process environment.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, openSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workdir } from "./stack.mjs";

export const APP_PORT = 3130;
export const BASE_URL = `http://127.0.0.1:${APP_PORT}`;

function appEnv({ url, key }) {
  const env = {};
  for (const name of ["PATH", "HOME", "LANG", "TMPDIR", "SHELL", "USER"]) {
    if (process.env[name]) env[name] = process.env[name];
  }
  return {
    ...env,
    NEXT_TELEMETRY_DISABLED: "1",
    NEXT_PUBLIC_SUPABASE_URL: url,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
    // No service role, VAPID keys or cron secret: the smoke run needs none.
  };
}

function nextBin(repoRoot) {
  return join(repoRoot, "node_modules", "next", "dist", "bin", "next");
}

function envFilesIn(repoRoot) {
  // Names only. Their contents are never read.
  return readdirSync(repoRoot).filter((name) => /^\.env(\..*)?$/.test(name) && name !== ".env.example");
}

const stampPath = join(workdir, "build-stamp.json");

export function build(repoRoot, connection, { reuse }) {
  const stamp = JSON.stringify(connection);
  if (reuse && existsSync(join(repoRoot, ".next", "BUILD_ID")) && existsSync(stampPath)) {
    if (readFileSync(stampPath, "utf8") === stamp) return "reused";
    console.log("The existing build used different Supabase settings. Rebuilding.");
  }
  const result = spawnSync(process.execPath, [nextBin(repoRoot), "build"], {
    cwd: repoRoot,
    env: appEnv(connection),
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status !== 0) {
    throw new Error(`next build failed:\n${(result.stdout + result.stderr).slice(-3000)}`);
  }
  writeFileSync(stampPath, stamp);
  return "built";
}

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else if (name.endsWith(".js")) files.push(path);
  }
  return files;
}

/** The shipped browser code points at our stack and at no hosted Supabase project. */
export function assertBuildTargetsStack(repoRoot, connection) {
  const chunks = walk(join(repoRoot, ".next", "static"));
  const text = chunks.map((file) => readFileSync(file, "utf8")).join("\n");
  if (!text.includes(connection.url)) throw new Error("The build does not contain the local stack URL.");
  if (/https?:\/\/[a-z0-9-]+\.supabase\.(co|in|net)/i.test(text)) {
    throw new Error("The build mentions a hosted Supabase URL.");
  }
}

export async function startApp(repoRoot, connection, logPath) {
  const stray = envFilesIn(repoRoot);
  if (stray.length) {
    throw new Error(`Env files in the repo root (${stray.join(", ")}) could redirect the app. Remove them for this run.`);
  }
  const log = openSync(logPath, "w");
  const child = spawn(process.execPath, [nextBin(repoRoot), "start", "-p", String(APP_PORT), "-H", "127.0.0.1"], {
    cwd: repoRoot,
    env: appEnv(connection),
    detached: true,
    stdio: ["ignore", log, log],
  });
  child.unref();
  const exited = new Promise((resolve) => child.once("exit", resolve));
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`next start exited early. See ${logPath}`);
    try {
      const response = await fetch(`${BASE_URL}/login`);
      if (response.ok) break;
    } catch {
      /* not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  if (Date.now() >= deadline) throw new Error(`The app did not start. See ${logPath}`);
  return { child, exited };
}

/** What the running process was told, read from its own environment (Linux). */
export function runningEnv(pid, name) {
  try {
    const raw = readFileSync(`/proc/${pid}/environ`, "utf8");
    return raw.split("\0").find((entry) => entry.startsWith(`${name}=`))?.slice(name.length + 1) ?? null;
  } catch {
    return null;
  }
}

/** Stop only the process group we started. */
export async function stopApp(app) {
  const pid = app?.child?.pid;
  if (!pid) return;
  const signalGroup = (signal) => {
    try {
      process.kill(-pid, signal);
    } catch {
      /* already gone */
    }
  };
  signalGroup("SIGTERM");
  await Promise.race([app.exited, new Promise((resolve) => setTimeout(resolve, 5000))]);
  await new Promise((resolve) => setTimeout(resolve, 300));
  // Sweep anything left in our own process group.
  signalGroup("SIGKILL");
}

/** True when the process listening on our port belongs to process group `pgid`. */
export function portOwnedByGroup(pgid) {
  try {
    const out = execFileSync("ss", ["-ltnpH", `sport = :${APP_PORT}`], { encoding: "utf8" });
    return [...out.matchAll(/pid=(\d+)/g)].some(([, pid]) => {
      const stat = readFileSync(`/proc/${pid}/stat`, "utf8");
      // Fields after the ")" that closes the command name: state, ppid, pgrp.
      const pgrp = Number(stat.slice(stat.lastIndexOf(")") + 2).split(" ")[2]);
      return pgrp === pgid;
    });
  } catch {
    return false;
  }
}
