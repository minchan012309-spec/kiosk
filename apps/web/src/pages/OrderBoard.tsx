import { useEffect, useRef, useState } from "react";
import type {
  AdminState,
  Order,
} from "../../../../packages/shared/src/contracts";
import { PendingOperations } from "../../../../packages/shared/src/operations";
import { api, subscribe } from "../api";
import { Brand, ErrorMessage } from "../App";
import {
  exchangeGroups,
  exchangeSpeech,
  isExchangeOrder,
  orderItem,
  ticketTail,
  type Zone,
} from "../zones";
import { confirmInApp as confirm } from "../dialogs";

const REMIND_MS = 45_000;
const FRESH_MS = 60_000;
/** 환전소 교환 카드는 이 시간이 지나면 알아서 내려갑니다. */
const EXCHANGE_MS = 10 * 60_000;
const handedKey = "pcclub.exchangeHanded.v1";
const prefsKey = "pcclub.orderBoard.v1";
type Prefs = { sound: boolean; voice: boolean; remind: boolean };
const loadPrefs = (): Prefs => {
  try {
    return {
      sound: true,
      voice: true,
      remind: true,
      ...JSON.parse(localStorage.getItem(prefsKey) || "{}"),
    };
  } catch {
    return { sound: true, voice: true, remind: true };
  }
};

let audio: AudioContext | undefined;
/** 딩-동 두 음 알림. 태블릿 스피커에서도 잘 들리도록 크게. */
export function chime(times = 1) {
  audio ??= new AudioContext();
  void audio.resume();
  const start = audio.currentTime + 0.05;
  for (let t = 0; t < times; t++)
    [1318.5, 987.8].forEach((freq, i) => {
      const at = start + t * 0.9 + i * 0.32;
      const osc = audio!.createOscillator();
      const gain = audio!.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.9, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
      osc.connect(gain).connect(audio!.destination);
      osc.start(at);
      osc.stop(at + 0.75);
    });
}
export function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ko-KR";
  u.rate = 0.95;
  const voice = speechSynthesis
    .getVoices()
    .find((v) => v.lang.toLowerCase().startsWith("ko"));
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}
/** "3" → "3번 PC", "A-3" → "A-3 PC" */
export const seatCall = (name: string) =>
  /^\d+$/.test(name) ? `${name}번 PC` : `${name} PC`;
/** 새 주문을 좌석별로 묶어 읽을 문장을 만듭니다. */
export function announcement(
  orders: Order[],
  seatName: (id: string) => string,
) {
  const bySeat = new Map<string, Map<string, number>>();
  for (const o of orders) {
    const items = bySeat.get(o.seatId) || new Map<string, number>();
    items.set(o.name, (items.get(o.name) || 0) + 1);
    bySeat.set(o.seatId, items);
  }
  return [...bySeat]
    .map(
      ([seat, items]) =>
        `${seatCall(seatName(seat))}, ${[...items]
          .map(([n, c]) => (c > 1 ? `${n} ${c}개` : n))
          .join(", ")} 주문.`,
    )
    .join(" ");
}

