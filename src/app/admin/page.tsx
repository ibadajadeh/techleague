"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, UserPlus } from "lucide-react";
import { useNexus } from "@/context/NexusContext";

interface ManagedUser {
  id: string;
  fullName: string;
  email: string;
  accountType: "admin" | "user";
  isActive: boolean;
  roleCode: string;
  roleName: string;
  createdAt: string;
}

export default function AdminUsersPage() {
  const { user, authLoading } = useNexus();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState<"admin" | "user">("user");
  const [roleCode, setRoleCode] = useState("manager");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const data = (await res.json()) as {
        users?: ManagedUser[];
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal memuat daftar akun.");
      } else {
        setUsers(data.users ?? []);
      }
    } catch {
      setErrorMsg("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || user?.accountType !== "admin") return;
    let active = true;
    fetch("/api/admin/users", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          users?: ManagedUser[];
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          setErrorMsg(data.error || "Gagal memuat daftar akun.");
        } else {
          setUsers(data.users ?? []);
        }
      })
      .catch(() => {
        if (active) setErrorMsg("Gagal terhubung ke server.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, user]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setErrorMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create",
        fullName,
        email,
        password,
        accountType,
        roleCode,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setErrorMsg(data.error || "Gagal membuat akun.");
      return;
    }
    setNotice(`Akun ${email} berhasil dibuat di Neon PostgreSQL.`);
    setFullName("");
    setEmail("");
    setPassword("");
    await fetchUsers();
  };

  const handleToggle = async (target: ManagedUser) => {
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle",
        userId: target.id,
        isActive: !target.isActive,
      }),
    });
    if (res.ok) {
      await fetchUsers();
    } else {
      const data = (await res.json()) as { error?: string };
      setErrorMsg(data.error || "Gagal mengubah status akun.");
    }
  };

  if (authLoading) {
    return (
      <div className="text-sm text-zinc-500 py-10">Memeriksa akses admin...</div>
    );
  }

  if (!user || user.accountType !== "admin") {
    return (
      <div className="bg-white border border-zinc-200 rounded-lg p-6 space-y-3 max-w-lg">
        <div className="flex items-center gap-2 text-zinc-900 font-semibold">
          <ShieldCheck className="w-5 h-5 text-zinc-700" />
          <span>Halaman Khusus Admin</span>
        </div>
        <p className="text-sm text-zinc-600">
          Silakan masuk menggunakan akun <strong>Admin</strong> (
          <code className="font-mono">admin@nexus.id</code>) untuk mengelola
          pengguna di database Neon.
        </p>
        <Link
          href="/login"
          className="inline-block px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800"
        >
          Ke Halaman Login
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-zinc-500">
          Panel Admin • Neon PostgreSQL
        </p>
        <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 mt-0.5">
          Kelola Akun Pengguna
        </h1>
      </div>

      {/* Add User Form */}
      <form
        onSubmit={handleCreateUser}
        className="bg-white border border-zinc-200 rounded-lg p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
          <UserPlus className="w-4 h-4 text-zinc-700" />
          <span>Tambah Akun Baru</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            placeholder="Nama lengkap"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm focus:outline-none focus:border-zinc-900"
          />
          <input
            type="email"
            required
            placeholder="email@nexus.id"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm focus:outline-none focus:border-zinc-900"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min 6)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm focus:outline-none focus:border-zinc-900"
          />
          <select
            value={accountType}
            onChange={(e) =>
              setAccountType(e.target.value as "admin" | "user")
            }
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-zinc-900"
          >
            <option value="user">Tipe: User</option>
            <option value="admin">Tipe: Admin</option>
          </select>
          <select
            value={roleCode}
            onChange={(e) => setRoleCode(e.target.value)}
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-zinc-900"
          >
            <option value="ceo">CEO / Executive</option>
            <option value="manager">Manager</option>
            <option value="dept_head">Department Head</option>
            <option value="analyst">Business Analyst</option>
            <option value="auditor">Auditor</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="text-xs">
            {errorMsg && <span className="text-rose-700">{errorMsg}</span>}
            {notice && <span className="text-emerald-700">{notice}</span>}
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800"
          >
            Simpan Akun
          </button>
        </div>
      </form>

      {/* Users Table */}
      <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-900">
            Daftar Akun ({users.length})
          </h2>
          <span className="text-xs text-zinc-500">Data live dari Neon</span>
        </div>

        {loading ? (
          <div className="p-5 text-sm text-zinc-500">Memuat pengguna...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-zinc-50 text-zinc-500 border-b border-zinc-200">
                  <th className="py-3 px-5 font-medium">Nama</th>
                  <th className="py-3 px-5 font-medium">Email</th>
                  <th className="py-3 px-5 font-medium">Tipe</th>
                  <th className="py-3 px-5 font-medium">Peran</th>
                  <th className="py-3 px-5 font-medium">Status</th>
                  <th className="py-3 px-5 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-zinc-50/70">
                    <td className="py-3 px-5 font-medium text-zinc-900">
                      {u.fullName}
                    </td>
                    <td className="py-3 px-5 text-zinc-600 font-mono text-xs">
                      {u.email}
                    </td>
                    <td className="py-3 px-5">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded ${
                          u.accountType === "admin"
                            ? "bg-zinc-900 text-white"
                            : "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        {u.accountType === "admin" ? "Admin" : "User"}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-zinc-700">{u.roleName}</td>
                    <td className="py-3 px-5">
                      <span
                        className={`text-xs font-medium ${
                          u.isActive ? "text-emerald-700" : "text-zinc-400"
                        }`}
                      >
                        {u.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right">
                      {u.id !== user.id && (
                        <button
                          type="button"
                          onClick={() => void handleToggle(u)}
                          className="text-xs font-medium text-zinc-700 border border-zinc-300 px-2.5 py-1 rounded hover:bg-zinc-50"
                        >
                          {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
