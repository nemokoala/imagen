"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { AlertCircle, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetCategories } from "@/queries/category/queries";

// 카테고리를 받기 전에 비워 둘 칸 수. 실제 개수와 비슷하게 잡아 목록이 채워질 때 높이가 크게 바뀌지 않게 한다.
const SKELETON_COUNT = 16;

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface CategorySelectProps {
  selectedCategories: string[]; // slug 배열
  onCategoriesChange: (categories: string[]) => void;
  disabled?: boolean;
  isSuggesting?: boolean; // 외부에서 전달받는 로딩 상태
  isSuggestingCategoriesError?: boolean; // 외부에서 전달받는 에러 상태
}

export function CategorySelect({
  selectedCategories,
  onCategoriesChange,
  disabled = false,
  isSuggesting = false,
  isSuggestingCategoriesError = false,
}: CategorySelectProps) {
  const t = useTranslations("generate.category");
  const { data: categories = [], isLoading: isCategoriesLoading } =
    useGetCategories();

  const handleToggleCategory = (slug: string) => {
    if (disabled || isSuggesting) return;

    const isSelected = selectedCategories.includes(slug);
    if (isSelected) {
      onCategoriesChange(selectedCategories.filter((c) => c !== slug));
    } else {
      onCategoriesChange([...selectedCategories, slug]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-subtitle">{t("title")}</p>
        {isSuggesting ? (
          <div className="flex items-center gap-1 text-xs text-primary">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>{t("analyzing")}</span>
          </div>
        ) : (
          isSuggestingCategoriesError && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <AlertCircle className="h-3 w-3" />
              <span>{t("suggestUnavailable")}</span>
            </div>
          )
        )}
      </div>

      <div className="flex flex-wrap gap-2" aria-busy={isCategoriesLoading}>
        {isCategoriesLoading && (
          <>
            <span className="sr-only">{t("loading")}</span>
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <Skeleton key={index} className="h-8 w-16 rounded-lg" />
            ))}
          </>
        )}
        {categories.map((category: Category) => {
          const isSelected = selectedCategories.includes(category.slug);
          return (
            <Button
              key={category.id}
              type="button"
              variant={isSelected ? "soft" : "outline"}
              size="sm"
              disabled={disabled || isSuggesting}
              aria-pressed={isSelected}
              onClick={() => handleToggleCategory(category.slug)}
            >
              {category.name}
            </Button>
          );
        })}
      </div>

      {selectedCategories.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {t("selectedCount", { count: selectedCategories.length })}
        </p>
      )}
    </div>
  );
}
