import Link from "next/link";
import "./globals.css";

// 프록시가 언어를 정하지 않는 주소(점이 든 경로 등)에서만 그려진다. 언어를 모르므로 두 언어를 함께 보인다.
// 언어 경로 안의 404는 app/[locale]/not-found.tsx가 그린다.
export default function GlobalNotFound() {
  return (
    <html lang="ko">
      <body className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-background p-6 text-center text-foreground antialiased">
        <h1 className="text-7xl font-extrabold tracking-tight">404</h1>
        <p className="text-muted-foreground">
          페이지를 찾을 수 없습니다 · Page not found
        </p>
        {/* 언어를 모르므로 접두사 없는 주소로 보낸다. 프록시가 쿠키·브라우저 언어로 다시 고른다. */}
        <Link href="/" className="text-primary underline underline-offset-4">
          홈으로 이동 · Go home
        </Link>
      </body>
    </html>
  );
}
