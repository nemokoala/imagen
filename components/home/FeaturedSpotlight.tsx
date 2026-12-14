"use client";

import { useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlainButton } from "@/components/ui/plain-button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProfileAvatar } from "@/components/auth/ProfileAvatar";
import { useGetTopLikedImagesQuery } from "@/queries/image/queries";
import { SHOWCASE_IMAGE_LIMIT } from "@/constants/image.constants";
import { cn } from "@/lib/utils";
import { WIDE_CONTAINER, WIDE_PAGE_BLEED } from "@/constants/layout.constants";

/** 캐러셀에서 돌아가며 보여줄 상위 이미지 수 */
const SPOTLIGHT_COUNT = 10;
/** 가운데 카드 크기 (4:5) */
const CARD_CLASS = "aspect-[4/5] w-[min(64vw,300px)] md:w-[340px]";

/** 가운데에서 떨어진 칸 수(0~4)별 카드 크기와, 카드를 배경색으로 덮는 정도 */
const CARD_SCALE = [1, 0.84, 0.7, 0.58, 0.48];
const CARD_VEIL = [0, 0.22, 0.42, 0.58, 0.7];
/** 넓은 화면에서 가운데 양옆으로 보여줄 카드 수 */
const MAX_VISIBLE_DISTANCE = CARD_SCALE.length - 1;

/**
 * 카드가 안쪽 카드 밖으로 자기 폭의 몇 배만큼 드러나는지(--fan-reveal).
 * 넓은 화면에서는 조금 더 펼쳐 덜 겹치게 하되, 화면 끝까지 퍼지면 시선이 흩어지므로
 * 2xl 이상에서도 전체 폭이 1500px 안쪽에 머무는 값에서 멈춘다.
 */
const FAN_REVEAL_CLASS =
  "[--fan-reveal:0.45] xl:[--fan-reveal:0.5] 2xl:[--fan-reveal:0.64]";

/**
 * 칸별 카드 중심 위치(가운데 카드 폭 대비). 바깥 카드가 바로 안쪽 카드에 겹쳐
 * 부채처럼 이어지도록, 각 카드가 안쪽 카드 밖으로 자기 폭 × --fan-reveal 만큼 드러나게 쌓는다.
 * 드러나는 비율이 화면 폭(CSS 변수)에 따라 바뀌므로 위치를 `base + 비율 × perReveal`로
 * 나눠 두고 CSS calc 에서 합친다.
 */
const CARD_FAN = CARD_SCALE.map((scale, distance) => ({
  base: distance === 0 ? 0 : 0.5 - scale / 2,
  perReveal: CARD_SCALE.slice(1, distance + 1).reduce((sum, s) => sum + s, 0),
}));

function cardStyle(offset: number) {
  const distance = Math.min(Math.abs(offset), MAX_VISIBLE_DISTANCE);
  const { base, perReveal } = CARD_FAN[distance];
  const direction = Math.sign(offset) * 100;
  return {
    transform: `translateX(calc(-50% + (${base} + var(--fan-reveal) * ${perReveal}) * ${direction}%)) scale(${CARD_SCALE[distance]})`,
    opacity: Math.abs(offset) > MAX_VISIBLE_DISTANCE ? 0 : 1,
    zIndex: 20 - Math.abs(offset),
  };
}

/**
 * 처음 펼쳐질 때 바깥 칸일수록 한 칸에 이만큼씩 늦게 출발한다.
 * 진입 키프레임(globals.css `spotlight-fan`)은 transform 만 바꿔 합성 단계에서 돌고,
 * CSS 라 하이드레이션을 기다리지 않고 첫 화면부터 재생된다.
 */
const FAN_IN_STAGGER_MS = 45;
const FAN_IN_CLASS =
  "motion-safe:animate-[spotlight-fan_0.9s_cubic-bezier(0.16,1,0.3,1)_backwards]";

/** 화면이 좁을수록 바깥 카드를 감춘다: 모바일 1장, 태블릿 2장, 노트북 3장, 넓은 화면 4장 */
function visibilityClass(distance: number) {
  return cn(
    distance >= 2 && "max-md:pointer-events-none max-md:opacity-0!",
    distance >= 3 && "max-lg:pointer-events-none max-lg:opacity-0!",
    distance >= 4 && "max-xl:pointer-events-none max-xl:opacity-0!",
    distance > MAX_VISIBLE_DISTANCE && "pointer-events-none",
  );
}

