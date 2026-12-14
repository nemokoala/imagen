"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { AlertCircle, Loader2 } from "lucide-react";
import { useGetCategories } from "@/queries/category/queries";
import { cn } from "@/lib/utils";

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

  if (isCategoriesLoading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm">{t("loading")}</span>
      </div>
    );
  }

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

      <div className="flex flex-wrap gap-2">
        {categories.map((category: Category) => {
          const isSelected = selectedCategories.includes(category.slug);
          return (
            <Button
              key={category.id}
              type="button"
              variant={isSelected ? "soft" : "outline"}
              size="sm"
              className={cn(
                "h-8 rounded-lg px-3 text-xs transition-all duration-200",

                disabled && "opacity-50 cursor-not-allowed",
              )}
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
