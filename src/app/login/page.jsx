
import AuthForm from "@/components/auth/AuthForm";
import { Suspense } from "react";

export default function LoginPage() {
  return (

    <main>
      <Suspense fallback = {<p> Loading ... Login Page</p>}>
        <AuthForm mode="login" />;

      </Suspense>

    </main>

  )


}