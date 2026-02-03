import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

import Home from "@/pages/Home";
import ExpertProfile from "@/pages/ExpertProfile";
import Dashboard from "@/pages/Dashboard";
import ExpertDashboard from "@/pages/ExpertDashboard";
import CompanyDashboard from "@/pages/CompanyDashboard";
import DonorDashboard from "@/pages/DonorDashboard";
import JobBoard from "@/pages/JobBoard";
import CVGenerator from "@/pages/CVGenerator";
import CompanyWorks from "@/pages/CompanyWorks";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import { useStore } from "./lib/store";

function Router() {
  const { currentUser } = useStore();

  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/expert/:oxid" component={ExpertProfile} />
        <Route path="/dashboard" component={() => {
          // Route to role-specific dashboard
          if (!currentUser) return <Dashboard />;
          if (currentUser.user_role === "expert") return <ExpertDashboard />;
          if (currentUser.user_role === "company") return <CompanyDashboard />;
          if (currentUser.user_role === "donor") return <DonorDashboard />;
          return <Dashboard />;
        }} />
        <Route path="/job-board" component={JobBoard} />
        <Route path="/companies/:id/works" component={CompanyWorks} />
        <Route path="/cv-generator" component={CVGenerator} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

import React, { useEffect } from 'react';

function App() {
  const syncWithServer = useStore((s) => s.syncWithServer);

  useEffect(() => {
    // load current user & experts from server on app start
    syncWithServer();
  }, [syncWithServer]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
