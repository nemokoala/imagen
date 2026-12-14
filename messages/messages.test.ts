import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  isLiteralElement,
  isPluralElement,
  isSelectElement,
  isTagElement,
  parse,
  type MessageFormatElement,
} from "@formatjs/icu-messageformat-parser";
import { routing } from "@/i18n/routing";

const dir = (locale: string) => path.join(__dirname, locale);
const read = (locale: string, file: string) =>
  JSON.parse(readFileSync(path.join(dir(locale), file), "utf8"));

/** 중첩 객체의 잎 키를 "a.b.c"로 모은다. */
const leafKeys = (value: unknown, prefix = ""): string[] =>
  value !== null && typeof value === "object"
    ? Object.entries(value).flatMap(([key, child]) =>
        leafKeys(child, prefix ? `${prefix}.${key}` : key),
      )
    : [prefix];

/**
 * ICU 값 자리 이름({count}, {count, plural, ...}의 count)과 리치 태그(<br>).
 * 복수형 가지({credit} 같은 가지 본문)를 값 자리로 세지 않도록 파서로 읽는다.
 * 파서는 next-intl(use-intl)이 메시지를 읽을 때 쓰는 것과 같은 패키지다.
 */
const placeholders = (text: string): string[] => {
  const found = new Set<string>();
  const walk = (elements: MessageFormatElement[]) => {
    for (const el of elements) {
      if (isTagElement(el)) {
        found.add(`<${el.value}>`);
        walk(el.children);
      } else if (isPluralElement(el) || isSelectElement(el)) {
        found.add(`{${el.value}}`);
        Object.values(el.options).forEach((o) => walk(o.value));
      } else if ("value" in el && !isLiteralElement(el)) {
        found.add(`{${el.value}}`);
      }
    }
  };
  walk(parse(text));
  return [...found].sort();
};

const get = (obj: unknown, key: string): unknown =>
  key
    .split(".")
    .reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], obj);

const files = readdirSync(dir(routing.defaultLocale)).filter((f) =>
  f.endsWith(".json"),
);

describe.each(routing.locales.filter((l) => l !== routing.defaultLocale))(
  "%s 메시지",
  (locale) => {
    test("기본 언어와 같은 네임스페이스 파일이 있다", () => {
      expect(
        readdirSync(dir(locale))
          .filter((f) => f.endsWith(".json"))
          .sort(),
      ).toEqual([...files].sort());
    });

    test.each(files)("%s: 키가 기본 언어와 같다", (file) => {
      const base = read(routing.defaultLocale, file);
      const other = read(locale, file);
      expect(leafKeys(other).sort()).toEqual(leafKeys(base).sort());
    });

    // 번역에서 {count} 같은 값 자리나 <br> 태그가 빠지면 값이 안 보이거나 런타임 오류가 난다.
    test.each(files)("%s: 값 자리와 태그가 기본 언어와 같다", (file) => {
      const base = read(routing.defaultLocale, file);
      const other = read(locale, file);
      const mismatched = leafKeys(base).filter((key) => {
        const a = get(base, key);
        const b = get(other, key);
        return (
          typeof a === "string" &&
          typeof b === "string" &&
          placeholders(a).join() !== placeholders(b).join()
        );
      });
      expect(mismatched).toEqual([]);
    });

    test.each(files)("%s: 빈 번역이 없다", (file) => {
      const other = read(locale, file);
      const empty = leafKeys(other).filter((key) => get(other, key) === "");
      expect(empty).toEqual([]);
    });
  },
);
