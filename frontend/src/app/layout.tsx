import type { Metadata } from "next";
import "material-icons/iconfont/material-icons.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Network",
  description: "Интерактивная система управления личными и деловыми связями",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
