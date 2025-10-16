import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { Brand } from "@/components/auth/brand";
import { Button } from "../ui/button";

export function AdminSidebar() {
  return (
    <aside className="w-64 bg-card p-6 flex flex-col">
      <div className="mb-12">
        <Brand />
      </div>
      <h2 className="text-lg font-semibold mb-4">Admin Panel</h2>
      <nav>
        <ul>
          <li>
            <Button
              asChild
              variant="ghost"
              className="w-full justify-start gap-2 bg-accent/20 text-accent-foreground"
            >
              <Link href="/admin">
                <LayoutGrid className="w-5 h-5" />
                Dashboard
              </Link>
            </Button>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
