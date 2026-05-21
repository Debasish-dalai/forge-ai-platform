import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/app-layout";
import NotFound from "@/pages/not-found";

import DashboardPage from "@/pages/dashboard";
import OnboardPage from "@/pages/onboard";
import RunwayPage from "@/pages/runway";
import TransactionsPage from "@/pages/transactions";
import CompliancePage from "@/pages/compliance";
import AskPage from "@/pages/ask";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Switch>
            <Route path="/onboard" component={OnboardPage} />
            <Route path="/" component={() => <Redirect to="/dashboard" />} />
            <Route path="/:rest*">
              {() => (
                <AppLayout>
                  <Switch>
                    <Route path="/dashboard" component={DashboardPage} />
                    <Route path="/runway" component={RunwayPage} />
                    <Route path="/transactions" component={TransactionsPage} />
                    <Route path="/compliance" component={CompliancePage} />
                    <Route path="/ask" component={AskPage} />
                    <Route component={NotFound} />
                  </Switch>
                </AppLayout>
              )}
            </Route>
          </Switch>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
