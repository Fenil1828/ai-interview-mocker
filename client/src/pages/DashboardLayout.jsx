import React from "react";
import { Outlet } from "react-router-dom";
import Header from "@/components/Header";

function DashboardLayout() {
  return (
    <div className="min-h-screen bg-gray-50/50">
      <Header />
      <div className="mx-auto max-w-screen-xl px-5 md:px-10 lg:px-12">
        <Outlet />
      </div>
    </div>
  );
}

export default DashboardLayout;
