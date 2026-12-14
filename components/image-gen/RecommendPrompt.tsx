import { useState, useEffect, useImperativeHandle } from "react";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "../ui/button";
import { RECOMMEND_PROMPTS } from "@/constants/recommendPrompt.constants";

export interface RecommendPromptRef {
  refresh: () => void;
}

export function RecommendPrompt({
  setPrompt,
  ref,
}: {
  setPrompt: (prompt: string) => void;
  ref?: React.Ref<RecommendPromptRef>;
}) {
  const t = useTranslations("generate.recommendPrompt");
  const locale = useLocale();
  // 고른 예시는 번호로 들고 있다가 그릴 때 화면 언어의 문장을 꺼낸다.
  const [randomIndexes, setRandomIndexes] = useState<number[]>([]);
  const randomPrompts = randomIndexes.map(
    (index) => RECOMMEND_PROMPTS[index][locale],
  );

  const refreshPrompts = () => {
    const shuffled = RECOMMEND_PROMPTS.map((_, index) => index).sort(
      () => Math.random() - 0.5,
    );
    setRandomIndexes(shuffled.slice(0, 3));
  };

  useEffect(() => {
    refreshPrompts();
  }, []);

  useImperativeHandle(ref, () => ({
    refresh: refreshPrompts,
  }));

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <p className="text-sm text-subtitle -mb-1">{t("title")}</p>
      {randomPrompts.map((prompt) => (
        <motion.div
          key={prompt}
          className="min-w-0"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button
            key={prompt}
            variant="outline"
            className="w-full min-w-0 justify-start overflow-hidden"
            onClick={() => setPrompt(prompt)}
          >
            <span className="truncate">{prompt}</span>
          </Button>
        </motion.div>
      ))}
    </div>
  );
}
