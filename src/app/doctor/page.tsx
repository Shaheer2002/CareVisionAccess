import { AddFollowUpForm } from "@/components/doctor/add-follow-up-form";
import { ViewPatientHistory } from "@/components/doctor/view-patient-history";

export default function DoctorDashboardPage() {
  return (
    <div className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <AddFollowUpForm />
        <ViewPatientHistory />
      </div>
    </div>
  );
}
