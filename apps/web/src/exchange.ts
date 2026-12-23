import type { Product } from "../../../packages/shared/src/contracts";
import { soldIn } from "./zones";

export type ExchangeOption = {
  product: Product;
  /** 지금 잔액과 재고로 바꿀 수 있는 최대 개수. 0이면 교환 불가 */
  max: number;
  soldOut: boolean;
  /** 1개를 사기에 모자란 코인 */
  short: number;
};

/** 잔액으로 바꿀 수 있는 상품과 아직 못 바꾸는 상품을 나눕니다. */
export function exchangeOptions(products: Product[], coins: number) {
  const all: ExchangeOption[] = products
    .filter((p) => p.enabled !== false && soldIn(p, "exchange"))
    .map((product) => {
      const { price, stock } = product;
      const affordable = price > 0 ? Math.floor(coins / price) : stock;
      return {
        product,
        max: Math.max(0, Math.min(affordable, stock)),
        soldOut: stock < 1,
        short: Math.max(0, price - coins),
      };
    });
  return {
    available: all.filter((o) => o.max > 0),
    unavailable: all.filter((o) => o.max < 1),
  };
}
