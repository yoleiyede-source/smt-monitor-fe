import { useState, useEffect } from "react";
import { ThemeProvider } from "../contexts/ThemeContext";
import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import AgencyDashboard from "./components/AgencyDashboard";
import EnterpriseDashboard from "./components/EnterpriseDashboard";
import PricingPage from "./components/PricingPage";
import BlogPage from "./components/BlogPage";
import BlogPostPage from "./components/BlogPostPage";
import ContactPage from "./components/ContactPage";
import SignUpEnterprise from "./components/SignUpEnterprise";
import SignUpAgency from "./components/SignUpAgency";
import SignUpIndividual from "./components/SignUpIndividual";
import Login from "./components/Login";
import ScrollToTop from "./components/ScrollToTop";
import { setCurrentUser } from "../lib/storage";
import { tokenManager } from "../services/api.config";
import { getProfile, logoutUser } from "../lib/auth";
import { User } from "../lib/types";

type ViewType =
  | "landing"
  | "single-user"
  | "enterprise-user"
  | "agency"
  | "pricing"
  | "blog"
  | "blog-post"
  | "contact"
  | "signup-individual"
  | "signup-enterprise"
  | "signup-agency"
  | "login";

const DASHBOARD_VIEWS: ViewType[] = ["single-user", "enterprise-user", "agency"];

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>("landing");
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [currentBlogPostId, setCurrentBlogPostId] = useState<string | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const restore = async () => {
      const token = tokenManager.getAccessToken();
      if (token) {
        try {
          const user = await getProfile();
          setCurrentUserState(user);
          const view = dashboardViewForUser(user);
          setCurrentView(view);
        } catch {
          tokenManager.clearTokens();
          setCurrentUser(null);
        }
      } else {
        // No token — clear any stale demo/local data
        const SMT_KEYS = ['smt_current_user','smt_users','smt_agencies','smt_clients','smt_services','smt_keywords','smt_mentions','smt_alerts'];
        SMT_KEYS.forEach(k => localStorage.removeItem(k));
        setCurrentUser(null);
      }
      setSessionLoading(false);
    };
    restore();
  }, []);

  function dashboardViewForUser(user: User): ViewType {
    if (user.userType === "agency") return "agency";
    if (user.userType === "enterprise") return "enterprise-user";
    return "single-user";
  }

  // Scroll to top on every view change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentView]);

  const handleNavigate = (view: string, postId?: string) => {
    const v = view as ViewType;

    // Protect dashboard routes
    if (DASHBOARD_VIEWS.includes(v) && !currentUser) {
      setCurrentView("login");
      return;
    }

    if (v === "blog-post" && postId) {
      setCurrentBlogPostId(postId);
    }

    setCurrentView(v);
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUserState(user);
    setCurrentView(dashboardViewForUser(user));
  };

  const handleLogout = async () => {
    await logoutUser();
    setCurrentUserState(null);
    setCurrentView("landing");
  };

  const handleBack = () => {
    setCurrentView("landing");
  };

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-[#0a1628] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0cd4aa] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <ThemeProvider>
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a1628]">
      {currentView === "landing" && (
        <LandingPage onNavigate={handleNavigate} />
      )}
      {currentView === "single-user" && currentUser && (
        <Dashboard
          userType="individual"
          onBack={handleBack}
          onLogout={handleLogout}
        />
      )}
      {currentView === "enterprise-user" && currentUser && (
        <EnterpriseDashboard
          onBack={handleBack}
          onLogout={handleLogout}
        />
      )}
      {currentView === "agency" && currentUser && (
        <AgencyDashboard
          onBack={handleBack}
          onLogout={handleLogout}
        />
      )}
      {currentView === "pricing" && (
        <PricingPage onNavigate={handleNavigate} />
      )}
      {currentView === "blog" && (
        <BlogPage onNavigate={handleNavigate} />
      )}
      {currentView === "blog-post" && currentBlogPostId && (
        <BlogPostPage
          postId={currentBlogPostId}
          onNavigate={handleNavigate}
        />
      )}
      {currentView === "contact" && (
        <ContactPage onNavigate={handleNavigate} />
      )}
      {currentView === "signup-individual" && (
        <SignUpIndividual
          onNavigate={handleNavigate}
          onSuccess={handleLoginSuccess}
        />
      )}
      {currentView === "signup-enterprise" && (
        <SignUpEnterprise
          onNavigate={handleNavigate}
          onSuccess={handleLoginSuccess}
        />
      )}
      {currentView === "signup-agency" && (
        <SignUpAgency
          onNavigate={handleNavigate}
          onSuccess={handleLoginSuccess}
        />
      )}
      {currentView === "login" && (
        <Login
          onNavigate={handleNavigate}
          onSuccess={handleLoginSuccess}
        />
      )}
    </div>
      <ScrollToTop />
    </ThemeProvider>
  );
}
