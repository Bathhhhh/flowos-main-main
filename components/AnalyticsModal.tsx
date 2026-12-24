"use client";

import React from "react";

interface Task {
  id: string;
  title: string;
  description: string;
  status: "todo" | "inprogress" | "done";
  priority: "low" | "medium" | "high";
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
  pomodoroSessions?: number;
}

interface AnalyticsModalProps {
  open: boolean;
  onClose: () => void;
  boardName: string;
  isShared?: boolean;
  tasks: Task[];
}

export default function AnalyticsModal({
  open,
  onClose,
  boardName,
  isShared,
  tasks,
}: AnalyticsModalProps) {
  if (!open) return null;

  // 1. สรุปความคืบหน้ารวม
  const totalTasks = tasks.length;
  const todoTasks = tasks.filter((t) => t.status === "todo");
  const inprogressTasks = tasks.filter((t) => t.status === "inprogress");
  const doneTasks = tasks.filter((t) => t.status === "done");

  const completionRate =
    totalTasks > 0 ? Math.round((doneTasks.length / totalTasks) * 100) : 0;

  // 2. สรุปเวลาการโฟกัส Pomodoro
  const totalPomodoroSessions = tasks.reduce(
    (acc, t) => acc + (t.pomodoroSessions || 0),
    0
  );
  const totalFocusMinutes = totalPomodoroSessions * 25;
  const focusHours = Math.floor(totalFocusMinutes / 60);
  const focusRemainderMinutes = totalFocusMinutes % 60;

  // 3. สรุปตามความสำคัญ (Priority)
  const highPriority = tasks.filter((t) => t.priority === "high");
  const mediumPriority = tasks.filter((t) => t.priority === "medium");
  const lowPriority = tasks.filter((t) => t.priority === "low");
  const pendingHigh = highPriority.filter((t) => t.status !== "done").length;

  // 4. งานที่ใช้รอบ Pomodoro มากที่สุด (Top Focus Tasks)
  const topFocusTasks = [...tasks]
    .filter((t) => (t.pomodoroSessions || 0) > 0)
    .sort((a, b) => (b.pomodoroSessions || 0) - (a.pomodoroSessions || 0))
    .slice(0, 4);

  // คำแนะนำประสิทธิภาพ (Productivity Insights)
  let insightText = "เริ่มต้นจัดการงานได้ดี ย้ายงานไปยัง In Progress เพื่อเริ่มโฟกัสทีละงาน";
  if (completionRate >= 80 && totalTasks > 0) {
    insightText = "🎉 ผลงานยอดเยี่ยมมาก! อัตราความสำเร็จเกิน 80% แล้ว";
  } else if (pendingHigh > 2) {
    insightText = `⚠️ มีงานด่วนที่ยังคั่งค้างอยู่ ${pendingHigh} งาน แนะนำให้เลือกเข้า In Progress แล้วเริ่ม Pomodoro โฟกัสก่อน`;
  } else if (totalPomodoroSessions >= 6) {
    insightText = "🔥 ยอดเยี่ยมมาก! มีการใช้สมาธิโฟกัสอย่างต่อเนื่อง อย่าลืมพักสายตาเป็นระยะด้วยนะ!";
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fade-in overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#111118] p-6 space-y-6 shadow-2xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white text-lg font-bold shadow-lg shadow-cyan-500/20">
              📊
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <span>สรุปสถิติกระดาน (Analytics Dashboard)</span>
              </h3>
              <p className="text-xs text-zinc-400">
                กระดาน: <span className="text-cyan-300 font-medium">&quot;{boardName}&quot;</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition"
          >
            ✕
          </button>
        </div>

        {/* Content Section: Board Analytics Overview */}
        <div className="space-y-5">
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Card 1: Completion Rate */}
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
              <span className="text-[11px] text-zinc-400 block">อัตราความสำเร็จ</span>
              <div className="text-2xl font-bold font-mono text-cyan-400">
                {completionRate}%
              </div>
              <div className="text-[10px] text-zinc-500">
                เสร็จ {doneTasks.length} จาก {totalTasks} งาน
              </div>
            </div>

            {/* Card 2: Total Focus Time */}
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
              <span className="text-[11px] text-zinc-400 block flex items-center gap-1">
                <span>🍅</span>
                <span>เวลาโฟกัสรวม</span>
              </span>
              <div className="text-xl font-bold font-mono text-amber-400">
                {focusHours}ชม. {focusRemainderMinutes}น.
              </div>
              <div className="text-[10px] text-zinc-500 font-mono">
                {totalPomodoroSessions} รอบ Pomodoro
              </div>
            </div>

            {/* Card 3: In Progress Workload */}
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
              <span className="text-[11px] text-zinc-400 block">กำลังดำเนินการ</span>
              <div className="text-2xl font-bold font-mono text-amber-300">
                {inprogressTasks.length} งาน
              </div>
              <div className="text-[10px] text-zinc-500">
                รอดำเนินการ {todoTasks.length} งาน
              </div>
            </div>

            {/* Card 4: High Priority Pending */}
            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
              <span className="text-[11px] text-zinc-400 block">งานด่วนที่ค้าง</span>
              <div
                className={`text-2xl font-bold font-mono ${
                  pendingHigh > 0 ? "text-red-400" : "text-emerald-400"
                }`}
              >
                {pendingHigh} งาน
              </div>
              <div className="text-[10px] text-zinc-500">
                {pendingHigh === 0 ? "ไม่มีงานด่วนคั่งค้าง ✨" : "ควรจัดการก่อน ⚠️"}
              </div>
            </div>
          </div>

          {/* Task Status Progress Bar */}
          <div className="rounded-xl bg-white/[0.02] border border-white/5 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">สถานะงานทั้งหมด (Task Status)</span>
              <span className="text-zinc-400 font-mono text-[11px]">
                ทั้งหมด {totalTasks} งาน
              </span>
            </div>

            {/* Multi-segment Bar */}
            <div className="w-full h-3 rounded-full bg-white/5 overflow-hidden flex">
              <div
                style={{
                  width: totalTasks > 0 ? `${(doneTasks.length / totalTasks) * 100}%` : "0%",
                }}
                className="bg-emerald-400 transition-all duration-500"
                title={`เสร็จสิ้น (Done): ${doneTasks.length} งาน`}
              />
              <div
                style={{
                  width:
                    totalTasks > 0
                      ? `${(inprogressTasks.length / totalTasks) * 100}%`
                      : "0%",
                }}
                className="bg-amber-400 transition-all duration-500"
                title={`กำลังทำ (In Progress): ${inprogressTasks.length} งาน`}
              />
              <div
                style={{
                  width: totalTasks > 0 ? `${(todoTasks.length / totalTasks) * 100}%` : "0%",
                }}
                className="bg-cyan-400 transition-all duration-500"
                title={`รอดำเนินการ (To Do): ${todoTasks.length} งาน`}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span>Done ({doneTasks.length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span>In Progress ({inprogressTasks.length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                <span>To Do ({todoTasks.length})</span>
              </div>
            </div>
          </div>

          {/* Priority Distribution & Top Focus Tasks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Priority Distribution */}
            <div className="rounded-xl bg-white/[0.02] border border-white/5 p-4 space-y-3">
              <span className="text-xs font-semibold text-white block">
                ระดับความสำคัญ (Priority)
              </span>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-red-400 font-medium">ด่วน (High)</span>
                    <span className="text-zinc-400 font-mono">{highPriority.length} งาน</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div
                      style={{
                        width:
                          totalTasks > 0
                            ? `${(highPriority.length / totalTasks) * 100}%`
                            : "0%",
                      }}
                      className="bg-red-400 h-full rounded-full"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-amber-400 font-medium">ปานกลาง (Medium)</span>
                    <span className="text-zinc-400 font-mono">{mediumPriority.length} งาน</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div
                      style={{
                        width:
                          totalTasks > 0
                            ? `${(mediumPriority.length / totalTasks) * 100}%`
                            : "0%",
                      }}
                      className="bg-amber-400 h-full rounded-full"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-cyan-400 font-medium">ทั่วไป (Low)</span>
                    <span className="text-zinc-400 font-mono">{lowPriority.length} งาน</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div
                      style={{
                        width:
                          totalTasks > 0
                            ? `${(lowPriority.length / totalTasks) * 100}%`
                            : "0%",
                      }}
                      className="bg-cyan-400 h-full rounded-full"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Top Focus Tasks */}
            <div className="rounded-xl bg-white/[0.02] border border-white/5 p-4 space-y-3">
              <span className="text-xs font-semibold text-white block flex items-center justify-between">
                <span>🎯 งานที่ใช้เวลาโฟกัสมากที่สุด</span>
                <span className="text-[10px] text-zinc-500 font-normal">รอบ Pomodoro</span>
              </span>

              {topFocusTasks.length === 0 ? (
                <div className="h-28 flex flex-col items-center justify-center text-xs text-zinc-500 text-center">
                  <span>ยังไม่มีงานที่บันทึกรอบ Pomodoro</span>
                  <span className="text-[10px] text-zinc-600 mt-1">
                    เริ่มโฟกัสงานใน In Progress เพื่อบันทึกเวลา
                  </span>
                </div>
              ) : (
                <div className="space-y-2">
                  {topFocusTasks.map((t, idx) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/[0.02] border border-white/5"
                    >
                      <div className="flex items-center gap-2 truncate max-w-[170px]">
                        <span className="text-xs font-bold text-cyan-400 font-mono">
                          #{idx + 1}
                        </span>
                        <span className="text-zinc-200 truncate">{t.title}</span>
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-amber-400 shrink-0 flex items-center gap-1">
                        <span>🍅</span>
                        <span>{t.pomodoroSessions} รอบ</span>
                        <span className="text-zinc-500 text-[10px]">
                          ({(t.pomodoroSessions || 0) * 25}น.)
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Productivity Insight Banner */}
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-cyan-950/30 to-blue-950/20 border border-cyan-500/20 flex items-center gap-3">
            <span className="text-xl shrink-0">💡</span>
            <div className="text-xs">
              <strong className="text-cyan-300 block font-semibold mb-0.5">
                ข้อแนะนำเพิ่มประสิทธิภาพ (Productivity Insight):
              </strong>
              <span className="text-zinc-300 leading-relaxed">{insightText}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-3 border-t border-white/5">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-cyan-500 text-black text-xs font-bold hover:bg-cyan-400 transition shadow-lg shadow-cyan-500/20"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}