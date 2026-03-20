import { useState } from 'react';
import { X, Calendar, User, Mail, Building2, Phone, Clock, MessageSquare } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface ScheduleDemoModalProps {
  onClose: () => void;
  onSubmit: (data: DemoFormData) => void;
}

export interface DemoFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  companySize: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
}

export default function ScheduleDemoModal({ onClose, onSubmit }: ScheduleDemoModalProps) {
  const [formData, setFormData] = useState<DemoFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    companySize: '',
    preferredDate: '',
    preferredTime: '',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const updateField = (field: keyof DemoFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto backdrop-blur-xl bg-[rgba(15,30,50,0.95)] border border-[rgba(12,212,170,0.3)] rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 backdrop-blur-xl bg-[rgba(15,30,50,0.98)] border-b border-[rgba(12,212,170,0.2)] px-6 sm:px-8 py-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gradient-to-br from-[#0cd4aa] to-[#0891b2] flex items-center justify-center">
                  <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-[#0a1628]" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">Schedule a Demo</h2>
              </div>
              <p className="text-sm sm:text-base text-[#94a3b8] ml-0 sm:ml-[60px]">
                See SMT Monitor in action. We'll show you how to monitor your brand effectively.
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="flex-shrink-0 hover:bg-[rgba(12,212,170,0.1)] rounded-lg"
            >
              <X className="w-5 h-5 text-[#94a3b8]" />
            </Button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 sm:px-8 py-6 sm:py-8">
          {/* Personal Information */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-[#0cd4aa]" />
              Personal Information
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-2">
                  First Name <span className="text-[#ef4444]">*</span>
                </label>
                <Input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  className="w-full backdrop-blur-md bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-white placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)]"
                  placeholder="John"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-2">
                  Last Name <span className="text-[#ef4444]">*</span>
                </label>
                <Input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  className="w-full backdrop-blur-md bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-white placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)]"
                  placeholder="Doe"
                  required
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-2">
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email Address <span className="text-[#ef4444]">*</span>
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="w-full backdrop-blur-md bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-white placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)]"
                  placeholder="john.doe@company.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-2">
                  <Phone className="w-4 h-4 inline mr-1" />
                  Phone Number
                </label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="w-full backdrop-blur-md bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-white placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)]"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>
          </div>

          {/* Company Information */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#0cd4aa]" />
              Company Information
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-2">
                  Company Name <span className="text-[#ef4444]">*</span>
                </label>
                <Input
                  type="text"
                  value={formData.company}
                  onChange={(e) => updateField('company', e.target.value)}
                  className="w-full backdrop-blur-md bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-white placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)]"
                  placeholder="Acme Corporation"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-2">
                  Company Size <span className="text-[#ef4444]">*</span>
                </label>
                <select
                  value={formData.companySize}
                  onChange={(e) => updateField('companySize', e.target.value)}
                  className="w-full backdrop-blur-md bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)]"
                  required
                >
                  <option value="" className="bg-[#0f1e32] text-[#94a3b8]">Select company size</option>
                  <option value="1-10" className="bg-[#0f1e32]">1-10 employees</option>
                  <option value="11-50" className="bg-[#0f1e32]">11-50 employees</option>
                  <option value="51-200" className="bg-[#0f1e32]">51-200 employees</option>
                  <option value="201-500" className="bg-[#0f1e32]">201-500 employees</option>
                  <option value="501-1000" className="bg-[#0f1e32]">501-1,000 employees</option>
                  <option value="1000+" className="bg-[#0f1e32]">1,000+ employees</option>
                </select>
              </div>
            </div>
          </div>

          {/* Scheduling Preferences */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#0cd4aa]" />
              Scheduling Preferences
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-2">
                  Preferred Date <span className="text-[#ef4444]">*</span>
                </label>
                <Input
                  type="date"
                  value={formData.preferredDate}
                  onChange={(e) => updateField('preferredDate', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full backdrop-blur-md bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)] [color-scheme:dark]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94a3b8] mb-2">
                  Preferred Time <span className="text-[#ef4444]">*</span>
                </label>
                <select
                  value={formData.preferredTime}
                  onChange={(e) => updateField('preferredTime', e.target.value)}
                  className="w-full backdrop-blur-md bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)]"
                  required
                >
                  <option value="" className="bg-[#0f1e32] text-[#94a3b8]">Select preferred time</option>
                  <option value="9:00 AM - 10:00 AM" className="bg-[#0f1e32]">9:00 AM - 10:00 AM</option>
                  <option value="10:00 AM - 11:00 AM" className="bg-[#0f1e32]">10:00 AM - 11:00 AM</option>
                  <option value="11:00 AM - 12:00 PM" className="bg-[#0f1e32]">11:00 AM - 12:00 PM</option>
                  <option value="12:00 PM - 1:00 PM" className="bg-[#0f1e32]">12:00 PM - 1:00 PM</option>
                  <option value="1:00 PM - 2:00 PM" className="bg-[#0f1e32]">1:00 PM - 2:00 PM</option>
                  <option value="2:00 PM - 3:00 PM" className="bg-[#0f1e32]">2:00 PM - 3:00 PM</option>
                  <option value="3:00 PM - 4:00 PM" className="bg-[#0f1e32]">3:00 PM - 4:00 PM</option>
                  <option value="4:00 PM - 5:00 PM" className="bg-[#0f1e32]">4:00 PM - 5:00 PM</option>
                </select>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#0cd4aa]" />
              Additional Information
            </h3>
            <div>
              <label className="block text-sm font-medium text-[#94a3b8] mb-2">
                What would you like to learn about? (Optional)
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => updateField('message', e.target.value)}
                rows={4}
                className="w-full backdrop-blur-md bg-[rgba(15,30,50,0.6)] border border-[rgba(12,212,170,0.3)] rounded-lg px-4 py-3 text-white placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] focus:ring-2 focus:ring-[rgba(12,212,170,0.2)] resize-none"
                placeholder="Tell us about your monitoring needs, specific features you're interested in, or any questions you have..."
              />
            </div>
          </div>

          {/* Info Box */}
          <div className="mb-8 backdrop-blur-md bg-[rgba(12,212,170,0.05)] border border-[rgba(12,212,170,0.2)] rounded-lg p-4">
            <p className="text-sm text-[#94a3b8] leading-relaxed">
              <span className="text-[#0cd4aa] font-semibold">What to expect:</span> Our team will reach out to confirm your demo time and send you a calendar invite. The demo typically lasts 30-45 minutes and includes a personalized walkthrough of SMT Monitor's features based on your specific needs.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="w-full sm:w-auto backdrop-blur-md bg-[rgba(30,58,95,0.3)] border border-[rgba(12,212,170,0.3)] text-[#e2e8f0] hover:bg-[rgba(30,58,95,0.5)] rounded-md"
              size="lg"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="w-full sm:flex-1 bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-md font-semibold"
              size="lg"
            >
              Schedule Demo
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
