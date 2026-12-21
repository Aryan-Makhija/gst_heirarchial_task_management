import InvitationAcceptanceForm from "@/components/company/InvitationAcceptanceForm";

export default async function InvitationAcceptancePage({ searchParams }) {
  const params = await searchParams;
  const token = params?.token || "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-5">
      <div className="w-full max-w-lg rounded-xl border bg-white p-6 shadow-sm">
        <InvitationAcceptanceForm token={token} />
      </div>
    </main>
  );
}