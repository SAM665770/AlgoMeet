import { Navigate, Route, Routes, useLocation, useSearchParams } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { Toaster } from "react-hot-toast";
import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";
import ProblemsPage from "./pages/ProblemsPage";
import ProblemPage from "./pages/ProblemPage";
import SessionPage from "./pages/SessionPage";
import SessionReportPage from "./pages/SessionReportPage";

// ? signed out on a private page: go to the landing page, remembering where
// ? they wanted to go (e.g. a session link a friend shared)
const RequireAuth = ({ isSignedIn, children }) => {
  const location = useLocation();
  if (isSignedIn) return children;
  const redirect = encodeURIComponent(location.pathname + location.search);
  return <Navigate to={`/?redirect=${redirect}`} replace />;
};

// ? signed in on the landing page: go where they wanted, or to the dashboard
const LandingRoute = ({ isSignedIn }) => {
  const [params] = useSearchParams();
  if (!isSignedIn) return <HomePage />;
  const redirect = params.get("redirect");
  // ! only same-site paths, never an outside URL ("//evil.com")
  const safe = redirect?.startsWith("/") && !redirect.startsWith("//");
  return <Navigate to={safe ? redirect : "/dashboard"} replace />;
};

const App = () => {
  const { isSignedIn, isLoaded } = useUser();

  // wait for Clerk to finish loading before making auth decisions
  if (!isLoaded) return null;

  const privateRoute = (page) => (
    <RequireAuth isSignedIn={isSignedIn}>{page}</RequireAuth>
  );

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingRoute isSignedIn={isSignedIn} />} />
        <Route path="/dashboard" element={privateRoute(<DashboardPage />)} />
        <Route path="/problems" element={privateRoute(<ProblemsPage />)} />
        <Route path="/problem/:id" element={privateRoute(<ProblemPage />)} />
        <Route path="/session/:id" element={privateRoute(<SessionPage />)} />
        <Route path="/session/:id/report" element={privateRoute(<SessionReportPage />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster toastOptions={{ duration: 3000 }} />
    </>
  );
};

export default App;
