import AuthForm from "@/components/auth/AuthForm";
import { Suspense } from "react";

export default function SignupPage() {
  return (

    <main>
      <Suspense fallback={<p> Loading ... Login Page</p>}>
        <AuthForm mode="signup" />;

      </Suspense>

    </main>

  )
}