export function OrderBoard({ zone }: { zone: Zone | "all" }) {
  const showPc = zone !== "exchange";
  const showExchange = zone !== "pc";
  const zoneRef = useRef(zone);
  zoneRef.current = zone;
  // 환전소 교환은 서버에서 이미 완료 상태라, 건네준 표시는 이 태블릿에만 저장합니다.
  const [handed, setHanded] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(handedKey) || "[]");
    } catch {
      return [];
    }
  });
  const [state, setState] = useState<AdminState>();
  const [logged, setLogged] = useState<boolean>();
  const [started, setStarted] = useState(false);
  const [prefs, setPrefs] = useState(loadPrefs);
  // 새로 들어온 주문 id → 테두리 깜빡임을 멈출 시각
  const [fresh, setFresh] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  const known = useRef<Set<string>>(undefined);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const startedRef = useRef(started);
  startedRef.current = started;
  const pending = useRef(new PendingOperations(sessionStorage));
  const seatName = (id: string) =>
    state?.seats.find((s) => s.id === id)?.name || "?";

  const alert = (text: string, times: number) => {
    const p = prefsRef.current;
    if (!startedRef.current) return;
    if (p.sound) chime(times);
    if (p.voice) setTimeout(() => speak(text), p.sound ? 900 * times : 0);
    navigator.vibrate?.([300, 150, 300]);
  };

  const refresh = async () => {
    try {
      const next = await api<AdminState>("/admin/state");
      setLogged(true);
      setState(next);
      const added = next.orders.filter(
        (o) => known.current && !known.current.has(o.id),
      );
      const pcFresh = added.filter(
        (o) =>
          zoneRef.current !== "exchange" &&
          !isExchangeOrder(o) &&
          o.status === "received",
      );
      const exchangeFresh = added.filter(
        (o) => zoneRef.current !== "pc" && isExchangeOrder(o),
      );
      const fresh = [...pcFresh, ...exchangeFresh];
      // 처음 불러올 때 있던 주문은 다시 읽지 않습니다.
      known.current = new Set(next.orders.map((o) => o.id));
      if (fresh.length) {
        const name = (id: string) =>
          next.seats.find((s) => s.id === id)?.name || "?";
        const text = [
          pcFresh.length &&
            "주문이 들어왔습니다. " + announcement(pcFresh, name),
          exchangeSpeech(exchangeFresh),
        ]
          .filter(Boolean)
          .join(" ");
        const until = Date.now() + FRESH_MS;
        setFresh((f) => ({
          ...f,
          ...Object.fromEntries(fresh.map((o) => [o.id, until])),
        }));
        alert(text, 2);
      }
    } catch {
      setLogged(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);
  useEffect(() => {
    if (!logged) return;
    const unsub = subscribe(() => void refresh());
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      unsub();
      clearInterval(clock);
    };
  }, [logged]);

  // 아무도 확인하지 않은 주문이 남아 있으면 주기적으로 다시 알립니다.
  const pcOrders = showPc
    ? state?.orders.filter((o) => !isExchangeOrder(o)) || []
    : [];
  const waiting = pcOrders.filter((o) => o.status === "received");
  const waitingRef = useRef(waiting);
  waitingRef.current = waiting;
  useEffect(() => {
    if (!started) return;
    const timer = setInterval(() => {
      const w = waitingRef.current;
      if (!prefsRef.current.remind || !w.length) return;
      const oldest = Math.min(...w.map((o) => o.createdAt));
      if (Date.now() - oldest < REMIND_MS) return;
      alert(`확인하지 않은 주문이 ${w.length}건 있습니다.`, 1);
    }, REMIND_MS);
    return () => clearInterval(timer);
  }, [started]);

  // 화면 꺼짐 방지
  useEffect(() => {
    if (!started || !("wakeLock" in navigator)) return;
    let lock: any;
    const take = async () => {
      try {
        lock = await (navigator as any).wakeLock.request("screen");
      } catch {}
    };
    void take();
    const onVisible = () =>
      document.visibilityState === "visible" && void take();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release?.();
    };
  }, [started]);

  useEffect(() => {
    localStorage.setItem(prefsKey, JSON.stringify(prefs));
  }, [prefs]);

  const setStatus = async (o: Order, status: Order["status"]) => {
    if (busy) return;
    if (
      status === "cancelled" &&
      !(await confirm(
        `${seatCall(seatName(o.seatId))} ${o.name} 주문을 취소하고 코인과 재고를 되돌릴까요?`,
      ))
    )
      return;
    setBusy(true);
    setError("");
    try {
      const path = "/admin/orders/" + o.id;
      await pending.current.run(path, { status }, (key) =>
        api(path, { status }, key),
      );
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (logged === undefined)
    return <div className="auth-screen">불러오는 중…</div>;
  if (!logged)
    return (
      <div className="auth-screen">
        <Brand />
        <div className="panel auth-card">
          <div className="eyebrow">ORDER ALERT</div>
          <h1>주문 알림 화면</h1>
          <p className="muted">
            주문 관리 권한이 있는 관리자 계정으로 로그인하세요. 이 태블릿은
            로그인 상태가 유지됩니다.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              setBusy(true);
              setError("");
              try {
                await api("/admin/login", {
                  email: data.get("email"),
                  password: data.get("password"),
                });
                await refresh();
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
                autoComplete="username"
              />
            </label>
            <label>
              비밀번호
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
              />
            </label>
            <ErrorMessage message={error} />
            <button className="primary wide" disabled={busy}>
              {busy ? "확인 중…" : "로그인"}
            </button>
          </form>
        </div>
      </div>
    );

  const noPermission =
    !!state?.profile &&
    state.profile.role !== "owner" &&
    !state.profile.permissions.includes("orders.manage");
  const groups = showExchange ? exchangeGroups(state?.orders || []) : [];
  const toHand = groups.filter(
    (g) =>
      now - g.createdAt < EXCHANGE_MS && !handed.includes(g.items[0].id),
  );
  const exchanged = groups
    .filter((g) => !toHand.includes(g))
    .slice(-8)
    .reverse();
  const markHanded = (id: string) => {
    const next = [...handed, id].slice(-300);
    setHanded(next);
    localStorage.setItem(handedKey, JSON.stringify(next));
  };
  const preparing = pcOrders.filter((o) => o.status === "preparing");
  const done = pcOrders
    .filter((o) => o.status === "delivered")
    .slice(-6)
    .reverse();
  const ago = (t: number) => {
    const m = Math.floor(Math.max(0, now - t) / 60000);
    return m < 1 ? "방금" : `${m}분 전`;
  };
  const card = (o: Order) => (
    <div
      key={o.id}
      className={
        "ob-card" +
        (o.status === "received" && now - o.createdAt > 3 * 60000
          ? " late"
          : "") +
        (o.status === "received" && (fresh[o.id] || 0) > now ? " fresh" : "")
      }
    >
      <div className="ob-seat">{seatCall(seatName(o.seatId))}</div>
      <div className="ob-item">{o.name}</div>
      <div className="ob-meta">
        {new Date(o.createdAt).toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
        })}{" "}
        · {ago(o.createdAt)}
      </div>
      <div className="ob-actions">
        {o.status === "received" && (
          <button
            className="primary"
            disabled={busy}
            onClick={() => void setStatus(o, "preparing")}
          >
            확인 · 준비 시작
          </button>
        )}
        {o.status === "preparing" && (
          <button
            className="primary"
            disabled={busy}
            onClick={() => void setStatus(o, "delivered")}
          >
            전달 완료
          </button>
        )}
        <button
          className="subtle"
          disabled={busy}
          onClick={() => void setStatus(o, "cancelled")}
        >
          취소
        </button>
      </div>
    </div>
  );

  return (
    <div className="order-board">
      <header className="ob-header">
        <Brand />
        <h1>{zone === "exchange" ? "교환 알림" : "주문 알림"}</h1>
        <div className="ob-zones" role="group" aria-label="알림 받을 곳">
          {(
            [
              ["pc", "PC존"],
              ["exchange", "환전소"],
              ["all", "전체"],
            ] as const
          ).map(([z, label]) => (
            <a
              key={z}
              href={"#/orders/" + z}
              aria-current={zone === z ? "page" : undefined}
            >
              {label}
            </a>
          ))}
        </div>
        <div className="ob-toggles">
          {(
            [
              ["sound", "알림음"],
              ["voice", "음성"],
              ["remind", "반복 알림"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              className={prefs[k] ? "active" : ""}
              onClick={() => setPrefs({ ...prefs, [k]: !prefs[k] })}
            >
              {prefs[k] ? "●" : "○"} {label}
            </button>
          ))}
          <button
            onClick={() => {
              if (prefs.sound) chime(1);
              if (prefs.voice)
                setTimeout(
                  () => speak("1번 PC, 콜라 주문. 소리 테스트입니다."),
                  prefs.sound ? 900 : 0,
                );
            }}
          >
            🔊 테스트
          </button>
          <a className="subtle" href="#/admin">
            관리자 화면
          </a>
        </div>
      </header>
      <ErrorMessage message={error} />
      {noPermission && (
        <div className="error">
          이 계정에는 주문 관리 권한이 없어 주문이 보이지 않습니다.
        </div>
      )}
      <div className="ob-columns">
        <section className="ob-col new">
          <h2>
            {zone === "exchange" ? "건네줄 간식" : "새 주문"}{" "}
            <span>{waiting.length + toHand.length}</span>
          </h2>
          {!waiting.length && !toHand.length && (
            <p className="muted ob-empty">
              {zone === "exchange" ? "새 교환이 없어요." : "새 주문이 없어요."}
            </p>
          )}
          {waiting.map(card)}
          {toHand.map((g) => (
            <div
              key={g.key}
              className={
                "ob-card exchange" +
                ((fresh[g.items[0].id] || 0) > now ? " fresh" : "")
              }
            >
              <div className="ob-seat">환전소</div>
              {g.items.map((o) => (
                <div className="ob-item" key={o.id}>
                  {orderItem(o)}
                </div>
              ))}
              <div className="ob-meta">
                {ticketTail(g.items[0])} · {ago(g.createdAt)}
              </div>
              <div className="ob-actions">
                <button
                  className="primary"
                  onClick={() => markHanded(g.items[0].id)}
                >
                  건네줬어요
                </button>
              </div>
            </div>
          ))}
        </section>
        <section className="ob-col">
          {showPc && (
            <h2>
              준비 중 <span>{preparing.length}</span>
            </h2>
          )}
          {showPc && !preparing.length && (
            <p className="muted ob-empty">준비 중인 주문이 없어요.</p>
          )}
          {preparing.map(card)}
          {!!done.length && (
            <>
              <h3>최근 전달 완료</h3>
              {done.map((o) => (
                <div className="ob-done" key={o.id}>
                  {seatCall(seatName(o.seatId))} · {o.name}
                </div>
              ))}
            </>
          )}
          {showExchange && (
            <>
              <h3>최근 환전소 교환</h3>
              {!exchanged.length && <div className="ob-done">아직 없어요.</div>}
              {exchanged.map((g) => (
                <div className="ob-done" key={g.key}>
                  {ticketTail(g.items[0])} · {g.items.map(orderItem).join(", ")}
                </div>
              ))}
            </>
          )}
        </section>
      </div>
      {!started && (
        <div className="ob-overlay">
          <div className="panel">
            <h2>주문 알림 시작</h2>
            <p className="muted">
              태블릿 정책상 화면을 한 번 눌러야 소리가 납니다. 새로고침한 뒤에도
              다시 눌러 주세요. 볼륨을 크게 하고, 이 화면을 켜둔 채로 두세요.
            </p>
            <button
              className="primary wide"
              onClick={() => {
                chime(1);
                speak("주문 알림을 시작합니다.");
                setStarted(true);
              }}
            >
              🔔 알림 시작
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
