import { PatientList } from "@/components/management/patient-list";
import { Separator } from "@/components/ui/separator";

export default function PatientRecordsPage() {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Patient Records</h1>
      </div>
      <PatientList />
    </div>
  );
}
