import type { Metadata } from "next";
import { EmbedShell } from "@/components/layout/embed-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Product Skills Studio",
  description:
    "将产品方法论转化为可复用的 AI Skill，通过结构化工作流产出专业交付物",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen antialiased">
        <EmbedShell>{children}</EmbedShell>
      </body>
    </html>
  );
}
