"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const boardId = searchParams.get("boardId") || searchParams.get("id");

  const { registerWithEmail, loginAnonymously } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    if (password !== confirm) {
      setError("รหัสผ่านไม่ตรงกัน");
      return;
    }
    if (password.length < 6) {
      setError("รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร");
      return;
    }

    setLoading(true);
    try {
      const { needsEmailConfirmation } = await registerWithEmail(
        email,
        password,
        name,
        boardId || undefined
      );
      if (needsEmailConfirmation) {
        setSuccessMsg(
          `ส่งลิงก์ยืนยันตัวตนไปที่ ${email} แล้ว กรุณาเปิดอีเมลและกดยืนยันเพื่อเข้าใช้งานระบบ`
        );
      } else {
        // ถ้ามี boardId จากการแชร์ ให้ redirect ไปที่กระดานนั้นทันที
        router.push(boardId ? `/board?id=${encodeURIComponent(boardId)}` : "/board");
      }
    } catch (err: any) {
      const m = err?.message?.toLowerCase() ?? "";
      if (
        m.includes("already registered") ||
        m.includes("already exists") ||
        m.includes("duplicate")
      ) {
        setError("อีเมลนี้มีผู้ใช้งานแล้ว กรุณาเข้าสู่ระบบแทน");
      } else if (m.includes("rate limit") || m.includes("too many")) {
        setError("ส่งอีเมลยืนยันบ่อยเกินโควตาที่กำหนด กรุณารอสักครู่แล้วลองใหม่อีกครั้ง");
      } else if (m.includes("error sending confirmation")) {
        setError("ไม่สามารถส่งอีเมลยืนยันได้ในขณะนี้ กรุณาตรวจสอบการตั้งค่าอีเมลของระบบ");
      } else if (m.includes("invalid") && m.includes("email")) {
        setError("รูปแบบอีเมลไม่ถูกต้อง");
      } else {
        setError(err.message || "เกิดข้อผิดพลาดในการสมัครสมาชิก");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGuest() {
    if (boardId) {
      setError("กระดานที่แชร์ร่วมกันจำเป็นต้องสมัครสมาชิกหรือเข้าสู่ระบบก่อนใช้งาน");
      return;
    }
    setGuestLoading(true);
    setError("");
    try {
      await loginAnonymously();
      router.push("/board");
    } catch (err: any) {
      console.warn("Guest sign-in fallback:", err);
      router.push("/board");
    } finally {
      setGuestLoading(false);
    }
  }

  const loginHref = boardId
    ? `/login?boardId=${encodeURIComponent(boardId)}`
    : "/login";

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0f]">
      <div className="w-full max-w-md space-y-6 my-8">
        {/* Logo & Welcome */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-purple-500/20">
            F
          </div>
          <h1 className="text-2xl font-bold text-white">ยินดีต้อนรับสู่ Flow Board</h1>
          <p className="text-xs text-zinc-400">
            {boardId
              ? "สร้างบัญชีผู้ใช้เพื่อเข้าร่วมกระดานงานและเริ่มทำงานร่วมกับทีม"
              : "เลือกรูปแบบการใช้งานที่สะดวก: สมัครสมาชิก หรือ ใช้งานแบบ Guest"}
          </p>
        </div>

        {/* Main Card */}
        <div className="rounded-2xl border border-white/10 bg-[#111118] p-6 space-y-5 shadow-2xl">
          {/* Shared Board Notice Banner */}
          {boardId && (
            <div className="rounded-xl border border-purple-500/30 bg-purple-950/40 p-3.5 flex items-start gap-2.5 text-xs text-purple-200 animate-fade-in">
              <span className="text-base shrink-0">🔗</span>
              <div>
                <p className="font-semibold text-white">คุณได้รับคำเชิญให้เข้าร่วมกระดาน</p>
                <p className="text-zinc-400 mt-0.5">กรุณาสมัครสมาชิกเพื่อระบุชื่อผู้สร้างงานและซิงค์ข้อมูลกับทีม</p>
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          {successMsg && (
            <div className="text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3.5 py-3 space-y-1">
              <p className="font-semibold">📧 ตรวจสอบอีเมลของคุณ</p>
              <p className="text-xs text-emerald-200/90 leading-relaxed">{successMsg}</p>
            </div>
          )}

          {/* ===== FORM: สมัครสมาชิก ===== */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-1 border-b border-white/5">
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              <h2 className="text-sm font-bold text-white">
                {boardId ? "ข้อมูลสำหรับสมัครสมาชิก" : "ตัวเลือกที่ 1: สมัครสมาชิก (เปิดใช้งานเต็มระบบ)"}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  ชื่อที่จะแสดงในทีม / ชื่อเล่น
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น พี่บอส, Dew, Max"
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-white outline-none focus:border-purple-400/50 transition placeholder:text-zinc-600"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  อีเมล <span className="text-purple-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-white outline-none focus:border-purple-400/50 transition placeholder:text-zinc-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    รหัสผ่าน (6+ ตัวอักษร) *
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400/50 transition placeholder:text-zinc-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    ยืนยันรหัสผ่าน *
                  </label>
                  <input
                    type="password"
                    required
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-purple-400/50 transition placeholder:text-zinc-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || guestLoading}
                className="w-full rounded-xl bg-purple-500 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-400 disabled:opacity-40 shadow-lg shadow-purple-500/20 active:scale-95"
              >
                {loading ? "กำลังสร้างบัญชี..." : "สร้างบัญชีและเข้าร่วมกระดาน"}
              </button>
            </form>
          </div>

          {/* ===== OPTION 2: เข้าใช้งานแบบ GUEST (เฉพาะกรณีไม่ใช่กระดานแชร์) ===== */}
          {!boardId && (
            <>
              <div className="flex items-center gap-3 pt-1">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-xs text-zinc-500 font-medium">หรือ</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 pb-1">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <h2 className="text-sm font-bold text-white">
                    ตัวเลือกที่ 2: ทดลองใช้งานแบบ Guest
                  </h2>
                </div>

                <div className="rounded-xl border border-cyan-500/20 bg-cyan-950/10 p-3.5 space-y-2.5">
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    ใช้งานกระดานส่วนตัวได้ทันทีโดยไม่ต้องใช้อีเมล ข้อมูลจะถูกบันทึกไว้ในเบราว์เซอร์เครื่องนี้
                  </p>

                  <button
                    type="button"
                    onClick={handleGuest}
                    disabled={loading || guestLoading}
                    className="w-full rounded-xl border border-cyan-400/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 py-2.5 text-xs font-semibold transition flex items-center justify-center gap-2 shadow-sm active:scale-95"
                  >
                    <span>{guestLoading ? "⏳" : "👤"}</span>
                    <span>
                      {guestLoading ? "กำลังเข้าใช้งาน..." : "เข้าใช้งานทันทีแบบ Guest"}
                    </span>
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Footer: Link to Login */}
          <div className="pt-3 border-t border-white/5 text-center">
            <p className="text-xs text-zinc-500">
              มีบัญชีผู้ใช้อยู่แล้ว?{" "}
              <Link href={loginHref} className="text-purple-400 hover:underline font-medium">
                เข้าสู่ระบบ
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
