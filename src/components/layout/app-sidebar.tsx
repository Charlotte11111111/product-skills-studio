"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useDemoStore, useHydrated } from "@/lib/demo/hooks";

const NAV_ITEMS = [
  { href: "/", label: "工作台", icon: "🏠" },
  { href: "/skills", label: "Skill 库", icon: "🧩" },
  { href: "/workflows", label: "工作流", icon: "⚡" },
  { href: "/knowledge", label: "知识库", icon: "📚" },
  { href: "/deliverables", label: "交付物", icon: "📦" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const store = useDemoStore();
  const docCount = store.knowledgeDocs.length;
  const chunkCount = store.knowledgeDocs.reduce(
    (sum, doc) => sum + doc.chunkCount,
    0
  );

  return (
    <aside className="flex w-56 flex-col border-r bg-card">
      <div className="border-b p-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="text-xl">🧩</span>
          <span className="text-sm leading-tight">
            Product
            <br />
            Skills Studio
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
              pathname === item.href
                ? "bg-primary/10 text-primary font-medium"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="border-t p-4 text-xs text-muted-foreground">
        <div className="font-medium text-foreground">本地 Demo 数据</div>
        <div className="mt-1">
          📚 {hydrated ? docCount : "—"} 篇文档 · 🔍 {hydrated ? chunkCount : "—"} chunks
        </div>
        <div className="mt-1">💾 浏览器 localStorage</div>
      </div>
    </aside>
  );
}
