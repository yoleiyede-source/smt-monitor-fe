import { useState } from 'react';
import { X, Building2, Briefcase, Phone, Globe, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { createOrganization, Organization } from '../../services/organization.service';

interface AddClientModalProps {
  onClose: () => void;
  onCreated: (org: Organization) => void;
}

export default function AddClientModal({ onClose, onCreated }: AddClientModalProps) {
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) { setError('Client name is required.'); return; }

    setLoading(true);
    try {
      const org = await createOrganization({
        name: name.trim(),
        industry: industry.trim(),
        website: website.trim(),
        phone: phone.trim(),
      });
      onCreated(org);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add client. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="backdrop-blur-xl bg-white dark:bg-[rgba(15,15,26,0.95)] border border-slate-300 dark:border-[rgba(0,240,255,0.3)] rounded-2xl shadow-[0_0_50px_rgba(0,240,255,0.2)]">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-[rgba(0,240,255,0.2)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#a855f7] to-[#ec4899] flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl bg-gradient-to-r from-[#a855f7] to-[#ec4899] bg-clip-text text-transparent font-bold">
                  Add New Client
                </h2>
                <p className="text-sm text-slate-500 dark:text-[#9ca3af]">Add a new client organization to your agency</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="hover:bg-[rgba(0,240,255,0.1)] text-slate-500 dark:text-[#9ca3af] hover:text-[#00f0ff]"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Client Name */}
            <div className="space-y-2">
              <label htmlFor="clientName" className="text-slate-800 dark:text-[#e0e7ff] flex items-center gap-2 text-sm font-medium">
                <Building2 className="w-4 h-4 text-[#a855f7]" />
                Client Name <span className="text-red-400">*</span>
              </label>
              <input
                id="clientName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Tech Startup Inc"
                required
                className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-lg text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:outline-none focus:border-[#00f0ff] transition-colors"
              />
            </div>

            {/* Industry */}
            <div className="space-y-2">
              <label htmlFor="industry" className="text-slate-800 dark:text-[#e0e7ff] flex items-center gap-2 text-sm font-medium">
                <Briefcase className="w-4 h-4 text-[#a855f7]" />
                Industry
              </label>
              <input
                id="industry"
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g., Technology, Retail, Healthcare"
                className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-lg text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:outline-none focus:border-[#00f0ff] transition-colors"
              />
            </div>

            {/* Phone & Website Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="phone" className="text-slate-800 dark:text-[#e0e7ff] flex items-center gap-2 text-sm font-medium">
                  <Phone className="w-4 h-4 text-[#a855f7]" />
                  Phone
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-lg text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:outline-none focus:border-[#00f0ff] transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="website" className="text-slate-800 dark:text-[#e0e7ff] flex items-center gap-2 text-sm font-medium">
                  <Globe className="w-4 h-4 text-[#a855f7]" />
                  Website
                </label>
                <input
                  id="website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://company.com"
                  className="w-full px-4 py-3 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-lg text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:outline-none focus:border-[#00f0ff] transition-colors"
                />
              </div>
            </div>

            {/* Info box */}
            <div className="p-4 rounded-lg bg-purple-50 dark:bg-[rgba(168,85,247,0.1)] border border-purple-200 dark:border-[rgba(168,85,247,0.3)]">
              <p className="text-sm text-slate-800 dark:text-[#e0e7ff]">
                <span className="font-semibold text-[#a855f7]">Note:</span> After adding the client, you can add services and invite members to their organization.
              </p>
            </div>

            {error && (
              <p className="text-sm text-red-400 text-center">{error}</p>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1 border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] hover:bg-[rgba(0,240,255,0.1)] hover:border-[#00f0ff]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-white hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Add Client'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
