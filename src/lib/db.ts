import { neon } from "@neondatabase/serverless";

/**
 * Helper koneksi Neon PostgreSQL.
 * Saat DATABASE_URL belum diisi di .env.local, fungsi ini aman (tidak melempar error saat build)
 * sehingga aplikasi dapat berjalan dalam mode prototipe / data demonstrasi.
 */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getSqlClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    return null;
  }
  return neon(url);
}

export async function checkDatabaseConnection(): Promise<{
  connected: boolean;
  mode: "neon" | "demo";
  message: string;
}> {
  if (!isDatabaseConfigured()) {
    return {
      connected: false,
      mode: "demo",
      message: "DATABASE_URL belum diatur. Menggunakan data demo lokal.",
    };
  }

  try {
    const sql = getSqlClient();
    if (!sql) {
      return {
        connected: false,
        mode: "demo",
        message: "Client database belum tersedia.",
      };
    }
    await sql`SELECT 1 AS ok`;
    return {
      connected: true,
      mode: "neon",
      message: "Terhubung ke Neon PostgreSQL.",
    };
  } catch (error) {
    return {
      connected: false,
      mode: "demo",
      message:
        process.env.NODE_ENV === "production"
          ? "Gagal terhubung ke Neon PostgreSQL."
          : error instanceof Error
          ? `Gagal terhubung ke Neon: ${error.message}`
          : "Gagal terhubung ke Neon PostgreSQL.",
    };
  }
}
