import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Birthday Pop — ช่วงเวลาพิเศษของเธอ",
  description: "หน้าเว็บวันเกิดแสนน่ารัก พร้อมรูปถ่าย เค้ก เทียน ลูกโป่ง และกล่องของขวัญ",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
