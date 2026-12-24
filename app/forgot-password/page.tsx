"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

function ForgotPasswordContent() {
  const searchParams = useSearchParams();
  const boardId = searchParams.get("boardId") || searchParams.get("id");
  const { sendPasswordReset } = useAuth();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSent(false);
    setLoading(true);
    try {
      await sendPasswordReset(email, boardId || undefined);
      setSent(true);
    } catch (err: any) {
      const m = err?.message?.toLowerCase() ?? "";
      if (m.includes("rate limit") || m.includes("too many")) {
        setError("ส่งอีเมลรีเซ็ตบ่อยเกินโควตาที่กำหนด กรุณารอสักครู่แล้วลองใหม่อีกครั้ง");
      } else if (m.includes("error sending")) {
        setError("ไม่สามารถส่งอีเมลรีเซ็ตรหัสผ่านได้ในขณะนี้ กรุณาตรวจสอบการตั้งค่าอีเมลของระบบ");
      } else {
        setError(err?.message || "ไม่สามารถส่งอีเมลรีเซ็ตรหัสผ่านได้");
      }
    } finally {
      setLoading(false);
    }
  }

  const loginHref = boardId
    ? `/login?boardId=${encodeURIComponent(boardId)}`
    : "/login";

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0f]">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-1">
          <div className="mx-auto w-12 h-12 rounded-xl bg-cyan-500 flex items-center justify-center text-black font-bold text-xl shadow-lg shadow-cyan-500/20">
            F
          </div>
          <h1 className="text-xl font-bold text-white mt-3">ลืมรหัสผ่าน</h1>
          <p className="text-xs text-zinc-400">
            กรอกอีเมลที่ใช้สมัครสมาชิก เพื่อรับลิงก์ตั้งรหัสผ่านใหม่
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111118] p-6 space-y-4 shadow-xl">
          {error && (
            <p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {sent ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-1.5 text-xs text-emerald-200">
                <p className="font-semibold text-emerald-300 text-sm">
                  📧 ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว
                </p>
                <p className="leading-relaxed">
                  หากอีเมล <span className="font-mono text-white">{email}</span> ลงทะเบียนไว้ในระบบ
                  กรุณาเปิดกล่องจดหมาย (รวมถึงโฟลเดอร์ Spam) แล้วคลิกลิงก์เพื่อตั้งรหัสผ่านใหม่
                </p>
              </div>
              <Link
                href={loginHref}
                className="block w-full text-center rounded-xl border border-white/10 py-2.5 text-xs font-medium text-zinc-300 hover:bg-white/5 transition"
              >
                กลับไปหน้าเข้าสู่ระบบ
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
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
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-cyan-500 py-2.5 text-sm font-semibold text-black transition hover:bg-cyan-400 disabled:opacity-40 shadow-lg shadow-cyan-500/20 active:scale-95"
              >
                {loading ? "กำลังส่งลิงก์..." : "ส่งลิงก์รีเซ็ตรหัสผ่าน"}
              </button>
              <p className="text-center text-xs text-zinc-500 pt-1">
                จำรหัสผ่านได้แล้ว?{" "}
                <Link href={loginHref} className="text-cyan-400 hover:underline font-medium">
                  เข้าสู่ระบบ
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ForgotPasswordContent />
    </Suspense>
  );
}
