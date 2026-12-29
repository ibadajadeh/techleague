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
      <div className="nb-mono text-sm font-bold text-[#09090b] py-10">
        MEMERIKSA AKSES ADMIN...
      </div>
    );
  }

  if (!user || user.accountType !== "admin") {
    return (
      <div className="nb-box-lg bg-white p-6 space-y-4 max-w-lg">
        <div className="flex items-center gap-2 text-[#09090b] font-bold text-base">
          <ShieldCheck className="w-5 h-5" />
          <span>Halaman Khusus Admin</span>
        </div>
        <p className="text-sm font-medium text-[#09090b]/85">
          Silakan masuk menggunakan akun <strong>Admin</strong> (
          <code className="nb-mono bg-[#ffe500] px-1.5 py-0.5 border border-[#09090b]">
            admin@nexus.id
          </code>
          ) untuk mengelola pengguna di database Neon.
        </p>
        <Link
          href="/login"
          className="nb-btn bg-[#2563eb] text-white px-4 py-2 text-sm"
        >
          Ke Halaman Login
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="nb-badge bg-[#ffe500] text-[#09090b] px-2.5 py-0.5 text-[11px]">
          Panel Admin • Neon PostgreSQL
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#09090b] mt-2 tracking-tight">
          Kelola Akun Pengguna
        </h1>
      </div>

      {/* Add User Form */}
      <form
        onSubmit={handleCreateUser}
        className="nb-box-lg bg-white p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#09090b]">
          <UserPlus className="w-4 h-4" />
          <span>Tambah Akun Baru</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            placeholder="Nama lengkap"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="nb-input px-3 py-2 text-sm font-medium"
          />
          <input
            type="email"
            required
            placeholder="email@nexus.id"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="nb-input px-3 py-2 text-sm font-medium"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min 6)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="nb-input px-3 py-2 text-sm font-medium"
          />
          <select
            value={accountType}
            onChange={(e) =>
              setAccountType(e.target.value as "admin" | "user")
            }
            className="nb-input px-3 py-2 text-sm font-bold"
          >
            <option value="user">Tipe: User</option>
            <option value="admin">Tipe: Admin</option>
          </select>
          <select
            value={roleCode}
            onChange={(e) => setRoleCode(e.target.value)}
            className="nb-input px-3 py-2 text-sm font-bold"
          >
            <option value="ceo">CEO / Executive</option>
            <option value="manager">Manager</option>
            <option value="dept_head">Department Head</option>
            <option value="analyst">Business Analyst</option>
            <option value="auditor">Auditor</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="nb-mono text-xs font-bold">
            {errorMsg && (
              <span className="bg-[#ff6b9d] border-2 border-[#09090b] px-2 py-1 text-[#09090b]">
                {errorMsg}
              </span>
            )}
            {notice && (
              <span className="bg-[#00e59b] border-2 border-[#09090b] px-2 py-1 text-[#09090b]">
                {notice}
              </span>
            )}
          </div>
          <button
            type="submit"
            className="nb-btn bg-[#2563eb] text-white px-5 py-2 text-sm"
          >
            Simpan Akun
          </button>
        </div>
      </form>

      {/* Users Table */}
      <div className="nb-box-lg bg-white overflow-hidden">
        <div className="px-5 py-4 bg-[#f4f0e4] border-b-[3px] border-[#09090b] flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-[#09090b]">
            Daftar Akun ({users.length})
          </h2>
          <span className="nb-badge bg-[#00e59b] text-[#09090b] px-2 py-0.5 text-[10px]">
            Data live dari Neon
          </span>
        </div>

        {loading ? (
          <div className="p-5 nb-mono text-sm font-bold text-[#09090b]">
            Memuat pengguna...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#ffe500] text-[#09090b] border-b-[3px] border-[#09090b] nb-mono text-xs uppercase">
                  <th className="py-3 px-5 font-bold">Nama</th>
                  <th className="py-3 px-5 font-bold">Email</th>
                  <th className="py-3 px-5 font-bold">Tipe</th>
                  <th className="py-3 px-5 font-bold">Peran</th>
                  <th className="py-3 px-5 font-bold">Status</th>
                  <th className="py-3 px-5 font-bold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y-[2px] divide-[#09090b]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#fffdf5]">
                    <td className="py-3 px-5 font-bold text-[#09090b]">
                      {u.fullName}
                    </td>
                    <td className="py-3 px-5 nb-mono text-xs font-bold text-[#09090b]/80">
                      {u.email}
                    </td>
                    <td className="py-3 px-5">
                      <span
                        className={`nb-badge px-2 py-0.5 text-[10px] ${
                          u.accountType === "admin"
                            ? "bg-[#09090b] text-[#ffe500]"
                            : "bg-[#c4b5fd] text-[#09090b]"
                        }`}
                      >
                        {u.accountType === "admin" ? "Admin" : "User"}
                      </span>
                    </td>
                    <td className="py-3 px-5 font-semibold text-[#09090b]">
                      {u.roleName}
                    </td>
                    <td className="py-3 px-5">
                      <span
                        className={`nb-badge px-2 py-0.5 text-[10px] ${
                          u.isActive
                            ? "bg-[#00e59b] text-[#09090b]"
                            : "bg-[#f4f0e4] text-[#09090b]/60"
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
                          className="nb-btn bg-white text-[#09090b] px-3 py-1 text-xs"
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
