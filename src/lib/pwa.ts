import { useCallback, useEffect, useState } from "react";

export type InstallPlatform = "ios" | "android" | "desktop";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function detectInstallPlatform(userAgent: string, maxTouchPoints = 0): InstallPlatform {
  const ua = userAgent.toLowerCase();
  // iPadOS 13+ often reports "macintosh" with touch support.
  if (/iphone|ipad|ipod/.test(ua) || (/macintosh/.test(ua) && maxTouchPoints > 1)) {
    return "ios";
  }
  if (/android/.test(ua)) {
    return "android";
  }
  return "desktop";
}

export function isStandaloneDisplay(
  matchMediaStandalone: boolean,
  navigatorStandalone?: boolean,
): boolean {
  return matchMediaStandalone || navigatorStandalone === true;
}

export function getInstallGuideContent(platform: InstallPlatform): {
  title: string;
  subtitle: string;
  steps: string[];
} {
  if (platform === "ios") {
    return {
      title: "تثبيت التطبيق على iPhone / iPad",
      subtitle: "اتبع الخطوتين التاليتين من متصفح Safari لإضافة التطبيق إلى شاشتك الرئيسية:",
      steps: [
        "اضغط على زر المشاركة (Share) في شريط المتصفح.",
        "اختر «إضافة إلى الصفحة الرئيسية» (Add to Home Screen) ثم اضغط «إضافة».",
      ],
    };
  }
  if (platform === "android") {
    return {
      title: "تثبيت التطبيق على Android",
      subtitle: "اتبع الخطوتين التاليتين لإضافة «رجال الفجر» كتطبيق على هاتفك:",
      steps: [
        "اضغط على قائمة المتصفح (⋮) في أعلى المتصفح.",
        "اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية» ثم أكّد التثبيت.",
      ],
    };
  }
  return {
    title: "تثبيت التطبيق على جهازك",
    subtitle: "يمكنك تثبيت «رجال الفجر» كتطبيق مستقل للوصول السريع:",
    steps: [
      "في Chrome أو Edge، اضغط على أيقونة التثبيت في شريط العنوان أو افتح قائمة المتصفح (⋮).",
      "اختر «تثبيت رجال الفجر» (Install app) ثم أكّد التثبيت.",
    ],
  };
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [platform, setPlatform] = useState<InstallPlatform>("desktop");

  useEffect(() => {
    const standaloneMatch = window.matchMedia?.("(display-mode: standalone)").matches ?? false;
    const navStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone;
    setIsInstalled(isStandaloneDisplay(standaloneMatch, navStandalone));
    setPlatform(detectInstallPlatform(window.navigator.userAgent, window.navigator.maxTouchPoints));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const install = useCallback(async (): Promise<"accepted" | "dismissed" | "unavailable"> => {
    if (!deferredPrompt) return "unavailable";
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return "accepted";
    }
    setDeferredPrompt(null);
    return "dismissed";
  }, [deferredPrompt]);

  return {
    isPromptReady: !!deferredPrompt,
    isInstalled,
    platform,
    install,
  };
}
