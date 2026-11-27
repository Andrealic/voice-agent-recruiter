import { lazy, StrictMode, Suspense, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { Layout } from "./components/Layout.tsx";
import { Spinner } from "./components/ui.tsx";
import "./index.css";
import { AuthProvider, useAuth } from "./lib/auth.tsx";
import { CallDetailPage } from "./pages/CallDetail.tsx";
import { CallsPage } from "./pages/Calls.tsx";
import { JobPage } from "./pages/Job.tsx";
import { LoginPage } from "./pages/Login.tsx";
import { MatchesPage } from "./pages/Matches.tsx";
import { OnboardingPage } from "./pages/Onboarding.tsx";
import { ProfilePage } from "./pages/Profile.tsx";

// The voice SDK is large: load the call page only when needed.
const CallPage = lazy(() => import("./pages/Call.tsx").then((m) => ({ default: m.CallPage })));

function RequireAuth({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner />
      </div>
    );
  }
  return session ? children : <Navigate to="/login" replace />;
}

function App() {
  const { session } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={session ? <Navigate to="/matches" replace /> : <LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/matches" element={<MatchesPage />} />
        <Route path="/jobs/:jobId" element={<JobPage />} />
        <Route
          path="/jobs/:jobId/call"
          element={
            <Suspense fallback={<Spinner label="Caricamento…" />}>
              <CallPage />
            </Suspense>
          }
        />
        <Route path="/calls" element={<CallsPage />} />
        <Route path="/calls/:callId" element={<CallDetailPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/matches" replace />} />
    </Routes>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
);
