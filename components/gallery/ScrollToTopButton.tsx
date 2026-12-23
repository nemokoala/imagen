"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface ScrollToTopButtonProps {
  isVisible: boolean;
  onClick: () => void;
}

export function ScrollToTopButton({
  isVisible,
  onClick,
}: ScrollToTopButtonProps) {
  const t = useTranslations("gallery.explore");
  const reduceMotion = useReducedMotion();
  const hidden = reduceMotion
    ? { opacity: 0 }
    : { opacity: 0, scale: 0.9, y: 8 };

  return (
    // 숨길 때 언마운트해 보이지 않는 버튼이 탭 순서에 남지 않게 한다.
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed right-4 bottom-9 z-50 sm:right-6"
          initial={hidden}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={hidden}
          transition={{ duration: 0.2 }}
        >
          <Button
            variant="glass"
            shape="round"
            size="icon-lg"
            aria-label={t("scrollToTop")}
            onClick={onClick}
          >
            <ArrowUp />
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
