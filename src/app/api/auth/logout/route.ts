import { connection, NextResponse } from "next/server";
import { destroySession } from "@/lib/auth";

export async function POST() {
  await connection();
  await destroySession();
  return NextResponse.json({ ok: true });
}
