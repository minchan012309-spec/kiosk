import { expect, test } from "vitest";
import type { Order } from "../../../packages/shared/src/contracts";
import { exchangeGroups, exchangeSpeech, isExchangeOrder, soldIn } from "./zones";

const ex = (id: string, name: string, ticketId: string, createdAt: number, status = "delivered") =>
  ({ id, name: "[환전소] " + name, ticketId, createdAt, status, source: "exchange" }) as Order;

test("구분이 없는 기존 상품은 양쪽에서 판다", () => {
  expect([soldIn({}, "pc"), soldIn({}, "exchange")]).toEqual([true, true]);
  expect([soldIn({ zone: "pc" }, "pc"), soldIn({ zone: "pc" }, "exchange")]).toEqual([true, false]);
  expect([soldIn({ zone: "exchange" }, "pc"), soldIn({ zone: "exchange" }, "exchange")]).toEqual([false, true]);
});

test("한 번에 교환한 상품은 묶고, PC 주문과 취소는 뺀다", () => {
  const pc = { id: "p", name: "콜라", seatId: "1", status: "received", createdAt: 1 } as Order;
  const orders = [pc, ex("a", "사탕 ×2", "12345678", 1), ex("b", "젤리 ×1", "12345678", 1), ex("c", "사탕 ×1", "22222222", 2, "cancelled")];
  expect(isExchangeOrder(pc)).toBe(false);
  expect(exchangeGroups(orders).map((g) => g.items.map((o) => o.id))).toEqual([["a", "b"]]);
  expect(exchangeSpeech(orders)).toBe("환전소, 사탕 2개, 젤리 1개 교환.");
});
