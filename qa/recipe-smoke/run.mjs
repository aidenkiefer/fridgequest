#!/usr/bin/env node
// Recipe smoke harness. One command: prepare a private local Supabase stack,
// seed it, build and start the app on port 3130, drive it with Playwright, and
// clean up whatever it started. See README.md.
import { strict as assert } from "node:assert";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { ACCOUNTS, seedStarter } from "./fixtures/data.mjs";
import * as app from "./lib/app.mjs";
import * as stack from "./lib/stack.mjs";
import { KnownIssues } from "./scenarios/context.mjs";
import { signUp } from "./lib/ui.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..", "..");
const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const only = args.find((arg) => arg.startsWith("--only="))?.slice(7).split(",");
const evidenceDir = process.env.FQ_EVIDENCE_DIR || join(here, "output");
const pidFile = join(stack.workdir, "app.pid");

const scenarioFiles = [
  "01-pantry-tick",
  "02-version-of-starter",
  "03-measures",
  "09-custom-ingredients",
  "04-cook-owned-copy",
  "05-friends",
  "06-viewports",
  "07-cosmetics",
  "08-loot-box",
  "10-profile",
  "11-gifts",
  "12-home",
  "13-pantry-grid",
  "14-recipe-meals",
  "15-background-quest",
  "16-admin",
  "17-quests",
  "18-shinies",
];

function log(message) {
  console.log(`[smoke] ${message}`);
}

async function stopEverything({ app: running, browser, keep }) {
  await browser?.close().catch(() => {});
  if (keep) {
    log("Keeping the stack and app running. Stop them with: node run.mjs --stop");
    return;
  }
  await app.stopApp(running);
  rmSync(pidFile, { force: true });
  try {
    if (stack.stop()) log("Stopped the local stack.");
  } catch (error) {
    console.error(`[smoke] Could not stop the stack safely: ${error.message}`);
    process.exitCode = 1;
  }
}

/** --stop: end a run left going by --keep. Only our own app group and stack. */
async function stopKept() {
  if (existsSync(pidFile)) {
    const pid = Number(readFileSync(pidFile, "utf8"));
    if (app.portOwnedByGroup(pid)) {
      await app.stopApp({ child: { pid }, exited: new Promise(() => {}) });
      log(`Stopped the app (process group ${pid}).`);
    } else {
      log(`Process ${pid} is not serving port ${app.APP_PORT}. Left alone.`);
    }
    rmSync(pidFile, { force: true });
  }
  if (stack.stop()) log("Stopped the local stack.");
  else log("No local stack was running for this harness.");
}

async function main() {
  if (flag("stop")) return stopKept();

  const state = { app: null, browser: null, keep: flag("keep") };
  let cleaned = false;
  const cleanup = async () => {
    if (cleaned) return;
    cleaned = true;
    await stopEverything(state);
  };
  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.once(signal, () => cleanup().finally(() => process.exit(130)));
  }

  const results = [];
  const known = new KnownIssues();
  try {
    // 1. Ports and stack.
    if (stack.status() === null && stack.pidsListening(stack.PORTS.api)) {
      throw new Error(`Port ${stack.PORTS.api} is in use by something that is not this harness's stack.`);
    }
    if (stack.pidsListening(app.APP_PORT)) throw new Error(`Port ${app.APP_PORT} is already in use.`);
    stack.prepareWorkdir(repoRoot);
    log("Starting the private local stack…");
    const status = stack.start();
    const connection = stack.appConnection(status);
    log(`Stack ${status.identity.id.slice(0, 12)} at ${connection.url} (workdir ${stack.workdir})`);
    stack.reset();
    seedStarter();

    // 2. App.
    log("Building the app against the local stack…");
    const built = app.build(repoRoot, connection, { reuse: flag("reuse-build") });
    log(`Build ${built}.`);
    app.assertBuildTargetsStack(repoRoot, connection);
    mkdirSync(evidenceDir, { recursive: true });
    state.app = await app.startApp(repoRoot, connection, join(evidenceDir, "app.log"));
    writeFileSync(pidFile, String(state.app.child.pid));
    assert.equal(app.runningEnv(state.app.child.pid, "NEXT_PUBLIC_SUPABASE_URL"), connection.url);
    assert.equal(app.runningEnv(state.app.child.pid, "SUPABASE_SERVICE_ROLE_KEY"), null);
    log(`App running at ${app.BASE_URL}, wired to ${connection.url} only.`);

    // 3. Browser and accounts. This is the first write; the checks above passed.
    state.browser = await chromium.launch({ headless: !flag("headed") });
    const violations = [];
    const cooks = {};
    for (const who of Object.keys(ACCOUNTS)) cooks[who] = await signUp(state.browser, app.BASE_URL, violations, who);
    log(`Signed up ${Object.values(ACCOUNTS).map((a) => a.email).join(", ")} through the form.`);

    const ctx = {
      browser: state.browser,
      base: app.BASE_URL,
      violations,
      cooks,
      known,
      evidenceDir,
      stackUrl: connection.url,
      publishableKey: connection.key,
    };

    // 4. Scenarios.
    for (const file of scenarioFiles) {
      const number = file.slice(0, 2);
      if (only && !only.includes(String(Number(number))) && !only.includes(number)) continue;
      const scenario = await import(`./scenarios/${file}.mjs`);
      const started = Date.now();
      violations.length = 0;
      try {
        await scenario.run(ctx);
        assert.deepEqual(violations, [], `Requests left the local stack: ${violations.join(", ")}`);
        results.push({ name: scenario.name, ok: true, ms: Date.now() - started });
        log(`PASS  ${scenario.name} (${Date.now() - started} ms)`);
      } catch (error) {
        results.push({ name: scenario.name, ok: false, error });
        log(`FAIL  ${scenario.name}\n${error.stack ?? error}`);
        for (const [who, cook] of Object.entries(cooks)) {
          for (const [i, page] of cook.context.pages().entries()) {
            await page.screenshot({ path: join(evidenceDir, `fail-${number}-${who}-${i}.png`), fullPage: true }).catch(() => {});
          }
        }
      }
    }
  } catch (error) {
    results.push({ name: "setup", ok: false, error });
    log(`SETUP FAILED\n${error.stack ?? error}`);
  } finally {
    await cleanup();
  }

  console.log("\n=== Recipe smoke results ===");
  for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}`);
  for (const k of known.items) {
    console.log(`${k.state === "known-failure" ? "KNOWN" : "FIXED?"}  ${k.id}: ${k.summary}${k.detail ? ` [${k.detail}]` : ""}`);
  }
  const failed = results.filter((r) => !r.ok);
  console.log(failed.length ? `\n${failed.length} failed.` : `\nAll ${results.length} passed.`);
  if (failed.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
