import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetCategories } from "@/queries/category/queries";
import { Skeleton } from "../ui/skeleton";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import { RatioShape } from "@/components/common/RatioShape";

const RATIO_OPTIONS = ["1:1", "16:9", "9:16"] as const;
type RatioOption = (typeof RATIO_OPTIONS)[number];

interface CategoryFilterProps {
  selectedCategories: string[];
  handleSelectAll: () => void;
  handleToggleCategory: (slug: string) => void;
  search?: string;
  setSearch?: (value: string) => void;
  selectedRatio?: string;
  onToggleRatio?: (ratio: RatioOption) => void;
  /** 스크롤 컨테이너 여백만큼 툴바를 넓힐 때 등 바깥에서 덧붙이는 클래스 */
  className?: string;
}

/** 갤러리 위에 붙는 한 줄 필터 툴바 (카테고리 · 비율 · 검색) */
export function CategoryFilter({
  selectedCategories,
  handleSelectAll,
  handleToggleCategory,
  search = "",
  setSearch,
  selectedRatio,
  onToggleRatio,
  className,
}: CategoryFilterProps) {
  const t = useTranslations("gallery.filter");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(search);

  const { data: categories = [], isLoading } = useGetCategories();
  // selectedRatio는 URL에서 온 문자열이라 고를 수 있는 비율일 때만 선택으로 본다.
  const activeRatio = RATIO_OPTIONS.find((r) => r === selectedRatio) ?? null;

  // 외부 search 값이 변경되면 로컬 값도 업데이트
  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (localSearch.trim()) {
      setSearch?.(localSearch.trim());
      setIsSearchOpen(false);
    }
  };

  const clearSearch = () => {
    setLocalSearch("");
    setSearch?.("");
    setIsSearchOpen(false);
  };

  const chipClass = "h-8 shrink-0 rounded-lg px-3 text-sm font-medium";
  // 선택된 칩은 연한 포인트색, 나머지는 배경 없이 둔다.
  const chipVariant = (selected: boolean) => (selected ? "soft" : "ghost");

  return (
    <div
      className={cn(
        "sticky top-0 z-20 border-b border-border bg-background/85 py-2.5 backdrop-blur-md",
        className,
      )}
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
        {isSearchOpen ? (
          <form
            onSubmit={handleSearchSubmit}
            className="flex min-w-0 flex-1 items-center gap-2"
          >
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setIsSearchOpen(false);
                }}
                placeholder={t("searchPlaceholder")}
                aria-label={t("searchLabel")}
                className="h-9 bg-card pl-9"
                autoFocus
              />
            </div>
            <Button type="submit" size="sm" className="h-9">
              {t("search")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-9 text-muted-foreground"
              onClick={() => setIsSearchOpen(false)}
            >
              {t("cancel")}
            </Button>
          </form>
        ) : (
          // 카테고리: 넘치면 가로로 스크롤하고 오른쪽 끝을 흐리게 처리한다
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pr-8 scrollbar-hide [mask-image:linear-gradient(to_right,#000_calc(100%-40px),transparent)]">
            {search && (
              <Button
                variant="soft"
                onClick={clearSearch}
                aria-label={t("clearSearch", { search })}
                className={cn(chipClass, "gap-1.5 pr-2")}
              >
                <Search className="size-3.5" />
                <span className="max-w-[120px] truncate">{search}</span>
                <X className="size-3.5 opacity-70" />
              </Button>
            )}
            <Button
              onClick={handleSelectAll}
              variant={chipVariant(selectedCategories.length === 0)}
              aria-pressed={selectedCategories.length === 0}
              className={chipClass}
            >
              {t("all")}
            </Button>
            {isLoading
              ? Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-16 shrink-0 rounded-lg" />
                ))
              : categories.map((cat) => {
                  const selected = selectedCategories.includes(cat.slug);
                  return (
                    <Button
                      key={cat.id}
                      onClick={() => handleToggleCategory(cat.slug)}
                      variant={chipVariant(selected)}
                      aria-pressed={selected}
                      className={cn(
                        chipClass,
                        !selected &&
                          "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {cat.name}
                    </Button>
                  );
                })}
          </div>
        )}

        <div className="flex shrink-0 items-center justify-between gap-2 md:justify-end">
          {onToggleRatio && (
            <SegmentedControl<RatioOption>
              size="sm"
              allowDeselect
              aria-label={t("ratioLabel")}
              value={activeRatio}
              // 바깥 API는 "누른 비율을 토글"이다. 해제(null)는 지금 고른 비율을 다시 누른 것과 같다.
              onValueChange={(next) => {
                const toggled = next ?? activeRatio;
                if (toggled) onToggleRatio(toggled);
              }}
            >
              {RATIO_OPTIONS.map((r) => (
                <SegmentedControlItem
                  key={r}
                  value={r}
                  title={
                    r === activeRatio
                      ? t("ratioClear")
                      : t("ratioOnly", { ratio: r })
                  }
                >
                  <RatioShape ratio={r} size="sm" />
                  {r}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          )}

          {!isSearchOpen && setSearch && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsSearchOpen(true)}
              aria-label={t("search")}
              className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
            >
              <Search className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
