
import InvitationAcceptanceForm from "@/components/company/InvitationAcceptanceForm";

export default async function AcceptInvitationPage({ searchParams }) {
  const params = await searchParams;
  const token = params?.token || "";

  return <InvitationAcceptanceForm token={token} />;
}
