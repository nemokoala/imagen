import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

/**
 * 이용약관·개인정보 처리방침 본문의 틀. 문구는 messages의 legal 네임스페이스에 있고
 * TermsDocument·PrivacyDocument가 서버에서 읽어 채운다.
 */
export function LegalDocument({
  title,
  effectiveDate,
  notice,
  children,
}: {
  title: string;
  /** 시행일 문구. 예: "시행일: 2026년 12월 14일" */
  effectiveDate: string;
  /** 번역본 안내. 두 언어의 내용이 다르면 한국어판을 따른다는 문구 */
  notice: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-10 md:px-8 md:py-14">
      <header className="mb-8 border-b pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{effectiveDate}</p>
        <p className="mt-1 text-xs text-muted-foreground">{notice}</p>
      </header>
      <div className="space-y-8 break-keep text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </article>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

export function LegalList({
  ordered = false,
  className,
  children,
}: {
  ordered?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag
      className={cn(
        "space-y-1.5 pl-5",
        ordered ? "list-decimal" : "list-disc",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** 처리 항목·위탁처처럼 열이 있는 내용. 좁은 화면에서는 표 안에서 가로로 넘긴다(Table이 감싼다). */
export function LegalTable({
  head,
  rows,
}: {
  head: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {head.map((cell) => (
            <TableHead key={cell} className="whitespace-nowrap">
              {cell}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, rowIndex) => (
          <TableRow key={rowIndex}>
            {row.map((cell, cellIndex) => (
              <TableCell
                key={cellIndex}
                className="align-top whitespace-normal"
              >
                {cell}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
