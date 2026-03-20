import { useState } from 'react';
import { X, Mail, User, CheckCircle, Loader2, PlayCircle } from 'lucide-react';
import { Button } from './ui/button';
import { requestDemo } from '../../lib/auth';

interface DemoRequestModalProps {
  onClose: () => void;
}

export default function DemoRequestModal({ onClose }: DemoRequestModalProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await requestDemo(email.trim(), name.trim());
      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal */}
      <div className="relative w-full max-w-md backdrop-blur-xl bg-white dark:bg-[#0f2235] border border-[rgba(12,212,170,0.3)] rounded-2xl shadow-2xl shadow-[rgba(12,212,170,0.15)]">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-[#e2e8f0] transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          {submitted ? (
            /* Success state */
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-[rgba(12,212,170,0.1)] rounded-full mb-5">
                <CheckCircle className="w-9 h-9 text-[#0cd4aa]" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
                Request Received!
              </h2>
              <p className="text-slate-500 dark:text-[#94a3b8] mb-2">
                Thanks for your interest in SMT Monitor.
              </p>
              <p className="text-slate-500 dark:text-[#94a3b8] mb-6">
                A confirmation has been sent to{' '}
                <span className="text-slate-900 dark:text-white font-medium">{email}</span>.
                Our team will be in touch within 1 business day.
              </p>
              <Button
                onClick={onClose}
                className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium"
              >
                Close
              </Button>
            </div>
          ) : (
            /* Form state */
            <>
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-[rgba(12,212,170,0.1)] rounded-xl mb-4">
                  <PlayCircle className="w-6 h-6 text-[#0cd4aa]" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                  Request a Demo
                </h2>
                <p className="text-slate-500 dark:text-[#94a3b8] text-sm">
                  Enter your details and we'll be in touch to schedule a personalised walkthrough.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
                <div>
                  <label htmlFor="demo-name" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Your Name <span className="text-slate-400 dark:text-[#64748b] font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                    <input
                      type="text"
                      id="demo-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                      placeholder="Jane Smith"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="demo-email" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Email Address <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                    <input
                      type="email"
                      id="demo-email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                      placeholder="you@company.com"
                    />
                  </div>
                </div>

                {error && (
                  <p className="text-sm text-red-400 text-center">{error}</p>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium py-6 text-base mt-2 disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    'Request Demo'
                  )}
                </Button>
              </form>

              <p className="text-xs text-slate-400 dark:text-[#64748b] text-center mt-4">
                We'll respond within 1 business day. No spam, ever.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
