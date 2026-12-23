import { expect, test } from "vitest";
import type { Product } from "../../../packages/shared/src/contracts";
import { exchangeOptions } from "./exchange";

const p = (id: string, price: number, stock: number, enabled = true) =>
  ({ id, name: id, price, stock, enabled, version: 1 }) as Product;

test("잔액과 재고 안에서 바꿀 수 있는 개수를 계산한다", () => {
  const { available, unavailable } = exchangeOptions(
    [p("사탕", 300, 2), p("젤리", 500, 9), p("라면", 1500, 9), p("콜라", 100, 0)],
    1200,
  );
  expect(available.map((o) => [o.product.id, o.max])).toEqual([
    ["사탕", 2],
    ["젤리", 2],
  ]);
  expect(unavailable.map((o) => [o.product.id, o.soldOut, o.short])).toEqual([
    ["라면", false, 300],
    ["콜라", true, 0],
  ]);
});

test("잔액과 가격이 같으면 바꿀 수 있고, 숨긴 상품은 나오지 않는다", () => {
  const r = exchangeOptions([p("a", 500, 1), p("b", 100, 5, false)], 500);
  expect(r.available.map((o) => o.product.id)).toEqual(["a"]);
  expect(r.unavailable).toEqual([]);
});

test("PC존 전용 상품은 환전소에 나오지 않는다", () => {
  const r = exchangeOptions([{ ...p("a", 100, 1), zone: "pc" }, { ...p("b", 100, 1), zone: "exchange" }], 500);
  expect([...r.available, ...r.unavailable].map((o) => o.product.id)).toEqual(["b"]);
});

test("무료 상품은 재고만큼, 잔액 0이면 유료 상품은 불가", () => {
  const r = exchangeOptions([p("free", 0, 3), p("a", 100, 3)], 0);
  expect(r.available.map((o) => [o.product.id, o.max])).toEqual([["free", 3]]);
  expect(r.unavailable[0].short).toBe(100);
});
