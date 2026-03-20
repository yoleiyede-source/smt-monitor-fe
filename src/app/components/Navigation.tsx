import { BarChart3, ArrowRight, Menu, X } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';
import { getCurrentUser } from '../../lib/storage';
import { tokenManager } from '../../services/api.config';

interface NavigationProps {
  onNavigate: (page: string) => void;
  activePage?: 'landing' | 'pricing' | 'blog' | 'contact' | '';
}

export default function Navigation({ onNavigate, activePage = 'landing' }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthenticated = !!tokenManager.getAccessToken();
  const currentUser = isAuthenticated ? getCurrentUser() : null;

  const dashboardView = currentUser
    ? currentUser.userType === 'agency'
      ? 'agency'
      : currentUser.userType === 'enterprise'
      ? 'enterprise-user'
      : 'single-user'
    : null;

  const scrollToSection = (sectionId: string) => {
    if (activePage !== 'landing') {
      onNavigate('landing');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const handleNavigate = (page: string) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const handleAuthButton = () => {
    handleNavigate(dashboardView ?? 'login');
  };

  const authLabel = currentUser ? 'Dashboard' : 'Sign In';

  return (
    <nav className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,30,50,0.6)] border-b border-slate-200 dark:border-[rgba(12,212,170,0.15)] shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => handleNavigate('landing')}
          >
            <div className="w-8 h-8 bg-[#0cd4aa] rounded flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-[#0a1628]" />
            </div>
            <span className="text-lg font-semibold text-slate-900 dark:text-white">SMT Monitor</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <a
              onClick={() => scrollToSection('features')}
              className="text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa] transition-colors text-sm cursor-pointer"
            >
              Features
            </a>
            <a
              onClick={() => scrollToSection('how-it-works')}
              className="text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa] transition-colors text-sm cursor-pointer"
            >
              How It Works
            </a>
            <a
              onClick={() => handleNavigate('pricing')}
              className={`transition-colors text-sm cursor-pointer ${
                activePage === 'pricing'
                  ? 'text-[#0cd4aa] font-medium'
                  : 'text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa]'
              }`}
            >
              Pricing
            </a>
            <a
              onClick={() => handleNavigate('blog')}
              className={`transition-colors text-sm cursor-pointer ${
                activePage === 'blog'
                  ? 'text-[#0cd4aa] font-medium'
                  : 'text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa]'
              }`}
            >
              Blog
            </a>
            <a
              onClick={() => scrollToSection('agencies')}
              className="text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa] transition-colors text-sm cursor-pointer"
            >
              For Agencies
            </a>

            <Button
              size="sm"
              className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-md font-medium"
              onClick={handleAuthButton}
            >
              {authLabel}
              <ArrowRight className="ml-1 w-4 h-4" />
            </Button>
          </div>

          {/* Mobile: hamburger */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-700 dark:text-[#e2e8f0] hover:text-[#0cd4aa] transition-colors p-2 cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-[rgba(12,212,170,0.15)] bg-white/95 dark:bg-[rgba(15,30,50,0.95)] backdrop-blur-xl">
          <div className="px-4 py-4 space-y-3">
            <a
              onClick={() => scrollToSection('features')}
              className="block text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa] transition-colors text-sm py-2 cursor-pointer"
            >
              Features
            </a>
            <a
              onClick={() => scrollToSection('how-it-works')}
              className="block text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa] transition-colors text-sm py-2 cursor-pointer"
            >
              How It Works
            </a>
            <a
              onClick={() => handleNavigate('pricing')}
              className={`block transition-colors text-sm py-2 cursor-pointer ${
                activePage === 'pricing'
                  ? 'text-[#0cd4aa] font-medium'
                  : 'text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa]'
              }`}
            >
              Pricing
            </a>
            <a
              onClick={() => handleNavigate('blog')}
              className={`block transition-colors text-sm py-2 cursor-pointer ${
                activePage === 'blog'
                  ? 'text-[#0cd4aa] font-medium'
                  : 'text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa]'
              }`}
            >
              Blog
            </a>
            <a
              onClick={() => scrollToSection('agencies')}
              className="block text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa] transition-colors text-sm py-2 cursor-pointer"
            >
              For Agencies
            </a>

            <div className="pt-2">
              <Button
                size="sm"
                className="w-full bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-md font-medium"
                onClick={handleAuthButton}
              >
                {authLabel}
                <ArrowRight className="ml-1 w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
