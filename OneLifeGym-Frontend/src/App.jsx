import { Suspense } from "react";
import AppProviders from "@/app/providers";
import AppRoutes from "@/app/router";
import "@/styles/App.css";

export const App = () => (
  <AppProviders>
    <Suspense fallback={<div className="grid min-h-dvh place-items-center" role="status">Loading…</div>}>
      <AppRoutes />
    </Suspense>
  </AppProviders>
);
