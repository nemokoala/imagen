import ts from "typescript";

/**
 * User.credits를 바꾸는 코드를 소스에서 찾는다. creditService.source.test.ts가 저장소 전체를 이것으로 훑어
 * creditService.ts 밖의 쓰기를 막는다. 표본 시험은 test/creditWrites.test.ts에 있다.
 *
 * 찾는 것:
 * - Prisma 쓰기 메서드(create·createMany·update·updateMany·upsert 등)의 첫 인자 안에서 값을 쓰는 credits 속성.
 *   where·select·orderBy처럼 값을 쓰지 않는 칸은 들어가지 않는다. 배열 요소, as·satisfies·괄호, 삼항식,
 *   펼친 객체(...base), 같은 파일의 변수에 담아 넘긴 값, 관계 쓰기(user: { update: { credits } })까지 따라간다.
 * - 원시 SQL의 UPDATE … User … SET … credits(별칭 포함), INSERT·REPLACE INTO User … credits.
 *   문자열을 + 로 이어 붙인 SQL도 이어 붙인 뒤 본다.
 *
 * 못 찾는 것(알려진 한계): 다른 파일에서 가져오거나 함수가 만들어 돌려주는 값, Object.assign 같은 실행 중 조립,
 * 이름을 식으로 만든 키([key]), 문자열이 아닌 곳에서 실행 중 조립한 SQL, Prisma 클라이언트 확장.
 * 같은 이름의 변수는 범위를 가리지 않고 모두 따라간다(놓치기보다 더 잡는 쪽).
 */

export type Finding = { file: string; line: number; text: string };

/** 첫 인자가 쓰기 인자인 Prisma 메서드 */
const WRITE_METHODS = new Set([
  "create",
  "createMany",
  "createManyAndReturn",
  "update",
  "updateMany",
  "updateManyAndReturn",
  "upsert",
]);

/** 쓰기 인자 안에서 값을 쓰지 않는 칸. 여기 있는 credits는 조건·선택·정렬이다. */
const READ_KEYS = new Set([
  "where",
  "select",
  "include",
  "omit",
  "orderBy",
  "cursor",
  "distinct",
  "connect",
  "disconnect",
]);

// 백틱과 이스케이프(\`)는 지운 뒤 맞춰 본다.
const RAW_CREDIT_WRITE = [
  /\bUPDATE\b[\s\S]*?\bUser\b[\s\S]*?\bSET\b[\s\S]*\bcredits\b/i,
  /\b(?:INSERT|REPLACE)\s+(?:(?:LOW_PRIORITY|DELAYED|HIGH_PRIORITY|IGNORE)\s+)*INTO\s+User\b[\s\S]*\bcredits\b/i,
];

const LOGICAL_OPERATORS = new Set([
  ts.SyntaxKind.QuestionQuestionToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.AmpersandAmpersandToken,
]);

/** 괄호·as·satisfies·!·<T> 단언을 벗긴다. */
function unwrap(expression: ts.Expression): ts.Expression {
  let current = expression;
  while (
    ts.isParenthesizedExpression(current) ||
    ts.isAsExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isNonNullExpression(current) ||
    ts.isTypeAssertionExpression(current)
  ) {
    current = current.expression;
  }
  return current;
}

/** 속성 이름. 식으로 만든 이름은 문자열 리터럴일 때만 안다. */
function propertyName(name: ts.PropertyName): string | undefined {
  if (
    ts.isIdentifier(name) ||
    ts.isStringLiteral(name) ||
    ts.isNumericLiteral(name) ||
    ts.isNoSubstitutionTemplateLiteral(name)
  ) {
    return name.text;
  }
  if (ts.isComputedPropertyName(name)) {
    const expression = unwrap(name.expression);
    if (ts.isStringLiteralLike(expression)) return expression.text;
  }
  return undefined;
}

