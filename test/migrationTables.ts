/**
 * 마이그레이션 SQL에서 대소문자가 틀린 테이블명을 찾는다.
 * 로컬 Windows MySQL은 테이블명을 소문자로 알려 주고 대소문자를 구분하지 않아서 틀려도 돌아간다.
 * 운영 Linux MySQL은 구분하므로 배포 도중 마이그레이션에서 멈춘다.
 */

/** 스키마가 만드는 테이블명. `@@map`이 있으면 그 이름, 없으면 모델명이고, 다대다 조인 테이블을 뒤에 붙인다. */
export function schemaTables(schema: string): string[] {
  const models = [
    ...schema.matchAll(/^model (\w+) \{\r?\n([\s\S]*?)^\}/gm),
  ].map(([, name, body]) => ({ name, body }));
  return [
    ...models.map(
      ({ name, body }) => /^\s*@@map\("(\w+)"\)/m.exec(body)?.[1] ?? name,
    ),
    ...joinTables(models),
  ];
}

/**
 * 양쪽이 서로 목록인 관계에 Prisma가 만드는 조인 테이블. 이름은 `_관계이름`이고, 관계 이름을 적지 않았으면
 * 두 모델명을 알파벳순으로 이은 `_AToB`다. 한쪽만 목록이면 외래 키로 이으므로 조인 테이블이 없다.
 */
function joinTables(models: { name: string; body: string }[]): string[] {
  const names = new Set(models.map(({ name }) => name));
  const seen = new Set<string>();
  const joined = new Set<string>();
  for (const { name: model, body } of models) {
    for (const [, target, rest] of body.matchAll(
      /^\s*\w+\s+(\w+)\[\](.*)$/gm,
    )) {
      if (!names.has(target)) continue; // 스칼라 목록
      const relation =
        /@relation\((?:name:\s*)?"(\w+)"/.exec(rest)?.[1] ??
        [model, target].sort().join("To");
      const opposite = `${target} ${model} ${relation}`;
      if (seen.has(opposite)) joined.add(`_${relation}`);
      seen.add(`${model} ${target} ${relation}`);
    }
  }
  return [...joined];
}

const TABLE_REFERENCE =
  /\b(?:TABLE(?:\s+IF\s+(?:NOT\s+)?EXISTS)?|REFERENCES|INTO|UPDATE|FROM|JOIN|ON|RENAME\s+TO)\s+`?(\w+)`?/gi;

/** 아는 테이블과 철자는 같고 대소문자만 다른 이름. 모르는 이름(지운 테이블, 별칭)은 판단하지 않는다. */
export function findMiscasedTables(sql: string, tables: string[]): string[] {
  const exact = new Map(tables.map((table) => [table.toLowerCase(), table]));
  const code = sql.replace(/\/\*[\s\S]*?\*\//g, "").replace(/--.*$/gm, "");
  return [...code.matchAll(TABLE_REFERENCE)].flatMap(([, name]) => {
    const expected = exact.get(name.toLowerCase());
    return expected && expected !== name ? [`${name} → ${expected}`] : [];
  });
}
