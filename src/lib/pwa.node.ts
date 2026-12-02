import assert from "node:assert/strict";
import test from "node:test";
import { detectInstallPlatform, getInstallGuideContent, isStandaloneDisplay } from "./pwa";

test("detectInstallPlatform classifies iOS, Android, and Desktop correctly", () => {
  assert.equal(detectInstallPlatform("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"), "ios");
  assert.equal(detectInstallPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5), "ios");
  assert.equal(detectInstallPlatform("Mozilla/5.0 (Linux; Android 14; Pixel 8)"), "android");
  assert.equal(detectInstallPlatform("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"), "desktop");
});

test("isStandaloneDisplay respects both matchMedia and navigator.standalone", () => {
  assert.equal(isStandaloneDisplay(true, false), true);
  assert.equal(isStandaloneDisplay(false, true), true);
  assert.equal(isStandaloneDisplay(false, false), false);
});

test("getInstallGuideContent returns non-empty Arabic instructions for every platform", () => {
  for (const platform of ["ios", "android", "desktop"] as const) {
    const guide = getInstallGuideContent(platform);
    assert.ok(guide.title.length > 0);
    assert.ok(guide.steps.length >= 2);
  }
});
