import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { usePreferences } from "../preferences";

export function PageEnhancements() {
  const { language, t } = usePreferences();
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
      setShowTop(window.scrollY > 520);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("main section[id]");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      sections.forEach((section) => section.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -48px 0px" },
    );

    sections.forEach((section) => {
      section.classList.add("reveal-section");
      observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <>
      <div
        className="scroll-progress"
        role="progressbar"
        aria-label={language === "uk" ? "Прогрес прокручування сторінки" : "Page scroll progress"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <span style={{ width: progress + "%" }} />
      </div>
      <button
        type="button"
        onClick={scrollToTop}
        className={"back-to-top" + (showTop ? " back-to-top-visible" : "")}
        aria-label={t("Наверх")}
        title={t("Наверх")}
        tabIndex={showTop ? 0 : -1}
      >
        <ArrowUp aria-hidden="true" className="back-to-top-icon h-5 w-5" />
        <span>{t("Наверх")}</span>
      </button>
    </>
  );
}
