import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, test } from "vitest";
import { NICKNAME_LENGTH_MESSAGE } from "@/lib/user/nickname";
import {
  API_ERROR_MESSAGES_EN,
  API_ERROR_PATTERNS_EN,
  translateApiErrorMessage,
} from "./apiErrorMessages";

const HANGUL = /[가-힣]/;

describe("translateApiErrorMessage", () => {
  test("한국어 화면에서는 서버 문구를 그대로 둔다", () => {
    expect(translateApiErrorMessage("크레딧이 부족합니다.", "ko")).toBe(
      "크레딧이 부족합니다.",
    );
  });

  test("고정 문구는 표의 영어로 바꾼다", () => {
    expect(translateApiErrorMessage("크레딧이 부족합니다.", "en")).toBe(
      "You don't have enough credits.",
    );
  });

  test("상수에서 만든 문구도 바꾼다", () => {
    expect(translateApiErrorMessage(NICKNAME_LENGTH_MESSAGE, "en")).toBe(
      "Nickname must be 2–50 characters.",
    );
  });

  test("값이 낀 문구는 값을 살려 영어로 바꾼다", () => {
    expect(
      translateApiErrorMessage(
        "참고 이미지는 최대 3장까지 사용할 수 있습니다.",
        "en",
      ),
    ).toBe("You can use up to 3 reference images.");
  });

  test.each([
    ["1초", "1 second"],
    ["30초", "30 seconds"],
    ["1분", "1 minute"],
    ["15분", "15 minutes"],
  ])("남은 시간 %s는 %s로 바꾼다", (wait, english) => {
    expect(
      translateApiErrorMessage(
        `로그인 시도가 너무 많습니다. ${wait} 뒤에 다시 시도해주세요.`,
        "en",
      ),
    ).toBe(`Too many login attempts. Try again in ${english}.`);
  });

  test("다른 오류 문구를 붙인 문구는 붙은 문구까지 바꾼다", () => {
    expect(
      translateApiErrorMessage(
        "카테고리 추천에 실패했습니다. Gemini API 응답 시간이 초과되었습니다.",
        "en",
      ),
    ).toBe("Couldn't suggest categories. The Gemini API timed out.");
  });

  test("붙은 문구를 모르면 그 부분만 원문으로 둔다", () => {
    expect(
      translateApiErrorMessage(
        "카테고리 추천에 실패했습니다. 모르는 오류",
        "en",
      ),
    ).toBe("Couldn't suggest categories. 모르는 오류");
  });

  test("외부 API가 준 문구는 그대로 붙인다", () => {
    expect(translateApiErrorMessage("Gemini API 오류: Bad Request", "en")).toBe(
      "Gemini API error: Bad Request",
    );
  });

  test("표에 없는 문구는 원문 그대로 둔다", () => {
    expect(translateApiErrorMessage("처음 보는 오류입니다.", "en")).toBe(
      "처음 보는 오류입니다.",
    );
  });

  test("영어 번역에는 한국어가 남지 않는다", () => {
    for (const [ko, en] of Object.entries(API_ERROR_MESSAGES_EN)) {
      expect(en, ko).not.toMatch(HANGUL);
    }
  });
});

/**
 * 서버 소스에서 응답 message(또는 error)로 나갈 수 있는 한국어 문구를 모두 뽑는다.
 * 앞으로 서버 문구를 고치거나 새로 만들고 번역 표를 빠뜨리면 아래 검사가 실패한다.
 *
 * 대상(문자열이 이 자리의 식 안에 있으면 조건식·함수 안이어도 모두 뽑는다):
 * - new ApiError/AppError/ValidationError/DatabaseError의 첫 인자
 * - consumeOrThrow(제한, 문구 함수)의 문구 함수 (authService의 시도 제한)
 * - NextResponse.json / Response.json 첫 인자 객체의 message·error 값 (성공 문구도 토스트로 보인다)
 * - app/api의 encodeURIComponent 인자 (카카오 로그인 실패를 ?error=로 로그인 화면에 넘긴다)
 * - 이름이 _MESSAGE로 끝나는 상수 (NICKNAME_LENGTH_MESSAGE, 카카오 LOGIN_FAILED_MESSAGE)
 *
 * GenerationFailedError·작업 진행 문구·알림 본문처럼 DB(ImageJob.error·progress, Notification)에
 * 저장됐다가 보이는 문구는 이번 범위가 아니라서 뽑지 않는다.
 */
const ROOT = join(__dirname, "..", "..");
const ERROR_CLASSES = new Set([
  "ApiError",
  "AppError",
  "ValidationError",
  "DatabaseError",
]);

type FoundMessage = { file: string; line: number; node: ts.Node };

function listSourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return path === join(ROOT, "lib", "generated")
        ? []
        : listSourceFiles(path);
    }
    return entry.name.endsWith(".ts") && !entry.name.endsWith(".test.ts")
      ? [path]
      : [];
  });
}

