import assert from "node:assert/strict";
import test from "node:test";
import { parseFeedbackLink } from "./feedback-link.ts";

test("accepts a plain https link and names its host", () => {
  assert.deepEqual(parseFeedbackLink("https://example.com/forms/beta"), {
    href: "https://example.com/forms/beta",
    host: "example.com",
  });
  assert.deepEqual(parseFeedbackLink("  HTTPS://Forms.Example.COM:443\n"), {
    href: "https://forms.example.com/",
    host: "forms.example.com",
  });
});

test("stays hidden when unset or blank", () => {
  for (const value of [undefined, "", "   "]) {
    assert.equal(parseFeedbackLink(value), null);
  }
});

test("refuses every scheme but https", () => {
  for (const value of [
    "http://example.com",
    "javascript:alert(1)",
    "JavaScript://example.com/%0Aalert(1)",
    "data:text/html,<p>hi</p>",
    "mailto:someone@example.com",
    "file:///etc/hosts",
    "ftp://example.com",
    "//example.com/form",
    "/help",
    "example.com/form",
  ]) {
    assert.equal(parseFeedbackLink(value), null, value);
  }
});

test("refuses embedded credentials", () => {
  for (const value of [
    "https://user@example.com",
    "https://user:secret@example.com",
    "https://:secret@example.com",
    "https://@example.com",
    "https://example.com@evil.example/form",
  ]) {
    assert.equal(parseFeedbackLink(value), null, value);
  }
});

test("refuses queries and fragments, even empty ones", () => {
  for (const value of [
    "https://example.com/form?usp=sharing",
    "https://example.com/form?",
    "https://example.com/form#section",
    "https://example.com/form#",
  ]) {
    assert.equal(parseFeedbackLink(value), null, value);
  }
});

test("refuses text the URL parser would quietly repair", () => {
  for (const value of [
    "https:example.com",
    "https:/example.com",
    "https:///example.com",
    "https:\\\\example.com",
    "https://example.com\\form",
    "https://exa\nmple.com",
    "https://exa\tmple.com",
    "https://example.com/a b",
    "https://exämple.com",
    '"https://example.com"',
  ]) {
    assert.equal(parseFeedbackLink(value), null, JSON.stringify(value));
  }
});

test("refuses hosts a tester could not recognize or reach", () => {
  for (const value of [
    "https://localhost/form",
    "https://intranet/form",
    "https://127.0.0.1/form",
    "https://2130706433/form",
    "https://[::1]/form",
    "https://example.com./form",
    "https://example.com:8443/form",
    `https://example.com/${"a".repeat(2048)}`,
  ]) {
    assert.equal(parseFeedbackLink(value), null, value.slice(0, 60));
  }
});
