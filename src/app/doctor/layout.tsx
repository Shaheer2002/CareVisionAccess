import { Brand } from "@/components/auth/brand";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
        <header className="flex justify-between items-center p-4 sm:p-6 border-b">
            <div className="w-1/3">
                <Brand />
            </div>
            <div className="w-1/3 text-center">
                <h1 className="text-2xl sm:text-3xl font-bold">Doctor Dashboard</h1>
            </div>
            <div className="w-1/3 flex justify-end">
                <Button asChild variant="outline">
                    <Link href="/">Login</Link>
                </Button>
            </div>
        </header>
        <main className="flex-1 p-4 sm:p-8">{children}</main>
    </div>
  );
}
