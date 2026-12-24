"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient, hasSupabase } from "@/lib/supabase";

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;

    async function handleCallback() {
      let pendingBoardId: string | null = null;
      try {
        pendingBoardId = localStorage.getItem("pending_auth_board_id");
      } catch {}
      const boardId = searchParams.get("boardId") || searchParams.get("id") || pendingBoardId;
      const nextParam = searchParams.get("next");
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
      const hashType = hashParams?.get("type");

      if (queryError || hashError) {
        if (active) {
          setErrorMsg(queryError || hashError || "ลิงก์ยืนยันตัวตนไม่ถูกต้องหรือหมดอายุแล้ว");
        }
        return;
      }

      const safeNext =
        nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
          ? nextParam
          : null;
      const isRecovery =
        type === "recovery" ||
        hashType === "recovery" ||
        Boolean(safeNext && safeNext.startsWith("/reset-password"));

      const targetBoardUrl = boardId
        ? `/board?id=${encodeURIComponent(boardId)}`
        : "/board";
      const loginUrl = boardId
        ? `/login?verified=1&boardId=${encodeURIComponent(boardId)}`
        : "/login?verified=1";
      const recoveryUrl =
        safeNext ||
        (boardId
          ? `/reset-password?boardId=${encodeURIComponent(boardId)}`
          : "/reset-password");

      if (!hasSupabase) {
        router.replace(isRecovery ? recoveryUrl : targetBoardUrl);
        return;
      }

      const supabase = createClient();

      try {
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (tokenHash && type) {
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: type as any,
          });
          if (error) throw error;
        }

        const { data } = await supabase.auth.getSession();
        if (!active) return;

        try {
          localStorage.removeItem("pending_auth_board_id");
        } catch {}

        if (isRecovery) {
          router.replace(recoveryUrl);
        } else if (data.session) {
          router.replace(safeNext || targetBoardUrl);
        } else {
          router.replace(loginUrl);
        }
      } catch (err: any) {
        if (active) {
          setErrorMsg(err?.message || "ไม่สามารถยืนยันตัวตนได้ กรุณาลองใหม่อีกครั้ง");
        }
      }
    }

    handleCallback();
    return () => {
      active = false;
    };
  }, [router, searchParams]);

  if (errorMsg) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a0f]">
        <div className="w-full max-w-sm rounded-2xl border border-red-500/20 bg-[#111118] p-6 text-center space-y-4 shadow-xl">
          <div className="text-3xl">⚠️</div>
          <h1 className="text-base font-bold text-white">ลิงก์ไม่ถูกต้องหรือหมดอายุ</h1>
          <p className="text-xs text-red-300 leading-relaxed">{errorMsg}</p>
          <Link
            href="/login"
            className="inline-block w-full rounded-xl bg-cyan-500 py-2.5 text-xs font-semibold text-black hover:bg-cyan-400 transition"
          >
            กลับไปหน้าเข้าสู่ระบบ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0f] gap-3">
      <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      <p className="text-zinc-400 text-xs">กำลังตรวจสอบลิงก์และนำทาง…</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