/**
 * 탐색 페이지 상단: 인기 이미지 시네마틱 캐러셀
 * - 가운데 큰 카드 하나와 양옆 카드가 보이고, 지금 카드를 크게 흐려 섹션 배경에 깐다.
 * - 아래 점의 진행 막대가 끝나면 다음 카드로 넘어간다. 마우스를 올려 막대를 멈추면
 *   넘김도 멈추고, 움직임 줄이기 설정에서는 막대가 움직이지 않아 넘기지 않는다.
 */
export function FeaturedSpotlight() {
  const t = useTranslations("home");
  const { data: images, isLoading } =
    useGetTopLikedImagesQuery(SHOWCASE_IMAGE_LIMIT);
  const [active, setActive] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  if (isLoading || !images) {
    return (
      <section className={cn("shrink-0 pb-10 pt-6", WIDE_CONTAINER)}>
        <Skeleton className="mb-6 h-8 w-56 rounded-lg" />
        <Skeleton className={cn("mx-auto rounded-3xl", CARD_CLASS)} />
      </section>
    );
  }
  if (images.length === 0) return null;

  const spotlight = images.slice(0, SPOTLIGHT_COUNT);
  const count = spotlight.length;
  const current = spotlight[Math.min(active, count - 1)];

  const go = (index: number) => setActive(((index % count) + count) % count);

  // 가운데에서의 거리: 양쪽으로 가까운 쪽을 택해 끝과 처음이 이어지게 한다
  const offsetOf = (index: number) => {
    let offset = (((index - active) % count) + count) % count;
    if (offset > count / 2) offset -= count;
    return offset;
  };

  const handleCardClick = (event: MouseEvent, index: number) => {
    if (index === active) return; // 가운데 카드는 상세 페이지로 이동
    event.preventDefault();
    go(index);
  };

  return (
    // 탐색 스크롤 영역은 헤더 뒤까지 올라가 있고 헤더 높이만큼 위 여백(pt-15)을 둔다.
    // 앰비언트 배경이 헤더 뒤까지 깔리도록 그 여백만큼 섹션을 끌어올리고(-mt-15) 안쪽 여백으로 메운다.
    <section
      aria-labelledby="featured-heading"
      aria-roledescription="carousel"
      className={cn(
        "relative isolate -mt-15 shrink-0 overflow-hidden pb-10 pt-21",
        WIDE_PAGE_BLEED,
      )}
    >
      {/* 앰비언트 배경: 가운데 카드 이미지를 크게 흐려 깐다 */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {spotlight.map((image, index) => (
          <div
            key={image.id}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000",
              index === active ? "opacity-100" : "opacity-0",
            )}
          >
            <Image
              src={image.imageUrl}
              alt=""
              fill
              sizes="160px"
              loading="eager"
              className="scale-125 object-cover opacity-55 blur-3xl saturate-150 dark:opacity-60"
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/45 to-background" />
      </div>

      <div className={WIDE_CONTAINER}>
        <div className="mb-6 flex items-end justify-between gap-4 px-1">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-eyebrow text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" />
              Top {count}
            </span>
            <h2
              id="featured-heading"
              className="mt-1 text-2xl font-bold tracking-tight text-foreground md:text-3xl"
            >
              {t("spotlight.title")}
            </h2>
          </div>
          {count > 1 && (
            <div className="flex gap-2">
              {[
                { label: t("spotlight.prev"), step: -1, Icon: ChevronLeft },
                { label: t("spotlight.next"), step: 1, Icon: ChevronRight },
              ].map(({ label, step, Icon }) => (
                <Button
                  key={label}
                  type="button"
                  variant="secondary"
                  size="icon"
                  aria-label={label}
                  onClick={() => go(active + step)}
                  // 스포트라이트 배경 위에 뜨는 반투명 원이라 배경·테두리만 덮는다.
                  className="rounded-full bg-card/70 text-foreground shadow-none ring-1 ring-border backdrop-blur hover:bg-card"
                >
                  <Icon className="size-4" />
                </Button>
              ))}
            </div>
          )}
        </div>

        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
          }}
        >
          {/* 카드 트랙: 보이지 않는 자리 표시 요소가 높이를 잡고, 카드는 그 위에 겹친다 */}
          <div className={cn("relative", FAN_REVEAL_CLASS)}>
            <div aria-hidden className={cn("invisible mx-auto", CARD_CLASS)} />
            {spotlight.map((image, index) => {
              const offset = offsetOf(index);
              const isActive = offset === 0;
              // 진입 지연은 처음(active 0) 자리 기준으로 고정한다. 넘길 때마다 지연이 바뀌면
              // 이미 끝난 진입 애니메이션이 다시 돌 수 있다.
              const fanInDistance = Math.min(
                index,
                count - index,
                MAX_VISIBLE_DISTANCE,
              );
              return (
                <Link
                  key={image.id}
                  href={`/image/${image.id}`}
                  prefetch={false}
                  onClick={(e) => handleCardClick(e, index)}
                  aria-label={
                    isActive
                      ? image.prompt
                      : t("rank.view", { rank: index + 1 })
                  }
                  aria-current={isActive || undefined}
                  style={{
                    ...cardStyle(offset),
                    animationDelay: `${fanInDistance * FAN_IN_STAGGER_MS}ms`,
                  }}
                  className={cn(
                    "absolute left-1/2 top-0 overflow-hidden rounded-3xl bg-background-plus shadow-2xl shadow-black/30 ring-1 ring-white/10 transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    CARD_CLASS,
                    FAN_IN_CLASS,
                    !isActive && "saturate-[0.75]",
                    visibilityClass(Math.abs(offset)),
                  )}
                >
                  <Image
                    src={image.imageUrl}
                    alt=""
                    fill
                    priority={index === 0}
                    sizes="(max-width: 768px) 64vw, 340px"
                    className={cn(
                      "object-cover",
                      isActive &&
                        "motion-safe:animate-[spotlight-zoom_7s_ease-out_forwards]",
                    )}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-md">
                    #{index + 1}
                  </span>
                  {/* 바깥 카드일수록 배경색으로 덮어 뒤로 물러나 보이게 한다 (투명하게 비치지 않음) */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-background transition-opacity duration-700"
                    style={{
                      opacity:
                        CARD_VEIL[
                          Math.min(Math.abs(offset), MAX_VISIBLE_DISTANCE)
                        ],
                    }}
                  />
                </Link>
              );
            })}
          </div>

          {/* 캡션 */}
          <div className="mx-auto mt-6 max-w-2xl px-4 text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="text-xs font-bold uppercase tracking-index text-primary">
                  No.{active + 1}
                </span>
                <Link
                  href={`/image/${current.id}`}
                  prefetch={false}
                  className="mt-1.5 block line-clamp-1 text-lg font-bold tracking-tight text-foreground hover:underline md:text-xl"
                >
                  {current.prompt}
                </Link>
                <div className="mt-2 flex items-center justify-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <ProfileAvatar
                      profileImageUrl={current.user.profileImageUrl}
                      nickname={current.user.nickname}
                      size="icon"
                    />
                    <span className="font-medium text-foreground">
                      {current.user.nickname}
                    </span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="size-4" />
                    {current.likeCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="size-4" />
                    {current.commentCount}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* 진행 점: 가운데 점의 막대가 다 차면 다음으로 넘어간다 */}
          {count > 1 && (
            <div className="mt-5 flex justify-center gap-1.5">
              {spotlight.map((image, index) => {
                const isActive = index === active;
                return (
                  <PlainButton
                    key={image.id}
                    aria-label={t("rank.goTo", { rank: index + 1 })}
                    onClick={() => go(index)}
                    className={cn(
                      "relative h-2 overflow-hidden rounded-full bg-foreground/20 transition-[width] duration-300",
                      isActive ? "w-9" : "w-2 hover:bg-foreground/35",
                    )}
                  >
                    {isActive && (
                      <span
                        key={active}
                        onAnimationEnd={() => go(active + 1)}
                        className="absolute inset-0 origin-left scale-x-0 rounded-full bg-primary motion-safe:animate-[spotlight-progress_6s_linear_forwards]"
                        style={{
                          animationPlayState: isHovered ? "paused" : "running",
                        }}
                      />
                    )}
                  </PlainButton>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
