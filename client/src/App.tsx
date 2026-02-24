import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Components
import { Navbar } from "@/components/layout/Navbar";

// Pages
import Home from "@/pages/Home";
import Market from "@/pages/Market";
import Official from "@/pages/Official";
import CreateTicket from "@/pages/CreateTicket";

function Router() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-black selection:bg-accent/30 selection:text-white">
      {/* Global Background gradient for non-hero pages */}
      <div className="fixed inset-0 z-[-2] bg-gradient-to-br from-black via-zinc-900 to-black pointer-events-none" />
      
      <Navbar />
      
      <main>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/market" component={Market} />
          <Route path="/official" component={Official} />
          <Route path="/sell" component={CreateTicket} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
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
