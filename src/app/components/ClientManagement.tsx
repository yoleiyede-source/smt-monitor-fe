import { useState } from 'react';
import { Building2, Globe, Phone, Activity, Users, Plus, Search } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Organization } from '../../services/organization.service';

interface ClientManagementProps {
  orgs: Organization[];
  currentUserEmail: string;
  onViewDetails: (org: Organization) => void;
  onAddClient: () => void;
}

export default function ClientManagement({ orgs, currentUserEmail, onViewDetails, onAddClient }: ClientManagementProps) {
  const [search, setSearch] = useState('');

  const filtered = search.trim()
    ? orgs.filter(
        (o) =>
          o.name.toLowerCase().includes(search.toLowerCase()) ||
          o.industry.toLowerCase().includes(search.toLowerCase())
      )
    : orgs;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl text-slate-800 dark:text-[#e0e7ff] mb-1">Client Management</h2>
            <p className="text-sm text-slate-500 dark:text-[#9ca3af]">Manage all your agency clients and their services</p>
          </div>
          <Button
            onClick={onAddClient}
            className="bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-white hover:shadow-[0_0_30px_rgba(168,85,247,0.5)]"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add New Client
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7280] w-4 h-4" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients by name or industry..."
            className="w-full pl-10 pr-4 py-3 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-lg text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:outline-none focus:border-[#00f0ff] transition-colors"
          />
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-500 dark:text-[#9ca3af]">
          {search ? 'No clients match your search.' : 'No clients yet. Add your first client above.'}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {filtered.map((org) => (
            <OrgCard
              key={org.id}
              org={org}
              isOwner={org.owner_email === currentUserEmail}
              onViewDetails={() => onViewDetails(org)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function OrgCard({ org, isOwner, onViewDetails }: { org: Organization; isOwner: boolean; onViewDetails: () => void }) {
  return (
    <div className="backdrop-blur-xl bg-white/80 dark:bg-[rgba(15,15,26,0.6)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-2xl p-6 hover:border-slate-300 dark:hover:border-[rgba(0,240,255,0.4)] hover:shadow-[0_0_30px_rgba(0,240,255,0.1)] transition-all">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#00f0ff] to-[#a855f7] flex items-center justify-center flex-shrink-0">
          <Building2 className="w-7 h-7 text-[#0a0a0f]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2 mb-1">
            <h3 className="font-semibold text-slate-800 dark:text-[#e0e7ff] truncate">{org.name}</h3>
            <Badge className={
              isOwner
                ? 'bg-[rgba(168,85,247,0.2)] text-[#a855f7] border border-[rgba(168,85,247,0.3)] flex-shrink-0'
                : 'bg-slate-100 dark:bg-[rgba(100,100,140,0.2)] text-slate-500 dark:text-[#9ca3af] flex-shrink-0'
            }>
              {isOwner ? 'Owner' : 'Member'}
            </Badge>
          </div>
          {org.industry && <p className="text-sm text-slate-500 dark:text-[#9ca3af]">{org.industry}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-slate-50 dark:bg-[rgba(15,15,26,0.4)] rounded-xl">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#a855f7]" />
          <div>
            <p className="text-xs text-slate-500 dark:text-[#9ca3af]">Services</p>
            <p className="font-semibold text-slate-800 dark:text-[#e0e7ff]">{org.service_count}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#00f0ff]" />
          <div>
            <p className="text-xs text-slate-500 dark:text-[#9ca3af]">Members</p>
            <p className="font-semibold text-slate-800 dark:text-[#e0e7ff]">{org.member_count}</p>
          </div>
        </div>
      </div>

      {(org.website || org.phone) && (
        <div className="space-y-1 mb-4">
          {org.website && (
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-[#9ca3af] truncate">
              <Globe className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{org.website}</span>
            </div>
          )}
          {org.phone && (
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-[#9ca3af]">
              <Phone className="w-4 h-4 flex-shrink-0" />
              <span>{org.phone}</span>
            </div>
          )}
        </div>
      )}

      <Button
        onClick={onViewDetails}
        variant="outline"
        className="w-full border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] hover:bg-[rgba(0,240,255,0.1)] hover:border-[#00f0ff]"
      >
        View Details
      </Button>
    </div>
  );
}
