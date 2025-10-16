import { AddDoctorForm } from "@/components/admin/add-doctor-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function AdminDashboardPage() {
  return (
    <div className="w-full">
        <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <Button asChild variant="outline">
                <Link href="/">Login</Link>
            </Button>
        </div>
        <AddDoctorForm />
    </div>
  );
}