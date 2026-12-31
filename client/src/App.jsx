import React, { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import ProtectedRoute from "@/components/ProtectedRoute";
import Home from "@/pages/Home";

// Lazy-load secondary & dashboard pages for fast initial mobile paint
const SignInPage = lazy(() => import("@/pages/SignInPage"));
const SignUpPage = lazy(() => import("@/pages/SignUpPage"));
const DashboardLayout = lazy(() => import("@/pages/DashboardLayout"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Questions = lazy(() => import("@/pages/Questions"));
const Analytics = lazy(() => import("@/pages/Analytics"));
const Upgrade = lazy(() => import("@/pages/Upgrade"));
const HowItWorks = lazy(() => import("@/pages/HowItWorks"));
const Contact = lazy(() => import("@/pages/Contact"));
const Interview = lazy(() => import("@/pages/Interview"));
const StartInterview = lazy(() => import("@/pages/StartInterview"));
const Feedback = lazy(() => import("@/pages/Feedback"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const ChatbotWidget = lazy(() => import("@/components/ChatbotWidget"));

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Toaster />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />
          <Route path="/contact" element={<Contact />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="questions" element={<Questions />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="upgrade" element={<Upgrade />} />
            <Route path="how" element={<HowItWorks />} />
            <Route path="interview/:interviewId" element={<Interview />} />
            <Route
              path="interview/:interviewId/start"
              element={<StartInterview />}
            />
            <Route
              path="interview/:interviewId/feedback"
              element={<Feedback />}
            />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Suspense fallback={null}>
        <ChatbotWidget />
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
