import { useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  PublicState,
  Ticket,
} from "../../../../packages/shared/src/contracts";
import {
  cloud,
  cloudRequest,
  makeScreenClient,
} from "../../../../packages/shared/src/cloud";
import { api, money, subscribe } from "../api";
import { Brand, ErrorMessage } from "../App";
import { exchangeOptions, type ExchangeOption } from "../exchange";

const IDLE_MS = 30_000;
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "back"];

// 이 화면에서 로그인한 계정은 관리자 화면(#/admin)과 공유하지 않습니다.
let screenClient: SupabaseClient | undefined;
const ownClient = () => (screenClient ??= makeScreenClient("exchange"));

/** 환전소 잔액 조회 화면 (#/exchange): 이용자가 입장권 번호를 직접 입력합니다. */
export function Exchange() {
  // undefined: 확인 중, null: 로그인 필요
  const [client, setClient] = useState<SupabaseClient | null>();
  const [state, setState] = useState<PublicState>();
  const [code, setCode] = useState("");
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(0);
  // 늦게 도착한 이전 사람의 조회 결과가 화면에 뜨지 않게 합니다.
  const request = useRef(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void (async () => {
      for (const c of [cloud, ownClient()]) {
        const { data } = await c.auth.getSession();
        if (data.session) return setClient(c);
      }
      setClient(null);
    })();
  }, []);

  const reset = () => {
    request.current++;
    setCode("");
    setTicket(null);
    setError("");
    setBusy(false);
  };

  const lookup = async (c: string, quiet = false) => {
    if (!client) return;
    const id = ++request.current;
    if (!quiet) {
      setBusy(true);
      setError("");
    }
    try {
      const t: Ticket = await cloudRequest(
        "/admin/tickets/lookup",
        { code: c },
        undefined,
        undefined,
        client,
      );
      if (id !== request.current) return;
      if (t.status !== "issued") {
        setTicket(null);
        setCode("");
        setError("아직 등록되지 않은 입장권이에요. 입구에서 먼저 등록해 주세요.");
      } else setTicket(t);
    } catch (e) {
      if (id !== request.current || quiet) return;
      setCode("");
      const { data } = await client.auth.getSession();
      if (!data.session) setClient(null);
      setError((e as Error).message);
    } finally {
      if (id === request.current) setBusy(false);
    }
  };

  const type = (value: string) => {
    if (busy) return;
    const v = value.replace(/\D/g, "").slice(0, 8);
    setCode(v);
    setError("");
    if (v.length === 8) void lookup(v);
  };

  // 옆에서 환전·코인 지급이 되면 잔액과 재고를 바로 갱신합니다.
  const shown = useRef<() => void>(() => {});
  shown.current = () => {
    if (ticket && !busy) void lookup(ticket.id, true);
  };
  useEffect(() => {
    const refresh = () => {
      api<PublicState>("/public/state")
        .then(setState)
        .catch(() => {});
      shown.current();
    };
    refresh();
    return subscribe(refresh);
  }, []);

  // 자리를 비우면 다음 사람을 위해 처음 화면으로 돌아갑니다.
  useEffect(() => {
    if (!ticket && !code && !error) return;
    const t = setTimeout(reset, IDLE_MS);
    return () => clearTimeout(t);
  }, [ticket?.id, code, error, touched]);

  // 키보드·바코드 스캐너 입력을 항상 받을 수 있게 합니다.
  useEffect(() => {
    if (client && !ticket && !busy) input.current?.focus();
  }, [client, ticket, busy]);

  if (client === undefined)
    return <div className="auth-screen">불러오는 중…</div>;
  if (!client)
    return (
      <div className="auth-screen">
        <Brand />
        <div className="panel auth-card">
          <div className="eyebrow">EXCHANGE</div>
          <h1>환전소 화면 시작</h1>
          <p className="muted">
            운영자가 한 번만 로그인하세요. 이 로그인은 잔액 조회에만 쓰이고, 탭을
            닫으면 풀립니다.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              setBusy(true);
              setError("");
              try {
                await cloudRequest(
                  "/admin/login",
                  { email: data.get("email"), password: data.get("password") },
                  undefined,
                  undefined,
                  ownClient(),
                );
                setClient(ownClient());
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              아이디 또는 이메일
              <input
                name="email"
                type="text"
                autoCapitalize="none"
                required
                autoComplete="off"
              />
            </label>
            <label>
              비밀번호
              <input
                name="password"
                type="password"
                required
                autoComplete="off"
              />
            </label>
            <ErrorMessage message={error} />
            <button className="primary wide" disabled={busy}>
              {busy ? "확인 중…" : "시작"}
            </button>
          </form>
        </div>
      </div>
    );

  const coins = ticket?.coins || 0;
  const { available, unavailable } = exchangeOptions(
    state?.products || [],
    coins,
  );
  const card = (o: ExchangeOption) => (
    <li key={o.product.id} className={"ex-card" + (o.max ? "" : " off")}>
      {o.product.imageUrl && <img src={o.product.imageUrl} alt="" />}
      <strong>{o.product.name}</strong>
      <b>
        {money(o.product.price)}
        <small> 코인</small>
      </b>
      <span>
        {o.max
          ? `최대 ${money(o.max)}개`
          : o.soldOut
            ? "품절"
            : `${money(o.short)} 코인 부족`}
      </span>
    </li>
  );

  return (
    <div className="exchange-screen" onPointerDown={() => setTouched(Date.now())}>
      <header>
        <Brand />
        {document.fullscreenEnabled && (
          <button
            className="subtle"
            onClick={() =>
              void (document.fullscreenElement
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen())
            }
          >
            ⛶ 전체 화면
          </button>
        )}
      </header>
      {ticket ? (
        <main className="ex-result">
          <section className="panel ex-balance">
            <div>
              <small>입장권 {ticket.id}</small>
              <h1>현재 보유 코인</h1>
            </div>
            <strong>
              {money(coins)}
              <small> 코인</small>
            </strong>
          </section>
          <h2>지금 바꿀 수 있는 간식</h2>
          {!state ? (
            <p className="muted">상품을 불러오는 중…</p>
          ) : available.length ? (
            <ul className="ex-grid">{available.map(card)}</ul>
          ) : (
            <p className="muted ex-none">
              지금 잔액으로 바꿀 수 있는 간식이 없어요.
            </p>
          )}
          {!!unavailable.length && (
            <>
              <h3>아직 바꿀 수 없어요</h3>
              <ul className="ex-grid">{unavailable.map(card)}</ul>
            </>
          )}
          <footer>
            <p>고른 간식을 환전소 운영자에게 말해 주세요.</p>
            <button className="primary" onClick={reset}>
              다음 사람 · 처음으로
            </button>
          </footer>
        </main>
      ) : (
        <main className="ex-entry">
          <h1>내 코인 확인하기</h1>
          <p className="muted">입장권에 적힌 8자리 번호를 입력하세요.</p>
          <input
            ref={input}
            className="code-input"
            aria-label="입장권 번호 8자리"
            value={code}
            // 태블릿 자판 대신 아래 숫자판을 씁니다. 스캐너와 키보드는 그대로 됩니다.
            inputMode="none"
            placeholder="00000000"
            autoComplete="off"
            readOnly={busy}
            onChange={(e) => type(e.target.value)}
          />
          <ErrorMessage message={error} />
          <div className="ex-keys">
            {KEYS.map((k) => (
              <button
                key={k}
                disabled={busy}
                onClick={() => {
                  type(
                    k === "clear"
                      ? ""
                      : k === "back"
                        ? code.slice(0, -1)
                        : code + k,
                  );
                  input.current?.focus();
                }}
              >
                {k === "clear" ? "지우기" : k === "back" ? "←" : k}
              </button>
            ))}
          </div>
          <p className="muted" role="status">
            {busy ? "확인하고 있어요…" : ""}
          </p>
        </main>
      )}
    </div>
  );
}
