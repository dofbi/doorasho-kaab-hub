import { useEffect } from "react";
import confetti from "canvas-confetti";
import { Link } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CourseCompletionDialog({ open, onOpenChange }: Props) {
  const { language, t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const fire = (particleRatio: number, opts: confetti.Options) => {
      confetti({
        origin: { y: 0.6 },
        ...opts,
        particleCount: Math.floor(200 * particleRatio),
      });
    };
    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md text-center">
        <DialogHeader>
          <div className="text-6xl mb-2 mx-auto" aria-hidden>🎓</div>
          <DialogTitle className="text-2xl text-center">
            {language === "so" ? "Farriinta Dhammaadka" : t("course.completionTitle")}
          </DialogTitle>
          <DialogDescription className="text-base text-foreground pt-2 space-y-3">
            <span className="block">
              {language === "so"
                ? "Hambalyo! Waxaad dhammeysay koorsada DoorashoKaab."
                : t("course.completionCongrats")}
            </span>
            <span className="block">
              {language === "so"
                ? "Hadda waxaad diyaar u tahay inaad si masuuliyad leh uga qayb qaadato hannaanka doorashooyinka dalka."
                : t("course.completionReady")}
            </span>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col sm:flex-row sm:justify-center gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("course.close")}
          </Button>
          <Button asChild>
            <Link to="/learn">{t("course.backToCourses")}</Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
