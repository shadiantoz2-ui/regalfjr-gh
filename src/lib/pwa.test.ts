import { describe, expect, it } from "vitest";
import { detectInstallPlatform, getInstallGuideContent, isStandaloneDisplay } from "./pwa";

describe("PWA Install Helpers", () => {
  it("detects iOS, iPadOS touch macs, Android, and desktop user agents", () => {
    expect(detectInstallPlatform("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)")).toBe("ios");
    expect(detectInstallPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5)).toBe("ios");
    expect(detectInstallPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 0)).toBe("desktop");
    expect(detectInstallPlatform("Mozilla/5.0 (Linux; Android 14; Pixel 8)")).toBe("android");
    expect(detectInstallPlatform("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("desktop");
  });

  it("detects standalone mode via media query or Safari navigator.standalone", () => {
    expect(isStandaloneDisplay(true, false)).toBe(true);
    expect(isStandaloneDisplay(false, true)).toBe(true);
    expect(isStandaloneDisplay(false, false)).toBe(false);
    expect(isStandaloneDisplay(false, undefined)).toBe(false);
  });

  it("returns localized Arabic installation steps for each platform", () => {
    const ios = getInstallGuideContent("ios");
    expect(ios.subtitle).toContain("Safari");
    expect(ios.steps).toHaveLength(2);
    expect(ios.steps.join(" ")).toContain("Add to Home Screen");
    expect(getInstallGuideContent("android").steps.join(" ")).toContain("تثبيت التطبيق");
    expect(getInstallGuideContent("desktop").steps.join(" ")).toContain("Chrome");
  });
});
