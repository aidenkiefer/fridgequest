// A private local Supabase stack for the recipe smoke run.
//
// Everything here refuses to act on anything but our own project: a copy of the
// repo's supabase/ folder in a temp workdir, with its own project id and ports.
// The CLI is always called with --workdir, and the stack identity (workdir and
// loopback API port) is verified before any reset, stop or query.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const PORTS = { api: 56421, db: 56422, shadow: 56423 };
export const PROJECT_ID = "fq-recipe-smoke";
export const API_URL = `http://127.0.0.1:${PORTS.api}`;
const CLI = ["--yes", "supabase@3.8.0"];
// The CLI's native (no Docker) stack. Mail, studio and friends are not needed.
const EXCLUDE = "studio,mail,analytics,pooler,realtime,functions";

export const workdir = join(process.env.FQ_SMOKE_TMP || tmpdir(), "fq-recipe-smoke-stack");

const cliEnv = { ...process.env, SUPABASE_EXPERIMENTAL_STACK_ENABLED: "1" };

function stripJsonComments(text) {
  let out = "";
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      out += c;
      if (c === "\\") out += text[++i];
      else if (c === '"') inString = false;
    } else if (c === '"') {
      inString = true;
      out += c;
    } else if (c === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i++;
      out += "\n";
    } else if (c === "/" && text[i + 1] === "*") {
      i += 2;
      while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++;
      i++;
    } else out += c;
  }
  return out.replace(/,(\s*[}\]])/g, "$1");
}

/** Copy supabase/ into the temp workdir with our own project id and ports. */
export function prepareWorkdir(repoRoot) {
  mkdirSync(workdir, { recursive: true });
  const target = join(workdir, "supabase");
  rmSync(target, { recursive: true, force: true });
  cpSync(join(repoRoot, "supabase"), target, { recursive: true });
  const config = JSON.parse(stripJsonComments(readFileSync(join(target, "config.jsonc"), "utf8")));
  config.project_id = PROJECT_ID;
  config.api = { ...config.api, port: PORTS.api };
  config.db = { ...config.db, port: PORTS.db, shadow_port: PORTS.shadow };
  config.auth = {
    ...config.auth,
    site_url: "http://127.0.0.1:3130",
    additional_redirect_urls: ["http://127.0.0.1:3130"],
  };
  config.studio = { enabled: false };
  config.local_smtp = { enabled: false };
  // Only the copy is rewritten. The repo's supabase/config.jsonc is never touched.
  writeFileSync(join(target, "config.jsonc"), `${JSON.stringify(config, null, 2)}\n`);
}

function cli(args, { allowFail = false } = {}) {
  mkdirSync(workdir, { recursive: true });
  const result = spawnSync("npx", [...CLI, "--workdir", workdir, ...args], {
    env: cliEnv,
    encoding: "utf8",
    cwd: workdir,
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status !== 0 && !allowFail) {
    throw new Error(`supabase ${args[0]} failed:\n${(result.stdout + result.stderr).slice(-2000)}`);
  }
  return result;
}

function parseJson(text) {
  const start = text.indexOf("{");
  if (start < 0) throw new Error(`No JSON in CLI output: ${text.slice(0, 300)}`);
  return JSON.parse(text.slice(start));
}

/** Status of the stack for our workdir, or null if it is not running. */
export function status() {
  const result = cli(["status", "--output-format", "json"], { allowFail: true });
  if (result.status !== 0) return null;
  const data = parseJson(result.stdout);
  if (data.lifecycle !== "running") return null;
  return data;
}

/** Throw unless the status is our stack: our workdir and our loopback ports. */
export function assertOwnStack(data) {
  if (!data) throw new Error("The recipe smoke stack is not running.");
  const problems = [];
  if (data.identity?.project_root !== workdir) problems.push(`project_root ${data.identity?.project_root}`);
  if (data.env?.API_URL !== API_URL) problems.push(`API_URL ${data.env?.API_URL}`);
  if (data.endpoints?.["database.sql"]?.port !== PORTS.db) problems.push("database port");
  if (data.endpoints?.["database.sql"]?.address !== "127.0.0.1") problems.push("database address");
  if (problems.length) throw new Error(`Refusing to touch a stack that is not ours: ${problems.join(", ")}`);
  return data;
}

/** The URL and publishable key the app under test may use. Loopback and our port only. */
export function appConnection(data) {
  assertOwnStack(data);
  const url = new URL(data.env.API_URL);
  if (url.hostname !== "127.0.0.1" || Number(url.port) !== PORTS.api) {
    throw new Error(`Unexpected Supabase URL ${data.env.API_URL}`);
  }
  if (!data.env.PUBLISHABLE_KEY) throw new Error("The stack reported no publishable key.");
  return { url: data.env.API_URL, key: data.env.PUBLISHABLE_KEY };
}

export function start() {
  cli(["start", "-x", EXCLUDE]);
  return assertOwnStack(status());
}

/** Rebuild the database from migrations and seeds. Local data of our stack only. */
export function reset() {
  assertOwnStack(status());
  cli(["db", "reset"]);
}

export function stop() {
  const data = status();
  if (!data) return false;
  assertOwnStack(data);
  cli(["stop", "--stack", data.identity.id]);
  return true;
}

let verified = false;
/** Run SQL as the database owner on our stack. For fixtures and for checking results. */
export function sql(query) {
  if (!verified) {
    assertOwnStack(status());
    verified = true;
  }
  const result = cli(["db", "query", query], { allowFail: true });
  if (result.status !== 0) {
    throw new Error(`SQL failed: ${(result.stdout + result.stderr).slice(-800)}\n${query}`);
  }
  // Statements that return no rows print only a command tag such as "DO".
  return result.stdout.includes("{") ? (parseJson(result.stdout).rows ?? []) : [];
}

/** Several statements in one call, for fixtures that return nothing. */
export const sqlMany = (statements) => sql(`do $qa$ begin\n${statements}\nend $qa$;`);

/** SQL string literal for synthetic fixture values. */
export const lit = (value) => (value === null ? "null" : `'${String(value).replaceAll("'", "''")}'`);

export function pidsListening(port) {
  try {
    return execFileSync("ss", ["-ltnH", `sport = :${port}`], { encoding: "utf8" }).trim().length > 0;
  } catch {
    return false;
  }
}
