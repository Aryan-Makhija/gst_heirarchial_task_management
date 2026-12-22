
import { Suspense } from "react";
import Employees from "@/components/company/employees-page";

export default function EmployeesPage() {
  return (
    <main>
      <Suspense fallback={<p>Loading invitations…</p>}>
        <Employees />
      </Suspense>
    </main>
  );
}