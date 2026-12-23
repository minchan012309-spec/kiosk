import { z } from "zod";
export const text = z.string().trim().min(1).max(100);
export const integer = z.number().int().min(0).max(1_000_000);
export const reservationSchema = z
  .object({
    seatId: text,
    name: text,
    studentId: z.string().trim().min(1).max(30),
  })
  .strict();
export const productSchema = z
  .object({
    id: text.optional(),
    version: z.number().int().positive().optional(),
    name: text,
    price: integer,
    stock: integer,
    zone: z.enum(["all", "pc", "exchange"]).optional(),
    imageUrl: z.string().max(2000).optional(),
    enabled: z.boolean().optional(),
  })
  .strict();
export const extensionSchema = z
  .object({
    id: text.optional(),
    name: text,
    price: integer,
    seconds: integer.min(60).max(86400),
    enabled: z.boolean().optional(),
  })
  .strict();
export const gameSchema = z
  .object({
    id: text.optional(),
    name: text,
    description: z.string().max(200).default(""),
    imageUrl: z.string().max(2000).optional(),
    executable: z.string().max(1000).default(""),
    args: z.array(z.string().max(1000)).max(20).default([]),
    paths: z.record(z.string().max(1000)).default({}),
    enabled: z.boolean().default(true),
  })
  .strict();
export const settingsSchema = z
  .object({
    title: text,
    subtitle: z.string().max(100).optional(),
    logoUrl: z.string().max(2000).optional(),
    defaultTheme: z.enum(["light", "dark", "system"]).optional(),
    initialSeconds: integer.min(60).max(86400),
    initialMoney: integer,
    reservationSeconds: integer.min(60).max(3600),
  })
  .strict();
export type Product = z.infer<typeof productSchema> & {
  version: number;
  id: string;
  enabled: boolean;
};
export type Extension = z.infer<typeof extensionSchema> & {
  id: string;
  enabled: boolean;
};
export type Game = z.infer<typeof gameSchema> & { id: string };
export type Settings = z.infer<typeof settingsSchema>;
export type Session = {
  id: string;
  seatId: string;
  name: string;
  studentId: string;
  codeHash: string;
  code?: string;
  money: number;
  seconds: number;
  createdAt: number;
  expiresAt: number;
  endAt: number | null;
  status: "reserved" | "active" | "ended";
};
export type Seat = {
  id: string;
  name: string;
  enabled: boolean;
  row?: number;
  col?: number;
};
export type Device = {
  id: string;
  seatId: string;
  tokenHash: string;
  lastSeen: number;
  recoveryHash: string;
};
export type Order = {
  id: string;
  sessionId: string;
  seatId: string;
  productId: string;
  name: string;
  price: number;
  status: "received" | "preparing" | "delivered" | "cancelled";
  createdAt: number;
  ticketId?: string;
  source?: "exchange";
};
export type Command = {
  id: string;
  deviceId: string;
  type: "exit" | "shutdown" | "restart";
  expiresAt: number;
  status: "pending" | "accepted" | "failed" | "expired";
  message?: string;
};
export type ExitRequest = {
  reason?: string;
  id: string;
  deviceId: string;
  seatId: string;
  expiresAt: number;
  status: "pending" | "approved" | "rejected" | "expired";
};
export type Audit = {
  at: number;
  action: string;
  target: string;
  detail: string;
};
export type PublicSeat = Seat & {
  online: boolean;
  session: { status: string } | null;
};
export type PublicState = {
  settings: Settings;
  seats: PublicSeat[];
  products: Product[];
  extensions: Extension[];
  games: { id: string; name: string; description: string; imageUrl?: string }[];
  serverNow: number;
};
export type DeviceState = {
  reservation?: Omit<Session, "codeHash" | "code" | "studentId"> | null;
  device: { id: string; seatId: string; seatName: string };
  session: Omit<Session, "codeHash" | "code"> | null;
  products: Product[];
  extensions: Extension[];
  games: Game[];
  orders: Order[];
  commands: Command[];
  exitRequests: ExitRequest[];
  serverNow: number;
};
export type AdminState = {
  profile?: {
    id: string;
    email: string;
    display_name: string;
    role: string;
    permissions: string[];
    active: boolean;
  };
  accounts?: any[];
  exitPasswords?: any[];
  settings: Settings;
  seats: (PublicSeat & { deviceId?: string })[];
  sessions: Omit<Session, "codeHash" | "code">[];
  products: Product[];
  extensions: Extension[];
  games: Game[];
  orders: Order[];
  exitRequests: ExitRequest[];
  commands: Command[];
  audit: Audit[];
  tickets?: Ticket[];
  serverNow: number;
};
export type Ticket = {
  id: string;
  status: "ready" | "issued";
  coins: number;
  seconds?: number | null;
  name?: string;
  studentId?: string;
  issuedAt?: number;
  createdAt?: number;
  log?: { at: number; delta: number; reason: string }[];
  session?: { seatName: string; endAt: number } | null;
};
