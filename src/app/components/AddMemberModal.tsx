import { useState } from 'react';
import { X, Mail, User, Loader2, Shield, Eye } from 'lucide-react';
import { Button } from './ui/button';
import { addOrganizationMember } from '../../services/organization.service';

interface AddMemberModalProps {
  orgId: number;
  orgName: string;
  onClose: () => void;
  onAdded: () => void;
}

export default function AddMemberModal({ orgId, orgName, onClose, onAdded }: AddMemberModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'admin' | 'viewer'>('viewer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) { setError('Name is required.'); return; }
    if (!email.trim()) { setError('Email is required.'); return; }

    setLoading(true);
    try {
      await addOrganizationMember(orgId, { name: name.trim(), email: email.trim(), role });
      onAdded();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add member. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      <div className="relative w-full max-w-md backdrop-blur-xl bg-white dark:bg-[#0f2235] border border-[rgba(12,212,170,0.3)] rounded-2xl shadow-2xl shadow-[rgba(12,212,170,0.15)]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-[#e2e8f0] transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Add Member</h2>
            <p className="text-sm text-slate-500 dark:text-[#94a3b8] mt-1">
              Invite someone to <span className="text-slate-900 dark:text-white font-medium">{orgName}</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label htmlFor="member-name" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                Full Name <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                <input
                  type="text"
                  id="member-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                  placeholder="Jane Smith"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="member-email" className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                Email Address <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-[#64748b]" />
                <input
                  type="email"
                  id="member-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-11 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa] transition-colors"
                  placeholder="jane@company.com"
                />
              </div>
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-slate-500 dark:text-[#94a3b8] mb-2">
                Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('viewer')}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                    role === 'viewer'
                      ? 'border-[#0cd4aa] bg-[rgba(12,212,170,0.1)]'
                      : 'border-slate-200 dark:border-[rgba(12,212,170,0.15)] hover:border-[#0cd4aa]/50'
                  }`}
                >
                  <Eye className={`w-4 h-4 flex-shrink-0 ${role === 'viewer' ? 'text-[#0cd4aa]' : 'text-slate-400 dark:text-[#64748b]'}`} />
                  <div>
                    <p className={`text-sm font-medium ${role === 'viewer' ? 'text-[#0cd4aa]' : 'text-slate-700 dark:text-[#e2e8f0]'}`}>Viewer</p>
                    <p className="text-xs text-slate-400 dark:text-[#64748b]">Read-only access</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                    role === 'admin'
                      ? 'border-[#0cd4aa] bg-[rgba(12,212,170,0.1)]'
                      : 'border-slate-200 dark:border-[rgba(12,212,170,0.15)] hover:border-[#0cd4aa]/50'
                  }`}
                >
                  <Shield className={`w-4 h-4 flex-shrink-0 ${role === 'admin' ? 'text-[#0cd4aa]' : 'text-slate-400 dark:text-[#64748b]'}`} />
                  <div>
                    <p className={`text-sm font-medium ${role === 'admin' ? 'text-[#0cd4aa]' : 'text-slate-700 dark:text-[#e2e8f0]'}`}>Admin</p>
                    <p className="text-xs text-slate-400 dark:text-[#64748b]">Full org access</p>
                  </div>
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-400 text-center">{error}</p>
            )}

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                onClick={onClose}
                className="flex-1 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] text-slate-700 dark:text-[#94a3b8] hover:bg-slate-200 dark:hover:bg-[rgba(15,30,50,1)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg font-medium"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Send Invite'}
              </Button>
            </div>

            <p className="text-xs text-slate-400 dark:text-[#64748b] text-center">
              An invitation email will be sent to this address.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
