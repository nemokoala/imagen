import { describe, expect, test } from "vitest";
import { clientIpFrom } from "./clientIp";

const headersWith = (forwardedFor?: string) =>
  new Headers(
    forwardedFor === undefined ? {} : { "x-forwarded-for": forwardedFor },
  );

describe("clientIpFrom", () => {
  test.each([
    ["IPv4 하나", "203.0.113.7", "203.0.113.7"],
    ["IPv6 하나", "2001:db8::1", "2001:db8::1"],
    ["앞뒤 공백", "  203.0.113.7  ", "203.0.113.7"],
    ["172.16/12 바로 바깥", "172.32.0.1", "172.32.0.1"],
  ])("%s는 그 주소를 돌려준다", (_, header, expected) => {
    expect(clientIpFrom(headersWith(header))).toBe(expected);
  });

  // 왼쪽 값은 클라이언트가 보낸 헤더에 들어 있던 것이라 위조할 수 있다.
  test("여러 값이면 프록시가 붙인 맨 오른쪽 값을 쓴다", () => {
    expect(clientIpFrom(headersWith("198.51.100.9, 203.0.113.7"))).toBe(
      "203.0.113.7",
    );
    expect(clientIpFrom(headersWith("1.1.1.1,203.0.113.7"))).toBe(
      "203.0.113.7",
    );
  });

  test.each([
    ["헤더 없음", undefined],
    ["빈 값", ""],
    ["끝이 빈 목록", "203.0.113.7, "],
    ["IP가 아닌 값", "unknown"],
    ["포트가 붙은 값", "203.0.113.7:51234"],
  ])("%s는 모르는 IP(null)로 본다", (_, header) => {
    expect(clientIpFrom(headersWith(header))).toBeNull();
  });

  // 프록시가 헤더를 넘기지 않으면 Next가 소켓 주소로 채운다. 모두 같은 IP로 세면 한 사람이 전체를 막는다.
  test.each([
    "127.0.0.1",
    "127.8.8.8",
    "::1",
    "::ffff:127.0.0.1",
    "10.1.2.3",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.0.10",
    "169.254.1.1",
    "fc00::1",
    "fd12:3456::1",
    "fe80::1",
    "::ffff:10.1.2.3",
    "::ffff:192.168.0.10",
  ])("내부 주소 %s는 모르는 IP(null)로 본다", (address) => {
    expect(clientIpFrom(headersWith(address))).toBeNull();
  });

  test("맨 오른쪽이 내부 주소면 왼쪽에 공개 주소가 있어도 null이다", () => {
    expect(clientIpFrom(headersWith("203.0.113.7, 10.0.0.2"))).toBeNull();
  });
});
