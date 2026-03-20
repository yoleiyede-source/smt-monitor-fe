import { BarChart3 } from 'lucide-react';

interface FooterProps {
  onNavigate?: (page: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-200 dark:border-[rgba(12,212,170,0.1)] py-12 backdrop-blur-md bg-white/50 dark:bg-[rgba(15,30,50,0.3)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-5 gap-8 mb-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-[#0cd4aa] rounded flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-[#0a1628]" />
              </div>
              <span className="text-lg font-semibold text-slate-900 dark:text-white">SMT Monitor</span>
            </div>
            <p className="text-slate-500 dark:text-[#94a3b8] mb-4">
              AI-powered media monitoring with Instant Monitor, Automated Monitor, and Press Coverage tracking.
            </p>
          </div>
          <div>
            <h4 className="text-slate-900 dark:text-white font-medium mb-4">Product</h4>
            <ul className="space-y-2 text-slate-500 dark:text-[#94a3b8]">
              <li 
                className="hover:text-[#0cd4aa] cursor-pointer transition-colors"
                onClick={() => {
                  onNavigate?.('landing');
                  setTimeout(() => {
                    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
              >
                Instant Monitor
              </li>
              <li 
                className="hover:text-[#0cd4aa] cursor-pointer transition-colors"
                onClick={() => {
                  onNavigate?.('landing');
                  setTimeout(() => {
                    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
              >
                Automated Monitor
              </li>
              <li 
                className="hover:text-[#0cd4aa] cursor-pointer transition-colors"
                onClick={() => {
                  onNavigate?.('landing');
                  setTimeout(() => {
                    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
              >
                Press Coverage
              </li>
              <li 
                className="hover:text-[#0cd4aa] cursor-pointer transition-colors"
                onClick={() => onNavigate?.('pricing')}
              >
                Pricing
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-slate-900 dark:text-white font-medium mb-4">Company</h4>
            <ul className="space-y-2 text-slate-500 dark:text-[#94a3b8]">
              <li 
                className="hover:text-[#0cd4aa] cursor-pointer transition-colors"
                onClick={() => onNavigate?.('blog')}
              >
                Blog
              </li>
              <li 
                className="hover:text-[#0cd4aa] cursor-pointer transition-colors"
                onClick={() => {
                  onNavigate?.('landing');
                  setTimeout(() => {
                    document.getElementById('agencies')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
              >
                For Agencies
              </li>
              <li 
                className="hover:text-[#0cd4aa] cursor-pointer transition-colors"
                onClick={() => onNavigate?.('contact')}
              >
                Contact Us
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-slate-900 dark:text-white font-medium mb-4">Resources</h4>
            <ul className="space-y-2 text-slate-500 dark:text-[#94a3b8]">
              <li 
                className="hover:text-[#0cd4aa] cursor-pointer transition-colors"
                onClick={() => {
                  onNavigate?.('landing');
                  setTimeout(() => {
                    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
              >
                How It Works
              </li>
              <li 
                className="hover:text-[#0cd4aa] cursor-pointer transition-colors"
                onClick={() => {
                  onNavigate?.('pricing');
                  setTimeout(() => {
                    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
                  }, 100);
                }}
              >
                FAQ
              </li>
              <li 
                className="hover:text-[#0cd4aa] cursor-pointer transition-colors"
                onClick={() => onNavigate?.('blog')}
              >
                Case Studies
              </li>
              <li 
                className="hover:text-[#0cd4aa] cursor-pointer transition-colors"
                onClick={() => onNavigate?.('single-user')}
              >
                Dashboard Demo
              </li>
              <li 
                className="hover:text-[#0cd4aa] cursor-pointer transition-colors"
                onClick={() => onNavigate?.('agency')}
              >
                Agency Demo
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-200 dark:border-[rgba(12,212,170,0.1)] pt-8 flex flex-col md:flex-row justify-between items-center text-slate-500 dark:text-[#94a3b8] text-sm">
          <div className="flex flex-col items-center md:items-start gap-2">
            <p>© 2026 SMT Monitor. All rights reserved.</p>
            <p className="text-xs text-slate-400 dark:text-[#64748b]">
              A <span className="text-[#0cd4aa] font-medium">Squirrel Media Technologies</span> company
            </p>
          </div>
          <div className="flex gap-6 mt-4 md:mt-0">
            <span className="hover:text-[#0cd4aa] cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-[#0cd4aa] cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-[#0cd4aa] cursor-pointer transition-colors">Cookie Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}