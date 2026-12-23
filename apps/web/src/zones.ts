import type { Order, Product } from "../../../packages/shared/src/contracts";

export type Zone = "pc" | "exchange";
export const ZONE_LABELS = {
  all: "공용",
  pc: "PC존",
  exchange: "환전소",
} as const;

/** 구분 없이 등록된 기존 상품은 공용(all)입니다. */
export const productZone = (p: Pick<Product, "zone">) => p.zone || "all";
export const soldIn = (p: Pick<Product, "zone">, zone: Zone) =>
  productZone(p) === "all" || productZone(p) === zone;

/** 환전소 교환은 처리와 동시에 '전달 완료'로 기록되고 좌석이 없습니다. */
export const isExchangeOrder = (o: Pick<Order, "source">) =>
  o.source === "exchange";
export const orderItem = (o: Pick<Order, "name">) =>
  o.name.replace(/^\[환전소\]\s*/, "");
export const ticketTail = (o: Pick<Order, "ticketId">) =>
  "입장권 …" + (o.ticketId || "").slice(-4);

/** 한 번에 교환한 상품들을 한 묶음으로 모읍니다. */
export function exchangeGroups(orders: Order[]) {
  const groups = new Map<string, Order[]>();
  for (const o of orders) {
    if (!isExchangeOrder(o) || o.status === "cancelled") continue;
    const key = `${o.ticketId}:${o.createdAt}`;
    groups.set(key, [...(groups.get(key) || []), o]);
  }
  return [...groups].map(([key, items]) => ({
    key,
    items,
    createdAt: items[0].createdAt,
  }));
}
export const exchangeSpeech = (orders: Order[]) =>
  exchangeGroups(orders)
    .map(
      (g) =>
        "환전소, " +
        g.items
          .map((o) => orderItem(o).replace(/ ×(\d+)$/, " $1개"))
          .join(", ") +
        " 교환.",
    )
    .join(" ");