function isKoreanLiteral(node: ts.Node): boolean {
  return (
    (ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateExpression(node)) &&
    HANGUL.test(node.getText())
  );
}

function collectLiterals(node: ts.Node, out: ts.Node[]) {
  if (isKoreanLiteral(node)) {
    out.push(node);
    return;
  }
  ts.forEachChild(node, (child) => collectLiterals(child, out));
}

/** 응답 문구가 들어가는 식들. */
function messageExpressions(node: ts.Node, inApiRoute: boolean): ts.Node[] {
  if (
    ts.isNewExpression(node) &&
    ERROR_CLASSES.has(node.expression.getText()) &&
    node.arguments?.[0]
  ) {
    return [node.arguments[0]];
  }
  if (ts.isCallExpression(node)) {
    const callee = node.expression.getText();
    if (callee === "consumeOrThrow" && node.arguments[1]) {
      return [node.arguments[1]];
    }
    if (inApiRoute && callee === "encodeURIComponent" && node.arguments[0]) {
      return [node.arguments[0]];
    }
    const body = node.arguments[0];
    if (
      (callee === "NextResponse.json" || callee === "Response.json") &&
      body &&
      ts.isObjectLiteralExpression(body)
    ) {
      return body.properties.flatMap((property) =>
        ts.isPropertyAssignment(property) &&
        ["message", "error"].includes(property.name.getText())
          ? [property.initializer]
          : [],
      );
    }
  }
  if (
    ts.isVariableDeclaration(node) &&
    /_MESSAGE$/.test(node.name.getText()) &&
    node.initializer
  ) {
    return [node.initializer];
  }
  return [];
}

