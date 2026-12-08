import { BlockList, isIP } from "node:net";

// 이 주소가 보이면 실제 사용자가 아니라 같은 기계·내부망을 거친 요청이다. 모두를 한 IP로 세면
// 공격자 한 명이 전체 사용자의 로그인을 막을 수 있어, IP를 모르는 것으로 보고 IP 제한을 건너뛴다.
// ::ffff:로 시작하는 IPv4 매핑 주소도 BlockList가 IPv4 규칙으로 걸러 준다.
const INTERNAL_RANGES: [address: string, prefix: number][] = [
  ["127.0.0.0", 8],
  ["10.0.0.0", 8],
  ["172.16.0.0", 12],
  ["192.168.0.0", 16],
  ["169.254.0.0", 16],
  ["::1", 128],
  ["fc00::", 7],
  ["fe80::", 10],
];

const internal = new BlockList();
for (const [address, prefix] of INTERNAL_RANGES) {
  internal.addSubnet(address, prefix, isIP(address) === 6 ? "ipv6" : "ipv4");
}

/**
 * 요청한 사람의 IP. 모르면 null이다.
 * x-forwarded-for의 맨 오른쪽 값을 쓴다. 왼쪽 값은 클라이언트가 마음대로 넣을 수 있고,
 * 맨 오른쪽은 바로 앞 프록시(nginx)가 붙인 값이다. 프록시가 헤더를 넘기지 않으면 Next가 소켓 주소
 * (127.0.0.1)로 채우므로 null이 된다.
 */
export function clientIpFrom(headers: Headers): string | null {
  const ip = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  if (!ip) return null;
  const family = isIP(ip);
  if (family === 0) return null;
  return internal.check(ip, family === 6 ? "ipv6" : "ipv4") ? null : ip;
}
