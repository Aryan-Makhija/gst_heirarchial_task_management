
import InvitationAcceptanceForm from "@/components/company/InvitationAcceptanceForm";
import { Suspense } from "react";

export default async function AcceptInvitationPage({ searchParams }) {
  const params = await searchParams;
  const token = params?.token || "";

  return (

    <main>
      <Suspense fallback={<p> Loading ... Accept Invitations</p>}>
        <InvitationAcceptanceForm token={token} />;
      </Suspense>
    </main>

  )

}
