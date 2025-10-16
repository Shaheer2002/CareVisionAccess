import { ManagementSidebar } from "@/components/management/sidebar";

export default function ManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <ManagementSidebar />
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
