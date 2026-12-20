import { useState, useEffect, useImperativeHandle } from "react";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { RECOMMEND_PROMPTS } from "@/constants/recommendPrompt.constants";

const PROMPT_COUNT = 3;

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
    setRandomIndexes(shuffled.slice(0, PROMPT_COUNT));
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
      {/* 예시는 무작위라 마운트 뒤에 고른다. 그동안 버튼 높이만큼 자리를 비워 아래 내용이 밀리지 않게 한다. */}
      {randomPrompts.length === 0 &&
        Array.from({ length: PROMPT_COUNT }, (_, index) => (
          <Skeleton key={index} className="h-10 w-full rounded-lg" />
        ))}
      {/* 새로고침해도 버튼 틀은 그대로 두고 문장만 서서히 바꾼다. */}
      {randomPrompts.map((prompt, index) => (
        <Button
          key={index}
          variant="outline"
          className="w-full min-w-0 justify-start overflow-hidden"
          onClick={() => setPrompt(prompt)}
        >
          <motion.span
            key={prompt}
            className="truncate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {prompt}
          </motion.span>
        </Button>
      ))}
    </div>
  );
}
