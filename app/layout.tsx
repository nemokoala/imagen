// 실제 루트 레이아웃(<html>)은 언어별로 app/[locale]/layout.tsx에 있다.
// 언어 경로 밖에서 나는 404(app/not-found.tsx)를 그리려면 여기에 레이아웃이 있어야 해서 자식만 그대로 넘긴다.
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
