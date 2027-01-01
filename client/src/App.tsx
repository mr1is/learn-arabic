import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import SignInForm from "./components/SignInForm";
import RegisterForm from "./components/RegisterForm";
import PrivacyPage from "./components/PrivacyPage";
import FloatingFeedback from "./components/FloatingFeedback";
import AdminFeedback from "./components/AdminFeedback";
import { captureGoogleToken } from "./lib/account";
import { useEffect } from "react";


function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/signin"} component={SignInForm} />
      <Route path={"/register"} component={RegisterForm} />
      <Route path={"/privacy"} component={PrivacyPage} />
      <Route path={"/admin"} component={AdminFeedback} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  useEffect(() => { captureGoogleToken(); }, []);
  return (
    <ErrorBoundary>
      <ThemeProvider
        switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
          <FloatingFeedback />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
