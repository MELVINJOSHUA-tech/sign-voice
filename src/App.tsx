import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./lib/auth";

const AppLayout = lazy(() => import("./components/Layout").then((module) => ({ default: module.AppLayout })));
const HomePage = lazy(() => import("./pages/Public").then((module) => ({ default: module.HomePage })));
const InfoPage = lazy(() => import("./pages/Public").then((module) => ({ default: module.InfoPage })));
const AuthPage = lazy(() => import("./pages/Auth").then((module) => ({ default: module.AuthPage })));
const OnboardingPage = lazy(() => import("./pages/Auth").then((module) => ({ default: module.OnboardingPage })));
const DashboardPage = lazy(() => import("./pages/Workspace").then((module) => ({ default: module.DashboardPage })));
const TranslatorPage = lazy(() => import("./pages/Workspace").then((module) => ({ default: module.TranslatorPage })));
const DatasetCollectorPage = lazy(() => import("./pages/Workspace").then((module) => ({ default: module.DatasetCollectorPage })));
const LibraryPage = lazy(() => import("./pages/Workspace").then((module) => ({ default: module.LibraryPage })));
const HistoryPage = lazy(() => import("./pages/Workspace").then((module) => ({ default: module.HistoryPage })));
const AnalyticsPage = lazy(() => import("./pages/Workspace").then((module) => ({ default: module.AnalyticsPage })));
const SettingsPage = lazy(() => import("./pages/Workspace").then((module) => ({ default: module.SettingsPage })));

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="screen-loader"><span className="spinner" />Preparing your workspace…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

function OnboardingGuard() {
  const { user } = useAuth();
  if (user && !localStorage.getItem(`signvoice-onboarded-${user.id}`)) return <Navigate to="/app/onboarding" replace />;
  return <DashboardPage />;
}

export default function App() {
  return <Suspense fallback={<div className="screen-loader"><span className="spinner" />Preparing your workspace…</div>}><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />
    <Route path="/reset-password" element={<AuthPage mode="reset" />} />
    <Route path="/how-it-works" element={<InfoPage page="how" />} />
    <Route path="/about" element={<InfoPage page="about" />} />
    <Route path="/privacy" element={<InfoPage page="privacy" />} />
    <Route path="/terms" element={<InfoPage page="terms" />} />
    <Route path="/app" element={<Protected><AppLayout /></Protected>}>
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="onboarding" element={<OnboardingPage />} />
      <Route path="dashboard" element={<OnboardingGuard />} />
      <Route path="translator" element={<TranslatorPage />} />
      <Route path="data-collector" element={<DatasetCollectorPage />} />
      <Route path="library" element={<LibraryPage />} />
      <Route path="history" element={<HistoryPage />} />
      <Route path="analytics" element={<AnalyticsPage />} />
      <Route path="settings" element={<SettingsPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Suspense>;
}
