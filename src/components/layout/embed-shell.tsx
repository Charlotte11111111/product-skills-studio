"use client";

import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";

/**
 * When running inside Deep Knowledge iframe, hide the studio's own sidebar
 * so the host left nav is the only navigation chrome.
 */
export function EmbedShell({ children }: { children: React.ReactNode }) {
  const [embedded, setEmbedded] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const forced = params.get("embed") === "1";
      setEmbedded(forced || window.self !== window.top);
    } catch {
      // Cross-origin parent access can throw; treat as embedded.
      setEmbedded(true);
    }
  }, []);

  return (
    <div className="flex min-h-screen">
      {!embedded && <AppSidebar />}
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
