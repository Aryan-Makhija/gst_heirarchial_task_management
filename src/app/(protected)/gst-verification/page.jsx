
import { Suspense } from "react";
import GstVerificationForm from "@/components/gst/gst-verificationform";

export default function GSTVerificationPage() {
    return (
        <main>
            <Suspense fallback={<p>Loading invitations…</p>}>
                < GstVerificationForm />
            </Suspense>
        </main>
    );
}