import { useState } from 'react';
import { ArrowLeft, Mail, Lock, CheckCircle, ShieldCheck, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import Navigation from './Navigation';
import Footer from './Footer';
import { loginUser, verify2FA } from '../../lib/auth';
import { User } from '../../lib/types';

interface LoginProps {
  onNavigate: (page: string) => void;
  onSuccess: (user: User) => void;
}

export default function Login({ onNavigate, onSuccess }: LoginProps) {
  const [step, setStep] = useState<'credentials' | '2fa'>('credentials');
  const [pendingUserId, setPendingUserId] = useState('');
  const [formData, setFormData] = useState({ email: '', password: '', rememberMe: false });
  const [twoFaCode, setTwoFaCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await loginUser(formData.email, formData.password);
      if (result.type === '2fa_required') {
        setPendingUserId(result.userId);
        setStep('2fa');
      } else {
        onSuccess(result.user);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handle2FASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await verify2FA(pendingUserId, twoFaCode);
      onSuccess(user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid code');
    } finally {
      setLoading(false);
    }
  };

  const bg = (
    <div className="fixed inset-0 z-0">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-100 via-slate-50 to-slate-50 dark:from-[#0f2235] dark:via-[#0a1628] dark:to-[#0a1628]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(12,212,170,0.08),transparent_50%)]" />
    </div>
  );

  // ── 2FA Step ──────────────────────────────────────────────────────────────
  if (step === '2fa') {
    return (
      <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] overflow-hidden">
        {bg}
        <div className="relative z-10">
          <Navigation onNavigate={onNavigate} activePage="" />
          <section className="relative pt-32 pb-20 min-h-screen flex items-center">
            <div className="max-w-md mx-auto px-6 w-full">
              <Button
                variant="ghost"
                className="mb-6 text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa] hover:bg-[rgba(12,212,170,0.05)]"
                onClick={() => { setStep('credentials'); setError(''); }}
              >
                <ArrowLeft className="mr-2 w-4 h-4" />
                Back
              </Button>

              <div className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-6">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-14 h-14 bg-[rgba(12,212,170,0.1)] rounded-full mb-4">
                    <ShieldCheck className="w-7 h-7 text-[#0cd4aa]" />
                  </div>
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Two-Factor Authentication</h1>
                  <p className="text-slate-500 dark:text-[#94a3b8]">Enter the 6-digit code from your authenticator app</p>
                </div>

                <form onSubmit={handle2FASubmit} className="space-y-4">
                  <div>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={twoFaCode}
                      onChange={e => setTwoFaCode(e.target.value.replace(/\D/g, ''))}
                      required
                      placeholder="000000"
                      className="w-full text-center text-2xl tracking-[0.5em] py-4 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                    />
                  </div>

                  {error && (
                    <p className="text-sm text-red-400 text-center">{error}</p>
                  )}

                  <Button
                    type="submit"
                    disabled={loading || twoFaCode.length !== 6}
                    className="w-full bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium py-6 text-lg disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Verify'}
                  </Button>
                </form>
              </div>
            </div>
          </section>
          <Footer onNavigate={onNavigate} />
        </div>
      </div>
    );
  }

  // ── Credentials Step ──────────────────────────────────────────────────────
  return (
    <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] overflow-hidden">
      {bg}
      <div className="relative z-10">
        <Navigation onNavigate={onNavigate} activePage="" />

        <section className="relative pt-32 pb-20 min-h-screen flex items-center">
          <div className="max-w-md mx-auto px-6 w-full">
            <Button
              variant="ghost"
              className="mb-6 text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa] hover:bg-[rgba(12,212,170,0.05)]"
              onClick={() => onNavigate('landing')}
            >
              <ArrowLeft className="mr-2 w-4 h-4" />
              Back to Home
            </Button>

            <div className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-6">
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Welcome Back</h1>
                <p className="text-slate-500 dark:text-[#94a3b8]">Sign in to your SMT Monitor account</p>
              </div>

              <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                      placeholder="you@company.com"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="password" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8]">
                      Password
                    </label>
                    <button type="button" className="text-sm text-[#0cd4aa] hover:underline">
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength={8}
                      className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                      placeholder="Enter your password"
                    />
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="rememberMe"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-[rgba(12,212,170,0.3)] bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] text-[#0cd4aa] focus:ring-[#0cd4aa] focus:ring-offset-0"
                  />
                  <label htmlFor="rememberMe" className="text-sm text-slate-500 dark:text-[#94a3b8]">
                    Remember me for 30 days
                  </label>
                </div>

                {error && (
                  <p className="text-sm text-red-400 text-center">{error}</p>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium py-6 text-lg disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Sign In'}
                </Button>

                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[rgba(12,212,170,0.2)]"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white/70 dark:bg-[rgba(15,30,50,0.5)] text-slate-400 dark:text-[#64748b]">
                      Don't have an account?
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="border-[rgba(12,212,170,0.3)] text-[#0cd4aa] hover:bg-[rgba(12,212,170,0.05)] rounded-lg text-xs"
                    onClick={() => onNavigate('signup-individual')}
                  >
                    Individual
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="border-[rgba(12,212,170,0.3)] text-[#0cd4aa] hover:bg-[rgba(12,212,170,0.05)] rounded-lg text-xs"
                    onClick={() => onNavigate('signup-enterprise')}
                  >
                    Enterprise
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="border-[rgba(12,212,170,0.3)] text-[#0cd4aa] hover:bg-[rgba(12,212,170,0.05)] rounded-lg text-xs"
                    onClick={() => onNavigate('signup-agency')}
                  >
                    Agency
                  </Button>
                </div>
              </form>
            </div>

            <div className="mt-8 text-center">
              <p className="text-sm text-slate-400 dark:text-[#64748b] mb-4">Trusted by leading brands worldwide</p>
              <div className="flex items-center justify-center gap-6 text-xs text-[#475569]">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#0cd4aa]" />
                  <span>Secure & encrypted</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#0cd4aa]" />
                  <span>24/7 support</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Footer onNavigate={onNavigate} />
      </div>
    </div>
  );
}
