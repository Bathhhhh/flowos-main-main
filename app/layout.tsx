import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "Flow Board - Kanban & Pomodoro",
  description: "ระบบจัดการงาน Kanban พร้อมระบบจับเวลาโฟกัส Pomodoro และแชร์บอร์ดทำงานร่วมกันแบบเรียลไทม์",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}