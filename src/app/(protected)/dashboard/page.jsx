
import { Suspense } from "react";

import CompanyDashboard from "@/components/company/company-dashboard";

export default function DashboardPage() {
  return (
    <main>                   
      <Suspense fallback={<p>Loading invitations…</p>}>
        < CompanyDashboard/>
      </Suspense>
    </main>
  );
}