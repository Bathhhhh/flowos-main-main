"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const boardId = searchParams.get("boardId") || searchParams.get("id");
  const verified = searchParams.get("verified") === "1";

  const { loginWithEmail, loginAnonymously } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash.includes("type=recovery")) {
      router.replace(`/reset-password${window.location.hash}`);
    }
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await loginWithEmail(email, password);
      // ถ้ามี boardId จากการแชร์ ให้ redirect ไปที่กระดานนั้นทันที
      router.push(boardId ? `/board?id=${encodeURIComponent(boardId)}` : "/board");
    } catch (err: any) {
      const m = err?.message?.toLowerCase() ?? "";
      if (m.includes("invalid login")) setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      else if (m.includes("email not confirmed")) setError("กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ");
      else if (m.includes("rate limit") || m.includes("too many")) {
        setError("พยายามเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่");
      } else setError(err.message || "เกิดข้อผิดพลาดในการเข้าสู่ระบบ");
    } finally {
      setLoading(false);
    }
  }

  async function handleGuest() {
    if (boardId) {
      setError("กระดานที่แชร์ร่วมกันจำเป็นต้องเข้าสู่ระบบหรือสมัครสมาชิกก่อนใช้งาน");
      return;
    }
    try {
      await loginAnonymously();
    } catch {}
    router.push("/board");
  }

  const registerHref = boardId
    ? `/register?boardId=${encodeURIComponent(boardId)}`
    : "/register";
  const forgotHref = boardId
    ? `/forgot-password?boardId=${encodeURIComponent(boardId)}`
    : "/forgot-password";

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0f]">
      <div className="w-full max-w-sm space-y-6">
        {/* Logo */}
        <div className="text-center space-y-1">
          <div className="mx-auto w-12 h-12 rounded-xl bg-cyan-500 flex items-center justify-center text-black font-bold text-xl shadow-lg shadow-cyan-500/20">
            F
          </div>
          <h1 className="text-xl font-bold text-white mt-3">Flow Board</h1>
          <p className="text-xs text-zinc-500">เข้าสู่ระบบเพื่อเริ่มทำงานและโฟกัสงาน</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/10 bg-[#111118] p-6 space-y-4 shadow-xl">
          {/* Shared Board Notice Banner */}
          {boardId && (
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/40 p-3.5 flex items-start gap-2.5 text-xs text-cyan-200 animate-fade-in">
              <span className="text-base shrink-0">🔗</span>
              <div>
                <p className="font-semibold text-white">คุณได้รับคำเชิญให้เข้าร่วมกระดาน</p>
                <p className="text-zinc-400 mt-0.5">กรุณาเข้าสู่ระบบด้วยบัญชีของคุณเพื่อเริ่มทำงานร่วมกัน</p>
              </div>
            </div>
          )}

          {verified && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
              ✅ ยืนยันอีเมลเรียบร้อยแล้ว กรุณาเข้าสู่ระบบเพื่อเข้าใช้งานกระดาน
            </div>
          )}

          {error && (
            <p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">อีเมล</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-400/50 transition placeholder:text-zinc-600"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-zinc-400">รหัสผ่าน</label>
                <Link
                  href={forgotHref}
                  className="text-[11px] text-cyan-400 hover:underline"
                >
                  ลืมรหัสผ่าน?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-400/50 transition placeholder:text-zinc-600"
              />
            </div>
            <button
              disabled={loading}
              className="w-full rounded-xl bg-cyan-500 py-2.5 text-sm font-semibold text-black transition hover:bg-cyan-400 disabled:opacity-40 shadow-lg shadow-cyan-500/20 active:scale-95"
            >
              {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs text-zinc-500">หรือ</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Guest Button (เฉพาะกรณีเข้าใช้งานกระดานส่วนตัว ไม่ใช่กระดานแชร์) */}
          {!boardId ? (
            <button
              onClick={handleGuest}
              className="w-full rounded-xl border border-white/10 py-2.5 text-sm text-zinc-300 hover:bg-white/5 transition active:scale-95 flex items-center justify-center gap-2"
            >
              <span>👤</span>
              <span>เข้าใช้งานแบบ Guest (ไม่ต้องสมัคร)</span>
            </button>
          ) : (
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-2.5 text-center text-[11px] text-zinc-500">
              กระดานที่แชร์จำเป็นต้องมีบัญชีเพื่อยืนยันตัวตนในทีม
            </div>
          )}

          <p className="text-center text-xs text-zinc-500 pt-1">
            ยังไม่มีบัญชี?{" "}
            <Link href={registerHref} className="text-cyan-400 hover:underline font-medium">
              สมัครสมาชิก
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
