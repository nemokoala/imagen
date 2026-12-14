import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// 페이지 이동은 next/link·next/navigation 대신 이 모듈을 쓴다. 현재 언어의 접두사(/en)를 붙여 준다.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
