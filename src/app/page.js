
import { Suspense } from "react";

import LandingPageComponent from "@/components/landingpage";

export default function LandingPage() {
  return (
    <main>
      <Suspense fallback={<p>Loading ... LandingPage</p>}>
        < LandingPageComponent/>
      </Suspense>
    </main>
  );
}