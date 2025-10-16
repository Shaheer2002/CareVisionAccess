import Link from "next/link";
import { LayoutGrid, Eye, Users } from "lucide-react";
import { Button } from "../ui/button";

export function ManagementSidebar() {
  return (
    <aside className="w-64 bg-card p-6 flex flex-col shadow-lg">
      <div className="flex items-center gap-3 mb-12">
        <div className="bg-primary/20 text-primary p-3 rounded-xl">
          <Eye className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">
          CareVision
        </h1>
      </div>
      <h2 className="text-lg font-semibold mb-4 text-muted-foreground">Management Panel</h2>
      <nav>
        <ul className="space-y-2">
          <li>
            <Button
              asChild
              variant="ghost"
              className="w-full justify-start gap-2"
            >
              <Link href="/management">
                <LayoutGrid className="w-5 h-5" />
                Dashboard
              </Link>
            </Button>
          </li>
          <li>
            <Button
              asChild
              variant="ghost"
              className="w-full justify-start gap-2"
            >
              <Link href="/management/patient-records">
                <Users className="w-5 h-5" />
                Patient Records
              </Link>
            </Button>
          </li>
        </ul>
      </nav>
      <div className="mt-auto">
        <Button asChild variant="outline" className="w-full">
            <Link href="/">Login</Link>
        </Button>
      </div>
    </aside>
  );
}
