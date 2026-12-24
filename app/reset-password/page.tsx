"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { createClient, hasSupabase } from "@/lib/supabase";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, updatePassword } = useAuth();

  const [boardId, setBoardId] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifyRecoveryLink() {
      let storedBoardId: string | null = null;
      try {
        storedBoardId = localStorage.getItem("pending_auth_board_id");
      } catch {}
      const resolvedBoardId =
        searchParams.get("boardId") || searchParams.get("id") || storedBoardId;
      if (active) setBoardId(resolvedBoardId);

      const code = searchParams.get("code");
      const tokenHash = searchParams.get("token_hash");
      const type = searchParams.get("type");
      const queryError = searchParams.get("error_description") || searchParams.get("error");
      const hashParams =
        typeof window !== "undefined" && window.location.hash
          ? new URLSearchParams(window.location.hash.replace(/^#/, ""))
          : null;
      const hashError =
        hashParams?.get("error_description") || hashParams?.get("error") || "";

      if (queryError || hashError) {
        if (active) {
          setError(queryError || hashError || "ลิงก์สำหรับตั้งรหัสผ่านใหม่หมดอายุหรือไม่ถูกต้อง");
          setVerifying(false);
        }
        return;
      }

      if (!hasSupabase) {
        if (active) setVerifying(false);
        return;
      }

      const supabase = createClient();
      try {
        if (code) {
          const { error: exErr } = await supabase.auth.exchangeCodeForSession(code);
          if (exErr) throw exErr;
        } else if (tokenHash && type) {
          const { error: otpErr } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: type as any,
          });
          if (otpErr) throw otpErr;
        }

        const { data } = await supabase.auth.getSession();
        if (active) {
          setHasSession(Boolean(data.session));
        }
      } catch (err: any) {
        if (active) {
          setError(err?.message || "ลิงก์สำหรับตั้งรหัสผ่านใหม่หมดอายุหรือไม่ถูกต้อง");
        }
      } finally {
        if (active) setVerifying(false);
      }
    }

    verifyRecoveryLink();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const nextUrl = boardId ? `/board?id=${encodeURIComponent(boardId)}` : "/board";
  const forgotHref = boardId
    ? `/forgot-password?boardId=${encodeURIComponent(boardId)}`
    : "/forgot-password";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร");
      return;
    }
    if (password !== confirm) {
      setError("รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน");
      return;
    }

    setSubmitting(true);
    try {
      await updatePassword(password);
      try {
        localStorage.removeItem("pending_auth_board_id");
      } catch {}
      setDone(true);
      setTimeout(() => {
        router.replace(nextUrl);
      }, 1500);
    } catch (err: any) {
      setError(err?.message || "ไม่สามารถบันทึกรหัสผ่านใหม่ได้ กรุณาขอลิงก์ใหม่อีกครั้ง");
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || verifying) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0f] gap-3">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-zinc-400 text-xs">กำลังตรวจสอบสิทธิ์รีเซ็ตรหัสผ่าน…</p>
      </div>
    );
  }

  const canReset = Boolean(user || hasSession);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0f]">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-1">
          <div className="mx-auto w-12 h-12 rounded-xl bg-cyan-500 flex items-center justify-center text-black font-bold text-xl shadow-lg shadow-cyan-500/20">
            F
          </div>
          <h1 className="text-xl font-bold text-white mt-3">ตั้งรหัสผ่านใหม่</h1>
          <p className="text-xs text-zinc-400">
            กำหนดรหัสผ่านใหม่สำหรับบัญชี Flow Board ของคุณ
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111118] p-6 space-y-4 shadow-xl">
          {!canReset ? (
            <div className="space-y-4 text-center">
              <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3.5 py-3 leading-relaxed">
                ⚠️ {error || "เซสชันสำหรับตั้งรหัสผ่านใหม่ไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอลิงก์รีเซ็ตรหัสผ่านใหม่อีกครั้ง"}
              </p>
              <Link
                href={forgotHref}
                className="block w-full rounded-xl bg-cyan-500 py-2.5 text-xs font-semibold text-black hover:bg-cyan-400 transition"
              >
                ขอลิงก์รีเซ็ตรหัสผ่านใหม่
              </Link>
              <Link
                href="/login"
                className="block text-xs text-zinc-400 hover:text-white"
              >
                กลับไปหน้าเข้าสู่ระบบ
              </Link>
            </div>
          ) : done ? (
            <div className="space-y-3 text-center">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300 space-y-1">
                <p className="font-semibold text-sm">✅ เปลี่ยนรหัสผ่านสำเร็จ!</p>
                <p className="text-emerald-200/80">กำลังพาคุณเข้าสู่กระดานงาน…</p>
              </div>
              <Link
                href={nextUrl}
                className="inline-block w-full rounded-xl bg-cyan-500 py-2.5 text-xs font-semibold text-black hover:bg-cyan-400 transition"
              >
                เข้าสู่กระดานทันที
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-400/50 transition placeholder:text-zinc-600"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    ยืนยันรหัสผ่านใหม่
                  </label>
                  <input
                    type="password"
                    required
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-400/50 transition placeholder:text-zinc-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-cyan-500 py-2.5 text-sm font-semibold text-black transition hover:bg-cyan-400 disabled:opacity-40 shadow-lg shadow-cyan-500/20 active:scale-95"
                >
                  {submitting ? "กำลังบันทึก..." : "บันทึกรหัสผ่านใหม่"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