function findServerMessages(): FoundMessage[] {
  const files = [
    ...listSourceFiles(join(ROOT, "app", "api")),
    ...listSourceFiles(join(ROOT, "lib")),
  ];
  return files.flatMap((path) => {
    const file = relative(ROOT, path).replaceAll("\\", "/");
    const source = ts.createSourceFile(
      path,
      readFileSync(path, "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    const inApiRoute = file.startsWith("app/api/");
    const found: FoundMessage[] = [];
    const visit = (node: ts.Node) => {
      for (const expression of messageExpressions(node, inApiRoute)) {
        const literals: ts.Node[] = [];
        collectLiterals(expression, literals);
        for (const literal of literals) {
          const { line } = source.getLineAndCharacterOfPosition(
            literal.getStart(),
          );
          found.push({ file, line: line + 1, node: literal });
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
    return found;
  });
}

/** 템플릿 리터럴을 값 자리만 `${}`로 바꾼 모양. 아래 예시 표의 키다. */
function templateShape(node: ts.TemplateExpression): string {
  return (
    node.head.text +
    node.templateSpans.map((span) => "${}" + span.literal.text).join("")
  );
}

function templateShapeRegExp(shape: string): RegExp {
  const escaped = shape
    .split("${}")
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`^${escaped.join("(.+?)")}$`);
}

/**
 * 값이 끼는 서버 문구마다 실제로 나갈 법한 예시. 패턴 표가 이 예시를 영어로 바꾸는지 본다.
 * 서버에 값이 끼는 문구를 새로 만들면 여기에 예시를, apiErrorMessages.ts에 패턴을 넣는다.
 */
const TEMPLATE_EXAMPLES: Record<string, string> = {
  "참고 이미지는 최대 ${}장까지 사용할 수 있습니다.":
    "참고 이미지는 최대 3장까지 사용할 수 있습니다.",
  "<image${}>를 사용하려면 참고 이미지를 ${}장 이상 추가해주세요.":
    "<image3>를 사용하려면 참고 이미지를 2장 이상 추가해주세요.",
  "하루 한도는 0~${} 사이의 정수이거나 제한 없음이어야 합니다.":
    "하루 한도는 0~10,000 사이의 정수이거나 제한 없음이어야 합니다.",
  "${}는 0 이상의 숫자여야 합니다.": "dalle3는 0 이상의 숫자여야 합니다.",
  "${}는 boolean 값이어야 합니다.": "dalle3Enabled는 boolean 값이어야 합니다.",
  "유효하지 않은 프로바이더입니다. (${})":
    "유효하지 않은 프로바이더입니다. (ollama, gemini)",
  "유효하지 않은 Gemini 모델입니다. (${})":
    "유효하지 않은 Gemini 모델입니다. (gemini-2.5-flash, gemini-2.5-pro)",
  "일일 보상은 ${}~${} 사이의 정수여야 합니다.":
    "일일 보상은 0~10,000 사이의 정수여야 합니다.",
  "개근 보너스는 ${}~${} 사이의 정수여야 합니다.":
    "개근 보너스는 0~50,000 사이의 정수여야 합니다.",
  "가입 요청이 너무 많습니다. ${} 뒤에 다시 시도해주세요.":
    "가입 요청이 너무 많습니다. 10분 뒤에 다시 시도해주세요.",
  "로그인 시도가 너무 많습니다. ${} 뒤에 다시 시도해주세요.":
    "로그인 시도가 너무 많습니다. 45초 뒤에 다시 시도해주세요.",
  "인증 메일 요청이 너무 많습니다. ${} 뒤에 다시 요청해주세요.":
    "인증 메일 요청이 너무 많습니다. 5분 뒤에 다시 요청해주세요.",
  "인증 메일은 ${} 뒤에 다시 요청할 수 있습니다.":
    "인증 메일은 1분 뒤에 다시 요청할 수 있습니다.",
  "비밀번호를 여러 번 틀려 잠시 막았습니다. ${} 뒤에 다시 시도해주세요.":
    "비밀번호를 여러 번 틀려 잠시 막았습니다. 15분 뒤에 다시 시도해주세요.",
  "비밀번호를 여러 번 틀린 기록이 있어 이 브라우저에서는 ${} 동안 로그인을 막았습니다. 전에 로그인했던 브라우저에서는 로그인할 수 있습니다.":
    "비밀번호를 여러 번 틀린 기록이 있어 이 브라우저에서는 30분 동안 로그인을 막았습니다. 전에 로그인했던 브라우저에서는 로그인할 수 있습니다.",
  "카테고리 추천 요청이 너무 많습니다. ${} 후 다시 시도해주세요.":
    "카테고리 추천 요청이 너무 많습니다. 20초 후 다시 시도해주세요.",
  "카테고리 추천에 실패했습니다. ${}":
    "카테고리 추천에 실패했습니다. Gemini API 요청 한도(100회)에 도달했습니다.",
  "Gemini API 요청 한도(${}회)에 도달했습니다.":
    "Gemini API 요청 한도(100회)에 도달했습니다.",
  "Gemini API 오류: ${}": "Gemini API 오류: Resource has been exhausted",
  "대기 중인 작업은 ${}개까지 둘 수 있습니다. 앞선 작업이 끝난 뒤 다시 시도해주세요.":
    "대기 중인 작업은 5개까지 둘 수 있습니다. 앞선 작업이 끝난 뒤 다시 시도해주세요.",
  "닉네임은 ${}자 이상 ${}자 이하여야 합니다.": NICKNAME_LENGTH_MESSAGE,
};

describe("서버 오류 문구의 영어 번역", () => {
  const found = findServerMessages();
  const where = ({ file, line }: FoundMessage) => `${file}:${line}`;

  test("소스에서 문구를 찾는다", () => {
    // 뽑는 규칙이 깨져 아무것도 못 찾으면 아래 검사가 모두 그냥 통과하므로 따로 본다.
    expect(found.length).toBeGreaterThan(100);
    expect(found.some(({ node }) => ts.isTemplateExpression(node))).toBe(true);
  });

  test("값이 없는 문구는 모두 영어로 바뀐다", () => {
    const missing = found.flatMap((item) => {
      if (ts.isTemplateExpression(item.node)) return [];
      const text = (
        item.node as ts.StringLiteral | ts.NoSubstitutionTemplateLiteral
      ).text;
      const english = translateApiErrorMessage(text, "en");
      return english === text || HANGUL.test(english)
        ? [`${where(item)} ${text}`]
        : [];
    });

    expect(missing).toEqual([]);
  });

  test("값이 낀 문구는 모두 예시가 있고, 예시가 영어로 바뀐다", () => {
    const problems = found.flatMap((item) => {
      if (!ts.isTemplateExpression(item.node)) return [];
      const shape = templateShape(item.node);
      const example = TEMPLATE_EXAMPLES[shape];
      if (example === undefined) return [`${where(item)} 예시 없음: ${shape}`];
      if (!templateShapeRegExp(shape).test(example)) {
        return [`${where(item)} 예시가 문구 모양과 다름: ${example}`];
      }
      const english = translateApiErrorMessage(example, "en");
      return english === example || HANGUL.test(english)
        ? [`${where(item)} 번역 없음: ${example}`]
        : [];
    });

    expect(problems).toEqual([]);
  });

  test("예시 표에 소스에서 사라진 문구가 남아 있지 않다", () => {
    const shapes = new Set(
      found.flatMap(({ node }) =>
        ts.isTemplateExpression(node) ? [templateShape(node)] : [],
      ),
    );

    expect(
      Object.keys(TEMPLATE_EXAMPLES).filter((shape) => !shapes.has(shape)),
    ).toEqual([]);
  });

  test("패턴은 저마다 하나 이상의 예시를 영어로 바꾼다", () => {
    const examples = Object.values(TEMPLATE_EXAMPLES);
    const unused = API_ERROR_PATTERNS_EN.filter(
      ({ pattern }) => !examples.some((example) => pattern.test(example)),
    ).map(({ pattern }) => String(pattern));

    expect(unused).toEqual([]);
  });
});
