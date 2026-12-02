import { useState } from "react";
import { Download, Share, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getInstallGuideContent, usePWAInstall } from "@/lib/pwa";
import { cn } from "@/lib/utils";

export function PWAInstallButton({ className }: { className?: string }) {
  const { isPromptReady, isInstalled, platform, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  if (isInstalled) {
    return null;
  }

  const guide = getInstallGuideContent(platform);

  const handleClick = async () => {
    if (isPromptReady) {
      try {
        const result = await install();
        if (result === "accepted") {
          toast.success("تم تثبيت تطبيق رجال الفجر بنجاح");
          return;
        }
        if (result === "dismissed") {
          return;
        }
      } catch {
        // Fall back to guided instructions if native prompt throws.
      }
    }
    setGuideOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-label="تثبيت الموقع كتطبيق"
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/35 bg-primary/12 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20 sm:text-sm",
          className,
        )}
      >
        <Download className="size-3.5 shrink-0 sm:size-4" />
        <span>تثبيت التطبيق</span>
      </button>

      <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
        <DialogContent dir="rtl" className="rounded-[2rem] border-border surface sm:max-w-md">
          <DialogHeader className="pe-8 text-right sm:text-right">
            <DialogTitle className="font-display flex items-center gap-2 text-2xl text-gradient-gold">
              {platform === "ios" ? <Share className="size-5 text-primary" /> : <Smartphone className="size-5 text-primary" />}
              {guide.title}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">{guide.subtitle}</DialogDescription>
          </DialogHeader>

          <ol className="space-y-3 rounded-2xl border border-border bg-background/40 p-4 text-sm text-foreground">
            {guide.steps.map((step, index) => (
              <li key={step} className="flex items-start gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gradient-gold text-xs font-bold text-primary-foreground">
                  {index + 1}
                </span>
                <span className="pt-0.5 leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>

          <DialogFooter className="sm:justify-start">
            <Button type="button" variant="gold" onClick={() => setGuideOpen(false)}>
              فهمت
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
