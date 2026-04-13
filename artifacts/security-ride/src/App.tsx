import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Layout } from "@/components/layout";
import Home from "@/pages/home";
import Login from "@/pages/login";

// Admin
import AdminDashboard from "@/pages/admin/dashboard";
import AdminBuses from "@/pages/admin/buses";
import AdminStudents from "@/pages/admin/students";
import AdminBusDetail from "@/pages/admin/bus-detail";

// Parent
import ParentDashboard from "@/pages/parent/dashboard";
import ParentChildDetail from "@/pages/parent/child-detail";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function AdminRoutes() {
  return (
    <Layout>
      <Switch>
        <Route path="/admin/dashboard" component={AdminDashboard} />
        <Route path="/admin/buses" component={AdminBuses} />
        <Route path="/admin/students" component={AdminStudents} />
        <Route path="/admin/bus/:busId" component={AdminBusDetail} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function ParentRoutes() {
  return (
    <Layout>
      <Switch>
        <Route path="/parent/dashboard" component={ParentDashboard} />
        <Route path="/parent/child/:studentId" component={ParentChildDetail} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      
      <Route path="/admin/*" component={AdminRoutes} />
      <Route path="/parent/*" component={ParentRoutes} />

      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
