import Link from "next/link";
import { Button } from "@/components/ui/button";

interface AppHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function AppHeader({ title, description, action }: AppHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b px-6 py-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        {action ?? (
          <Button asChild>
            <Link href="/workflows/new">+ 新建工作流</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
