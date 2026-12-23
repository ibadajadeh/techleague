import { connection, NextResponse } from "next/server";
import { checkDatabaseConnection } from "@/lib/db";

export async function GET() {
  await connection();
  const status = await checkDatabaseConnection();
  return NextResponse.json(status);
}
