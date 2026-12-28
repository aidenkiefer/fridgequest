import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { expirationNudgeCopy, timerDoneCopy } from "./copy.ts";
import {
  addCalendarDays,
  calendarDateInZone,
  isNudgeWorthy,
} from "./dates.ts";
import { isSafePushEndpoint } from "./endpoint.ts";
import {
  parsePushEndpoint,
  parsePushSubscription,
} from "./subscription.ts";
import { getVapidConfig, isPushConfigured } from "./vapid.ts";

const vapidKeys = [
  "VAPID_PUBLIC_KEY",
  "NEXT_PUBLIC_VAPID_PUBLIC_KEY",
  "VAPID_PRIVATE_KEY",
  "VAPID_SUBJECT",
];
const original = Object.fromEntries(
  vapidKeys.map((key) => [key, process.env[key]]),
);

afterEach(() => {
  for (const key of vapidKeys) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
});

test("missing VAPID keys leave push unconfigured", () => {
  for (const key of vapidKeys) delete process.env[key];
  assert.equal(getVapidConfig(), null);
  assert.equal(isPushConfigured(), false);
});

test("reads a VAPID pair and a mailto subject", () => {
  process.env.VAPID_PUBLIC_KEY = " public ";
  process.env.VAPID_PRIVATE_KEY = " private ";
  process.env.VAPID_SUBJECT = "mailto:chef@example.com";
  assert.deepEqual(getVapidConfig(), {
    publicKey: "public",
    privateKey: "private",
    subject: "mailto:chef@example.com",
  });
});

test("accepts only https browser push endpoints", () => {
  assert.equal(
    isSafePushEndpoint("https://fcm.googleapis.com/fcm/send/abc"),
    true,
  );
  assert.equal(
    isSafePushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/x"),
    true,
  );
  assert.equal(isSafePushEndpoint("https://web.push.apple.com/Qxx"), true);
  assert.equal(isSafePushEndpoint("http://fcm.googleapis.com/fcm/send/abc"), false);
  assert.equal(isSafePushEndpoint("https://evil.example/steal"), false);
  assert.equal(isSafePushEndpoint("https://127.0.0.1/push"), false);
});

test("parses a browser subscription and rejects unsafe endpoints", () => {
  const valid = {
    endpoint: "https://fcm.googleapis.com/fcm/send/abc",
    keys: { p256dh: "p256dhKEY_1", auth: "authKEY_12" },
    timeZone: "America/Chicago",
  };
  assert.deepEqual(parsePushSubscription(valid), {
    endpoint: valid.endpoint,
    p256dh: valid.keys.p256dh,
    auth: valid.keys.auth,
    timeZone: "America/Chicago",
  });
  assert.equal(
    parsePushSubscription({ ...valid, endpoint: "https://evil.example/x" }),
    null,
  );
  assert.equal(parsePushEndpoint({ endpoint: valid.endpoint }), valid.endpoint);
});

test("uses the cook's local calendar day and the pantry use-soon window", () => {
  const noonUtc = new Date("2026-12-28T18:00:00Z");
  assert.equal(calendarDateInZone("UTC", noonUtc), "2026-12-28");
  assert.equal(calendarDateInZone("America/Chicago", noonUtc), "2026-12-28");
  const lateUtc = new Date("2026-12-29T04:00:00Z");
  assert.equal(calendarDateInZone("America/Chicago", lateUtc), "2026-12-28");
  assert.equal(addCalendarDays("2026-12-28", 3), "2026-12-31");
  assert.equal(isNudgeWorthy("2026-12-28", "2026-12-28"), true);
  assert.equal(isNudgeWorthy("2026-12-31", "2026-12-28"), true);
  assert.equal(isNudgeWorthy("2027-01-01", "2026-12-28"), false);
  assert.equal(isNudgeWorthy(null, "2026-12-28"), false);
});

test("writes character-driven expiration and timer copy", () => {
  assert.deepEqual(
    expirationNudgeCopy(
      [{ name: "Spinach", expiresOn: "2026-12-28" }],
      "2026-12-28",
      "Mochi",
    ),
    {
      title: "Mochi · FridgeQuest",
      body: "Your Spinach is getting sleepy! Time to make something quick?",
      url: "/pantry",
    },
  );
  assert.equal(
    expirationNudgeCopy(
      [
        { name: "Milk", expiresOn: "2026-12-27" },
        { name: "Eggs", expiresOn: "2026-12-29" },
      ],
      "2026-12-28",
    )?.body,
    "Your Milk and Eggs waited too long! Rescue what you can.",
  );
  assert.deepEqual(timerDoneCopy(2, "Golden Skillet Eggs"), {
    title: "Time’s up!",
    body: "Step 2 of Golden Skillet Eggs is ready for a check.",
    url: "/cooking",
  });
});
