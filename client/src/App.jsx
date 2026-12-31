import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import ProtectedRoute from "@/components/ProtectedRoute";
import ChatbotWidget from "@/components/ChatbotWidget";
import Home from "@/pages/Home";
import SignInPage from "@/pages/SignInPage";
import SignUpPage from "@/pages/SignUpPage";
import DashboardLayout from "@/pages/DashboardLayout";
import Dashboard from "@/pages/Dashboard";
import Questions from "@/pages/Questions";
import Analytics from "@/pages/Analytics";
import Upgrade from "@/pages/Upgrade";
import HowItWorks from "@/pages/HowItWorks";
import Interview from "@/pages/Interview";
import StartInterview from "@/pages/StartInterview";
import Feedback from "@/pages/Feedback";
import NotFound from "@/pages/NotFound";

function App() {
  return (
    <BrowserRouter>
      <Toaster />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sign-in/*" element={<SignInPage />} />
        <Route path="/sign-up/*" element={<SignUpPage />} />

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
      <ChatbotWidget />
    </BrowserRouter>
  );
}

export default App;
