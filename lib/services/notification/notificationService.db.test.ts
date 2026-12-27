import { describe, expect, test } from "vitest";
import { prisma } from "@/lib/prisma";
import { createUser } from "@/test/db/factories";
import { notificationService } from "./notificationService";

/** 오래된 것부터 만든다. 돌려주는 id도 그 순서다. */
async function addNotifications(userId: number, readFlags: boolean[]) {
  const ids: number[] = [];
  for (const isRead of readFlags) {
    const { id } = await prisma.notification.create({
      data: { userId, type: "GENERATION_DONE", message: "완성", isRead },
    });
    ids.push(id);
  }
  return ids;
}

const idsOf = (page: { notifications: { id: number }[] }) =>
  page.notifications.map(({ id }) => id);

describe("notificationService.getNotifications", () => {
  test("limit만큼 최신순으로 주고, 커서로 이어 읽으면 끝에서 멈춘다", async () => {
    const me = await createUser();
    const [a, b, c, d] = await addNotifications(me.id, Array(4).fill(false));

    const first = await notificationService.getNotifications(me.id, {
      cursor: null,
      limit: 2,
      unreadOnly: false,
    });
    expect(idsOf(first)).toEqual([d, c]);

    // 첫 페이지를 읽은 뒤 새 알림이 와도 다음 페이지에 같은 줄이 다시 나오지 않는다.
    await addNotifications(me.id, [false]);
    const second = await notificationService.getNotifications(me.id, {
      cursor: first.nextCursor,
      limit: 2,
      unreadOnly: false,
    });
    expect(idsOf(second)).toEqual([b, a]);
    expect(second.nextCursor).toBeNull();
  });

  test("안 읽은 것만 고르면 읽은 알림을 건너뛰고 페이지를 채운다", async () => {
    const me = await createUser();
    const [a, , c, , e] = await addNotifications(me.id, [
      false,
      true,
      false,
      true,
      false,
    ]);

    const first = await notificationService.getNotifications(me.id, {
      cursor: null,
      limit: 2,
      unreadOnly: true,
    });
    expect(idsOf(first)).toEqual([e, c]);

    // 앞 페이지의 알림을 읽어 목록에서 빠져도 다음 줄을 건너뛰지 않는다.
    await notificationService.markAsRead(e, me.id);
    const second = await notificationService.getNotifications(me.id, {
      cursor: first.nextCursor,
      limit: 2,
      unreadOnly: true,
    });
    expect(idsOf(second)).toEqual([a]);
    expect(second.nextCursor).toBeNull();
  });

  test("다른 사람의 알림은 커서를 넘겨도 나오지 않는다", async () => {
    const me = await createUser();
    const other = await createUser();
    const [mine] = await addNotifications(me.id, [false]);
    const [, last] = await addNotifications(other.id, [false, false]);

    const page = await notificationService.getNotifications(me.id, {
      cursor: last,
      limit: 20,
      unreadOnly: false,
    });
    expect(idsOf(page)).toEqual([mine]);
  });
});
