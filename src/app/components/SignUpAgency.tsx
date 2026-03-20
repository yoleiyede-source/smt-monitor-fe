import { useState } from 'react';
import { ArrowLeft, Mail, Lock, User, Building, Phone, CheckCircle, Users, ArrowRight, Globe, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import Navigation from './Navigation';
import Footer from './Footer';
import { signupAgency } from '../../lib/auth';
import { User as UserType } from '../../lib/types';
import { isBusinessEmail } from '../../lib/emailValidation';

interface SignUpAgencyProps {
  onNavigate: (page: string) => void;
  onSuccess: (user: UserType) => void;
}

type StageType = 'stage1' | 'email-sent' | 'stage2' | 'success';

export default function SignUpAgency({ onNavigate, onSuccess }: SignUpAgencyProps) {
  const [stage, setStage] = useState<StageType>('stage1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [formData, setFormData] = useState({
    agencyName: '',
    fullName: '',
    email: '',
    phone: '',
    country: '',
    teamSize: '',
    password: '',
    confirmPassword: '',
  });

  const handleStage1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBusinessEmail(formData.email)) {
      setEmailError('Please use a work email address. Free email providers (Gmail, Yahoo, Outlook, etc.) are not accepted.');
      return;
    }
    setEmailError('');
    setStage('email-sent');
  };

  const handleContinueToStage2 = () => {
    setStage('stage2');
  };

  const handleStage2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const user = await signupAgency({
        company_name: formData.agencyName,
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        country: formData.country,
        password: formData.password,
        confirm_password: formData.confirmPassword,
        team_size: formData.teamSize,
      });
      setStage('success');
      setTimeout(() => onSuccess(user), 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Success Screen
  if (stage === 'success') {
    return (
      <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] min-h-screen flex items-center justify-center">
        <div className="fixed inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-100 via-slate-50 to-slate-50 dark:from-[#0f2235] dark:via-[#0a1628] dark:to-[#0a1628]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(12,212,170,0.08),transparent_50%)]" />
        </div>
        
        <div className="relative z-10 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[rgba(12,212,170,0.1)] rounded-full mb-6">
            <CheckCircle className="w-12 h-12 text-[#0cd4aa]" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">Welcome to SMT Monitor!</h1>
          <p className="text-xl text-slate-500 dark:text-[#94a3b8] mb-6">Your agency account has been created successfully.</p>
          <p className="text-slate-400 dark:text-[#64748b]">Redirecting to your agency dashboard...</p>
        </div>
      </div>
    );
  }

  // Email Confirmation Screen
  if (stage === 'email-sent') {
    return (
      <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] overflow-hidden">
        <div className="fixed inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-100 via-slate-50 to-slate-50 dark:from-[#0f2235] dark:via-[#0a1628] dark:to-[#0a1628]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(12,212,170,0.08),transparent_50%)]" />
        </div>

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
                    Click the link in the email to verify your account and complete your registration.
                  </p>
                </div>

                {/* Demo button - in production, this wouldn't exist */}
                <Button
                  onClick={handleContinueToStage2}
                  className="w-full bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium py-3"
                >
                  Continue Setup
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>

                <p className="text-sm text-slate-400 dark:text-[#64748b] mt-6">
                  Didn't receive the email?{' '}
                  <button className="text-[#0cd4aa] hover:underline">
                    Resend verification
                  </button>
                </p>
              </div>
            </div>
          </section>

          <Footer onNavigate={onNavigate} />
        </div>
      </div>
    );
  }

  // Stage 2 Form (Password Setup and Team Size)
  if (stage === 'stage2') {
    return (
      <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] overflow-hidden">
        <div className="fixed inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-100 via-slate-50 to-slate-50 dark:from-[#0f2235] dark:via-[#0a1628] dark:to-[#0a1628]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(12,212,170,0.08),transparent_50%)]" />
        </div>

        <div className="relative z-10">
          <Navigation onNavigate={onNavigate} activePage="" />

          <section className="relative pt-32 pb-20 min-h-screen flex items-center">
            <div className="max-w-md mx-auto px-6 w-full">
              {/* Back Button */}
              <Button 
                variant="ghost" 
                className="mb-6 text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa] hover:bg-[rgba(12,212,170,0.05)]"
                onClick={() => setStage('stage1')}
              >
                <ArrowLeft className="mr-2 w-4 h-4" />
                Back
              </Button>

              {/* Form Card */}
              <div className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-8">
                <div className="text-center mb-8">
                  <Badge className="mb-4 bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                    Agency / Reseller
                  </Badge>
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Complete Your Setup</h1>
                  <p className="text-slate-500 dark:text-[#94a3b8]">Step 2 of 2 • Secure Your Account</p>
                </div>

                <form onSubmit={handleStage2Submit} className="space-y-5">
                  {/* Team Size */}
                  <div>
                    <label htmlFor="teamSize" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                      Team Size
                    </label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                      <select
                        id="teamSize"
                        name="teamSize"
                        value={formData.teamSize}
                        onChange={handleChange}
                        required
                        className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#0cd4aa] transition-colors appearance-none"
                      >
                        <option value="" disabled>Select team size</option>
                        <option value="1-5">1-5 people</option>
                        <option value="6-10">6-10 people</option>
                        <option value="11-25">11-25 people</option>
                        <option value="26-50">26-50 people</option>
                        <option value="51+">51+ people</option>
                      </select>
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                      Password
                    </label>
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
                        placeholder="Min. 8 characters"
                      />
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                      <input
                        type="password"
                        id="confirmPassword"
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

                  {/* Terms */}
                  <div className="flex items-start gap-3 pt-2">
                    <input
                      type="checkbox"
                      id="terms"
                      required
                      className="mt-1 w-4 h-4 rounded border-[rgba(12,212,170,0.3)] bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] text-[#0cd4aa] focus:ring-[#0cd4aa] focus:ring-offset-0"
                    />
                    <label htmlFor="terms" className="text-sm text-slate-500 dark:text-[#94a3b8]">
                      I agree to the{' '}
                      <button type="button" className="text-[#0cd4aa] hover:underline">
                        Terms of Service
                      </button>{' '}
                      and{' '}
                      <button type="button" className="text-[#0cd4aa] hover:underline">
                        Privacy Policy
                      </button>
                    </label>
                  </div>

                  {error && (
                    <p className="text-sm text-red-400 text-center">{error}</p>
                  )}

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium py-6 text-lg mt-6 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Create Agency Account'}
                  </Button>
                </form>
              </div>

              {/* Trust Indicators */}
              <div className="mt-8 text-center">
                <p className="text-sm text-slate-400 dark:text-[#64748b] mb-4">Join hundreds of agencies worldwide</p>
                <div className="flex items-center justify-center gap-6 text-xs text-[#475569]">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#0cd4aa]" />
                    <span>Free trial available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#0cd4aa]" />
                    <span>White-label ready</span>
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

  // Stage 1 Form (Basic Information Only)
  return (
    <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] overflow-hidden">
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-100 via-slate-50 to-slate-50 dark:from-[#0f2235] dark:via-[#0a1628] dark:to-[#0a1628]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(12,212,170,0.08),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        <Navigation onNavigate={onNavigate} activePage="" />

        <section className="relative pt-32 pb-20 min-h-screen flex items-center">
          <div className="max-w-md mx-auto px-6 w-full">
            {/* Back Button */}
            <Button 
              variant="ghost" 
              className="mb-6 text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa] hover:bg-[rgba(12,212,170,0.05)]"
              onClick={() => onNavigate('landing')}
            >
              <ArrowLeft className="mr-2 w-4 h-4" />
              Back to Home
            </Button>

            {/* Form Card */}
            <div className="backdrop-blur-xl bg-white/90 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-6">
              <div className="text-center mb-6">
                <Badge className="mb-3 bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                  Agency / Reseller
                </Badge>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1 whitespace-nowrap">Create Agency Account</h1>
                <p className="text-slate-500 dark:text-[#94a3b8]">Manage all your clients in one place</p>
              </div>

              <form onSubmit={handleStage1Submit} className="space-y-4">
                {/* Agency Name */}
                <div>
                  <label htmlFor="agencyName" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Agency Name
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                    <input
                      type="text"
                      id="agencyName"
                      name="agencyName"
                      value={formData.agencyName}
                      onChange={handleChange}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                      placeholder="Your PR Agency"
                    />
                  </div>
                </div>

                {/* Full Name */}
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Your Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                      placeholder="Jane Smith"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Work Email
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
                      className={`w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none transition-colors ${emailError ? 'border-red-400 focus:border-red-400' : 'border-slate-200 dark:border-[rgba(12,212,170,0.2)] focus:border-[#0cd4aa]'}`}
                      placeholder="jane@agency.com"
                    />
                  </div>
                  {emailError && (
                    <p className="text-xs text-red-400 mt-1">{emailError}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                    <input
                      type="tel"
                      id="phone"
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
                  <label htmlFor="country" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                    Country
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                    <select
                      id="country"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      required
                      className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-[#0cd4aa] transition-colors appearance-none"
                    >
                      <option value="" disabled>Select your country</option>
                      <option value="US">United States</option>
                      <option value="GB">United Kingdom</option>
                      <option value="CA">Canada</option>
                      <option value="AU">Australia</option>
                      <option value="DE">Germany</option>
                      <option value="FR">France</option>
                      <option value="IT">Italy</option>
                      <option value="ES">Spain</option>
                      <option value="NL">Netherlands</option>
                      <option value="BE">Belgium</option>
                      <option value="CH">Switzerland</option>
                      <option value="AT">Austria</option>
                      <option value="SE">Sweden</option>
                      <option value="NO">Norway</option>
                      <option value="DK">Denmark</option>
                      <option value="FI">Finland</option>
                      <option value="IE">Ireland</option>
                      <option value="PT">Portugal</option>
                      <option value="GR">Greece</option>
                      <option value="PL">Poland</option>
                      <option value="CZ">Czech Republic</option>
                      <option value="HU">Hungary</option>
                      <option value="RO">Romania</option>
                      <option value="BG">Bulgaria</option>
                      <option value="HR">Croatia</option>
                      <option value="SI">Slovenia</option>
                      <option value="SK">Slovakia</option>
                      <option value="LT">Lithuania</option>
                      <option value="LV">Latvia</option>
                      <option value="EE">Estonia</option>
                      <option value="JP">Japan</option>
                      <option value="CN">China</option>
                      <option value="IN">India</option>
                      <option value="KR">South Korea</option>
                      <option value="SG">Singapore</option>
                      <option value="HK">Hong Kong</option>
                      <option value="MY">Malaysia</option>
                      <option value="TH">Thailand</option>
                      <option value="ID">Indonesia</option>
                      <option value="PH">Philippines</option>
                      <option value="VN">Vietnam</option>
                      <option value="NZ">New Zealand</option>
                      <option value="BR">Brazil</option>
                      <option value="MX">Mexico</option>
                      <option value="AR">Argentina</option>
                      <option value="CL">Chile</option>
                      <option value="CO">Colombia</option>
                      <option value="PE">Peru</option>
                      <option value="VE">Venezuela</option>
                      <option value="EC">Ecuador</option>
                      <option value="UY">Uruguay</option>
                      <option value="PY">Paraguay</option>
                      <option value="BO">Bolivia</option>
                      <option value="CR">Costa Rica</option>
                      <option value="PA">Panama</option>
                      <option value="GT">Guatemala</option>
                      <option value="DO">Dominican Republic</option>
                      <option value="PR">Puerto Rico</option>
                      <option value="ZA">South Africa</option>
                      <option value="NG">Nigeria</option>
                      <option value="KE">Kenya</option>
                      <option value="EG">Egypt</option>
                      <option value="MA">Morocco</option>
                      <option value="TN">Tunisia</option>
                      <option value="GH">Ghana</option>
                      <option value="ET">Ethiopia</option>
                      <option value="TZ">Tanzania</option>
                      <option value="UG">Uganda</option>
                      <option value="AE">United Arab Emirates</option>
                      <option value="SA">Saudi Arabia</option>
                      <option value="IL">Israel</option>
                      <option value="TR">Turkey</option>
                      <option value="IR">Iran</option>
                      <option value="IQ">Iraq</option>
                      <option value="JO">Jordan</option>
                      <option value="LB">Lebanon</option>
                      <option value="KW">Kuwait</option>
                      <option value="QA">Qatar</option>
                      <option value="BH">Bahrain</option>
                      <option value="OM">Oman</option>
                      <option value="RU">Russia</option>
                      <option value="UA">Ukraine</option>
                      <option value="BY">Belarus</option>
                      <option value="KZ">Kazakhstan</option>
                      <option value="UZ">Uzbekistan</option>
                      <option value="AZ">Azerbaijan</option>
                      <option value="GE">Georgia</option>
                      <option value="AM">Armenia</option>
                      <option value="IS">Iceland</option>
                      <option value="LU">Luxembourg</option>
                      <option value="MT">Malta</option>
                      <option value="CY">Cyprus</option>
                      <option value="MC">Monaco</option>
                      <option value="LI">Liechtenstein</option>
                      <option value="AD">Andorra</option>
                      <option value="SM">San Marino</option>
                      <option value="VA">Vatican City</option>
                      <option value="RS">Serbia</option>
                      <option value="BA">Bosnia and Herzegovina</option>
                      <option value="ME">Montenegro</option>
                      <option value="MK">North Macedonia</option>
                      <option value="AL">Albania</option>
                      <option value="XK">Kosovo</option>
                      <option value="MD">Moldova</option>
                    </select>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium py-6 text-lg"
                >
                  Create Account
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>

                {/* Sign In Link */}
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

            {/* Trust Indicators */}
            <div className="mt-8 text-center">
              <p className="text-sm text-slate-400 dark:text-[#64748b] mb-4">Join hundreds of agencies worldwide</p>
              <div className="flex items-center justify-center gap-6 text-xs text-[#475569]">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#0cd4aa]" />
                  <span>Free trial available</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#0cd4aa]" />
                  <span>White-label ready</span>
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