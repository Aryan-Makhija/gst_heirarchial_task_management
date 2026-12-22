
import { Suspense } from "react";
import EmployeeInvitation from "@/components/company/employee-invitation";

export default function InvitationsPage() {
  return (
    <main>
      <Suspense fallback={<p>Loading invitations…</p>}>
        < EmployeeInvitation/>
      </Suspense>
    </main>
  );
}