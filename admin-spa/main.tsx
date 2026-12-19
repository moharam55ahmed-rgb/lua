import React from "react";
import { createRoot } from "react-dom/client";
import "@/app/globals.css";
import { SiteDataProvider } from "@/components/SiteDataProvider";
import { AdminDashboardApp } from "@/components/admin/AdminDashboardApp";

const rootElement = document.getElementById("lua-admin-root");

if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <SiteDataProvider>
        <AdminDashboardApp />
      </SiteDataProvider>
    </React.StrictMode>
  );
}
