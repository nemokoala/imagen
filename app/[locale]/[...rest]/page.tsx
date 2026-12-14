import { notFound } from "next/navigation";

// 없는 주소도 언어 레이아웃 안의 404(app/[locale]/not-found.tsx)로 그리게 한다.
// 이 경로가 없으면 루트 app/not-found.tsx로 떨어져 헤더와 번역이 빠진다.
export default function CatchAllPage() {
  notFound();
}