/** 파일 안에서 이름마다 대입된 값(선언의 초기값, `name = 값`)을 모은다. */
function collectAssignments(source: ts.SourceFile) {
  const values = new Map<string, ts.Expression[]>();
  const add = (name: string, value: ts.Expression) =>
    values.set(name, [...(values.get(name) ?? []), value]);
  const visit = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer
    ) {
      add(node.name.text, node.initializer);
    }
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isIdentifier(node.left)
    ) {
      add(node.left.text, node.right);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return values;
}

/** 문자열을 + 로 이어 붙인 식이면 이어 붙인 글자. 문자열이 아닌 조각은 빈칸으로 둔다. */
function concatenatedText(node: ts.Node): string | null {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.getText();
  }
  if (ts.isTemplateExpression(node)) return node.getText();
  if (ts.isParenthesizedExpression(node)) {
    return concatenatedText(node.expression);
  }
  if (
    ts.isBinaryExpression(node) &&
    node.operatorToken.kind === ts.SyntaxKind.PlusToken
  ) {
    const left = concatenatedText(node.left);
    const right = concatenatedText(node.right);
    if (left === null && right === null) return null;
    return `${left ?? " "} ${right ?? " "}`;
  }
  return null;
}

const isPlusChainPart = (node: ts.Node) =>
  node.parent !== undefined &&
  ts.isBinaryExpression(node.parent) &&
  node.parent.operatorToken.kind === ts.SyntaxKind.PlusToken;

export function findCreditWrites(file: string, text: string): Finding[] {
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const assignments = collectAssignments(source);
  const found: Finding[] = [];
  const reported = new Set<ts.Node>();
  const report = (node: ts.Node) => {
    if (reported.has(node)) return;
    reported.add(node);
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    found.push({ file, line: line + 1, text: node.getText().slice(0, 80) });
  };

  /** 쓰기 인자(또는 그 안의 값)에서 credits 쓰기를 찾는다. */
  const scanWriteValue = (expression: ts.Expression, seen: Set<ts.Node>) => {
    const value = unwrap(expression);
    if (seen.has(value)) return;
    seen.add(value);

    if (ts.isIdentifier(value)) {
      for (const assigned of assignments.get(value.text) ?? []) {
        scanWriteValue(assigned, seen);
      }
    } else if (ts.isObjectLiteralExpression(value)) {
      for (const property of value.properties) {
        if (ts.isSpreadAssignment(property)) {
          scanWriteValue(property.expression, seen);
        } else if (ts.isShorthandPropertyAssignment(property)) {
          if (property.name.text === "credits") report(property);
          else if (!READ_KEYS.has(property.name.text)) {
            scanWriteValue(property.name, seen);
          }
        } else if (ts.isPropertyAssignment(property)) {
          const name = propertyName(property.name);
          if (name === "credits") report(property);
          else if (name === undefined || !READ_KEYS.has(name)) {
            scanWriteValue(property.initializer, seen);
          }
        }
      }
    } else if (ts.isArrayLiteralExpression(value)) {
      for (const element of value.elements) {
        scanWriteValue(
          ts.isSpreadElement(element) ? element.expression : element,
          seen,
        );
      }
    } else if (ts.isConditionalExpression(value)) {
      scanWriteValue(value.whenTrue, seen);
      scanWriteValue(value.whenFalse, seen);
    } else if (
      ts.isBinaryExpression(value) &&
      LOGICAL_OPERATORS.has(value.operatorToken.kind)
    ) {
      scanWriteValue(value.left, seen);
      scanWriteValue(value.right, seen);
    }
  };

  const visit = (node: ts.Node) => {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      WRITE_METHODS.has(node.expression.name.text) &&
      node.arguments[0]
    ) {
      scanWriteValue(node.arguments[0], new Set());
    }
    if (!isPlusChainPart(node)) {
      const sql = concatenatedText(node);
      if (
        sql !== null &&
        RAW_CREDIT_WRITE.some((pattern) =>
          pattern.test(sql.replace(/[\\`]/g, "")),
        )
      ) {
        report(node);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}
