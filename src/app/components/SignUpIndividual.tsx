import { useState } from 'react';
import { ArrowLeft, Mail, Lock, User, Phone, CheckCircle, ArrowRight, Globe, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import Navigation from './Navigation';
import Footer from './Footer';
import { signupIndividual } from '../../lib/auth';
import { User as UserType } from '../../lib/types';

interface SignUpIndividualProps {
  onNavigate: (page: string) => void;
  onSuccess: (user: UserType) => void;
}

type StageType = 'stage1' | 'email-sent' | 'stage2' | 'success';

const COUNTRIES = [
  ['US','United States'],['GB','United Kingdom'],['CA','Canada'],['AU','Australia'],
  ['DE','Germany'],['FR','France'],['IT','Italy'],['ES','Spain'],['NL','Netherlands'],
  ['BE','Belgium'],['CH','Switzerland'],['SE','Sweden'],['NO','Norway'],['DK','Denmark'],
  ['FI','Finland'],['IE','Ireland'],['PT','Portugal'],['PL','Poland'],['JP','Japan'],
  ['CN','China'],['IN','India'],['KR','South Korea'],['SG','Singapore'],['MY','Malaysia'],
  ['TH','Thailand'],['ID','Indonesia'],['PH','Philippines'],['VN','Vietnam'],['NZ','New Zealand'],
  ['BR','Brazil'],['MX','Mexico'],['AR','Argentina'],['CL','Chile'],['CO','Colombia'],
  ['ZA','South Africa'],['NG','Nigeria'],['KE','Kenya'],['EG','Egypt'],['GH','Ghana'],
  ['AE','United Arab Emirates'],['SA','Saudi Arabia'],['TR','Turkey'],['RU','Russia'],
  ['UA','Ukraine'],['NG','Nigeria'],
];

export default function SignUpIndividual({ onNavigate, onSuccess }: SignUpIndividualProps) {
  const [stage, setStage] = useState<StageType>('stage1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    country: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleStage1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setStage('email-sent');
  };

  const handleContinueToStage2 = () => setStage('stage2');

  const handleStage2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const user = await signupIndividual({
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        country: formData.country,
        password: formData.password,
        confirm_password: formData.confirmPassword,
      });
      setStage('success');
      setTimeout(() => onSuccess(user), 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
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

  // Success Screen
  if (stage === 'success') {
    return (
      <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] min-h-screen flex items-center justify-center">
        {bg}
        <div className="relative z-10 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[rgba(12,212,170,0.1)] rounded-full mb-6">
            <CheckCircle className="w-12 h-12 text-[#0cd4aa]" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">Welcome to SMT Monitor!</h1>
          <p className="text-xl text-slate-500 dark:text-[#94a3b8] mb-6">Your account has been created successfully.</p>
          <p className="text-slate-400 dark:text-[#64748b]">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  // Email Confirmation Screen
  if (stage === 'email-sent') {
    return (
      <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] overflow-hidden">
        {bg}
        <div className="relative z-10">
          <Navigation onNavigate={onNavigate} activePage="" />
          <section className="relative pt-32 pb-20 min-h-screen flex items-center">
            <div className="max-w-md mx-auto px-6 w-full text-center">
              <div className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-[rgba(12,212,170,0.1)] rounded-full mb-6">
                  <Mail className="w-8 h-8 text-[#0cd4aa]" />
                </div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Check Your Email</h1>
                <p className="text-slate-500 dark:text-[#94a3b8] mb-6">
                  We've sent a verification link to<br />
                  <span className="text-slate-900 dark:text-white font-medium">{formData.email}</span>
                </p>
                <div className="bg-[rgba(12,212,170,0.05)] border border-[rgba(12,212,170,0.2)] rounded-lg p-4 mb-6 text-left">
                  <p className="text-sm text-slate-500 dark:text-[#94a3b8]">
                    Click the link in the email to verify your account and complete registration.
                  </p>
                </div>
                <Button
                  onClick={handleContinueToStage2}
                  className="w-full bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium py-3"
                >
                  Continue Setup
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
                <p className="text-sm text-slate-400 dark:text-[#64748b] mt-6">
                  Didn't receive the email?{' '}
                  <button className="text-[#0cd4aa] hover:underline">Resend verification</button>
                </p>
              </div>
            </div>
          </section>
          <Footer onNavigate={onNavigate} />
        </div>
      </div>
    );
  }

  // Stage 2 — Password
  if (stage === 'stage2') {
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
                onClick={() => setStage('stage1')}
              >
                <ArrowLeft className="mr-2 w-4 h-4" />
                Back
              </Button>

              <div className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-8">
                <div className="text-center mb-8">
                  <Badge className="mb-4 bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                    Individual Plan
                  </Badge>
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Secure Your Account</h1>
                  <p className="text-slate-500 dark:text-[#94a3b8]">Step 2 of 2 • Create Password</p>
                </div>

                <form onSubmit={handleStage2Submit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        minLength={8}
                        className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                        placeholder="Min. 8 characters"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        minLength={8}
                        className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                        placeholder="Confirm your password"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pt-2">
                    <input
                      type="checkbox"
                      id="terms"
                      required
                      className="mt-1 w-4 h-4 rounded border-[rgba(12,212,170,0.3)] bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] text-[#0cd4aa] focus:ring-[#0cd4aa] focus:ring-offset-0"
                    />
                    <label htmlFor="terms" className="text-sm text-slate-500 dark:text-[#94a3b8]">
                      I agree to the{' '}
                      <button type="button" className="text-[#0cd4aa] hover:underline">Terms of Service</button>
                      {' '}and{' '}
                      <button type="button" className="text-[#0cd4aa] hover:underline">Privacy Policy</button>
                    </label>
                  </div>

                  {error && <p className="text-sm text-red-400 text-center">{error}</p>}

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium py-6 text-lg mt-6 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Complete Registration'}
                  </Button>
                </form>
              </div>

              <div className="mt-8 text-center">
                <div className="flex items-center justify-center gap-6 text-xs text-[#475569]">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#0cd4aa]" />
                    <span>Free 14-day trial</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#0cd4aa]" />
                    <span>Cancel anytime</span>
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

  // Stage 1 — Basic info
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
                <Badge className="mb-3 bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                  Individual Plan
                </Badge>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Start Your Free Trial</h1>
                <p className="text-slate-500 dark:text-[#94a3b8]">14 days free • Personal monitoring</p>
              </div>

              <form onSubmit={handleStage1Submit} className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                      placeholder="John Smith"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </div>

                {/* Country */}
                <div>
                  <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">Country</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                    <select
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#0cd4aa] transition-colors appearance-none"
                    >
                      <option value="" disabled>Select your country</option>
                      {COUNTRIES.map(([code, name]) => (
                        <option key={code} value={code}>{name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium py-6 text-lg"
                >
                  Create Account
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>

                <p className="text-center text-sm text-slate-500 dark:text-[#94a3b8] mt-4">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('login')}
                    className="text-[#0cd4aa] hover:underline font-medium"
                  >
                    Sign in
                  </button>
                </p>
              </form>
            </div>

            <div className="mt-8 text-center">
              <div className="flex items-center justify-center gap-6 text-xs text-[#475569]">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#0cd4aa]" />
                  <span>Free 14-day trial</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#0cd4aa]" />
                  <span>Cancel anytime</span>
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
