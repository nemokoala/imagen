import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { splitLocalePath } from "@/lib/i18n/localePath";

// 언어 접두사 처리(/en, 기본 언어 ko는 접두사 없음)와 Accept-Language·NEXT_LOCALE 쿠키에 따른 이동
const handleI18nRouting = createMiddleware(routing);

export function proxy(request: NextRequest) {
  // 로그인 검사는 언어 접두사를 뗀 경로로 하고, 보낼 때는 같은 접두사를 붙인다.
  const { pathname, prefix } = splitLocalePath(request.nextUrl.pathname);
  const accessToken = request.cookies.get("accessToken");
  const refreshToken = request.cookies.get("refreshToken");
  const notLogin = !accessToken && !refreshToken;
  const notLoginDeniedPath = ["/generate", "/profile"];
  const redirectTo = (path: string) =>
    NextResponse.redirect(new URL(`${prefix}${path}`, request.url));

  // 로그인 유저 또는 이미 랜딩을 본 유저는 갤러리로 바로 이동
  const visited = request.cookies.get("visited");
  if (pathname === "/" && (accessToken || visited)) {
    return redirectTo("/explore");
  }

  if (notLogin) {
    if (notLoginDeniedPath.includes(pathname)) {
      return redirectTo("/?needLogin=true");
    }
  }

  if (
    pathname.startsWith("/auth") &&
    !pathname.includes("callback") &&
    !notLogin
  ) {
    return redirectTo("/explore");
  }
  return handleI18nRouting(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|public).*)",
  ],
};
