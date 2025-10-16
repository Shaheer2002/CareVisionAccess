
import { AddPatientForm } from "@/components/management/add-patient-form";
import { UploadReportForm } from "@/components/management/upload-report-form";
import { PatientList } from "@/components/management/patient-list";
import { Separator } from "@/components/ui/separator";

export default function ManagementDashboardPage() {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Management Dashboard</h1>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <AddPatientForm />
        <UploadReportForm />
      </div>
      <Separator className="my-8" />
      <PatientList />
    </div>
  );
}
