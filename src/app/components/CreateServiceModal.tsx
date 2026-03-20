import { useState } from 'react';
import { X, Plus, Calendar, DollarSign, Tag, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';

interface CreateServiceModalProps {
  onClose: () => void;
  onSubmit: (data: ServiceFormData) => void;
  clients?: Array<{ id: string; name: string }>;
  isAgency?: boolean;
}

interface ServiceFormData {
  name: string;
  description?: string;
  clientId?: string;
  keywords: string[];
  budget: number;
  budgetType?: 'total' | 'daily';
  dailyBudget?: number;
  startDate: string;
  endDate: string;
  duration: number;
}

export default function CreateServiceModal({ onClose, onSubmit, clients, isAgency }: CreateServiceModalProps) {
  const [formData, setFormData] = useState<ServiceFormData>({
    name: '',
    description: '',
    clientId: '',
    keywords: [],
    budget: 0,
    budgetType: 'total',
    dailyBudget: 0,
    startDate: '',
    endDate: '',
    duration: 30
  });

  const [currentKeyword, setCurrentKeyword] = useState('');
  const [budgetType, setBudgetType] = useState<'total' | 'daily'>('total');

  const handleAddKeyword = () => {
    if (currentKeyword.trim() && !formData.keywords.includes(currentKeyword.trim())) {
      setFormData({
        ...formData,
        keywords: [...formData.keywords, currentKeyword.trim()]
      });
      setCurrentKeyword('');
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    setFormData({
      ...formData,
      keywords: formData.keywords.filter(k => k !== keyword)
    });
  };

  const calculateEndDate = (startDate: string, days: number) => {
    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(start.getDate() + days);
    return end.toISOString().split('T')[0];
  };

  const handleDurationChange = (days: number) => {
    setFormData({
      ...formData,
      duration: days,
      endDate: formData.startDate ? calculateEndDate(formData.startDate, days) : ''
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const finalBudget = budgetType === 'daily'
      ? (formData.dailyBudget || 0) * formData.duration
      : formData.budget;

    onSubmit({
      ...formData,
      budget: finalBudget,
      budgetType
    });
  };

  return (
    <div className="fixed inset-0 bg-[rgba(10,10,15,0.9)] backdrop-blur-md flex items-center justify-center z-50 p-4">
      {/* Background effect */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,240,255,0.1),transparent_70%)]" />
      </div>

      <Card className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto backdrop-blur-xl bg-white dark:bg-[rgba(15,15,26,0.95)] border border-slate-300 dark:border-[rgba(0,240,255,0.3)] shadow-[0_0_50px_rgba(0,240,255,0.3)]">
        <div className="sticky top-0 backdrop-blur-xl bg-white dark:bg-[rgba(15,15,26,0.95)] border-b border-slate-200 dark:border-[rgba(0,240,255,0.2)] p-6 flex justify-between items-center z-10">
          <div>
            <h2 className="text-2xl text-slate-800 dark:text-[#e0e7ff] flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-[#00f0ff]" />
              Create New Monitoring Service
            </h2>
            <p className="text-sm text-slate-500 dark:text-[#9ca3af] mt-1">Set up a new monitoring service with AI-powered tracking</p>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Service Name */}
          <div>
            <Label htmlFor="service-name" className="text-slate-800 dark:text-[#e0e7ff]">Service Name *</Label>
            <Input
              id="service-name"
              placeholder="e.g., Brand Monitoring, Product Launch Campaign"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="mt-2 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff]"
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description" className="text-slate-800 dark:text-[#e0e7ff]">Description</Label>
            <Input
              id="description"
              placeholder="Brief description of this monitoring service"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="mt-2 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff]"
            />
          </div>

          {/* Client Selection (Agency only) */}
          {isAgency && clients && (
            <div>
              <Label htmlFor="client" className="text-slate-800 dark:text-[#e0e7ff]">Client *</Label>
              <Select
                value={formData.clientId}
                onValueChange={(value) => setFormData({ ...formData, clientId: value })}
              >
                <SelectTrigger className="mt-2 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff]">
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-[rgba(15,15,26,0.98)] border-slate-300 dark:border-[rgba(0,240,255,0.3)] text-slate-800 dark:text-[#e0e7ff]">
                  {clients.map(client => (
                    <SelectItem key={client.id} value={client.id} className="hover:bg-[rgba(0,240,255,0.1)]">
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Keywords */}
          <div>
            <Label htmlFor="keywords" className="text-slate-800 dark:text-[#e0e7ff]">Keywords to Monitor *</Label>
            <p className="text-sm text-slate-500 dark:text-[#9ca3af] mt-1 mb-2">
              Add keywords, hashtags, or phrases you want to track
            </p>
            <div className="flex gap-2 mt-2">
              <Input
                id="keywords"
                placeholder="Enter keyword and press Add"
                value={currentKeyword}
                onChange={(e) => setCurrentKeyword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
                className="bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff]"
              />
              <Button
                type="button"
                onClick={handleAddKeyword}
                className="bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f] hover:shadow-[0_0_20px_rgba(0,240,255,0.5)]"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add
              </Button>
            </div>
            {formData.keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.keywords.map((keyword, index) => (
                  <Badge
                    key={index}
                    className="bg-gradient-to-r from-[rgba(0,240,255,0.2)] to-[rgba(168,85,247,0.2)] text-[#00f0ff] border border-[rgba(0,240,255,0.3)] pr-1"
                  >
                    <Tag className="w-3 h-3 mr-1" />
                    {keyword}
                    <button
                      type="button"
                      onClick={() => handleRemoveKeyword(keyword)}
                      className="ml-2 hover:text-[#ec4899] transition-colors cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Budget Type Selection */}
          <div className="backdrop-blur-md bg-white/60 dark:bg-[rgba(15,15,26,0.4)] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-xl p-4">
            <Label className="text-slate-800 dark:text-[#e0e7ff] mb-3 block">Budget Configuration *</Label>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                type="button"
                onClick={() => setBudgetType('total')}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  budgetType === 'total'
                    ? 'border-[#00f0ff] bg-[rgba(0,240,255,0.1)] shadow-[0_0_20px_rgba(0,240,255,0.3)]'
                    : 'border-slate-200 dark:border-[rgba(0,240,255,0.2)] hover:border-slate-400 dark:hover:border-[rgba(0,240,255,0.4)]'
                }`}
              >
                <DollarSign className={`w-6 h-6 mx-auto mb-2 ${budgetType === 'total' ? 'text-[#00f0ff]' : 'text-slate-500 dark:text-[#9ca3af]'}`} />
                <div className={`font-medium ${budgetType === 'total' ? 'text-[#00f0ff]' : 'text-slate-500 dark:text-[#9ca3af]'}`}>Total Budget</div>
                <div className="text-xs text-slate-400 dark:text-[#6b7280] mt-1">Set a total spending limit</div>
              </button>
              <button
                type="button"
                onClick={() => setBudgetType('daily')}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  budgetType === 'daily'
                    ? 'border-[#a855f7] bg-[rgba(168,85,247,0.1)] shadow-[0_0_20px_rgba(168,85,247,0.3)]'
                    : 'border-slate-200 dark:border-[rgba(0,240,255,0.2)] hover:border-slate-400 dark:hover:border-[rgba(0,240,255,0.4)]'
                }`}
              >
                <Calendar className={`w-6 h-6 mx-auto mb-2 ${budgetType === 'daily' ? 'text-[#a855f7]' : 'text-slate-500 dark:text-[#9ca3af]'}`} />
                <div className={`font-medium ${budgetType === 'daily' ? 'text-[#a855f7]' : 'text-slate-500 dark:text-[#9ca3af]'}`}>Daily Budget</div>
                <div className="text-xs text-slate-400 dark:text-[#6b7280] mt-1">Set a daily spending limit</div>
              </button>
            </div>

            {budgetType === 'total' ? (
              <div>
                <Label htmlFor="budget" className="text-slate-800 dark:text-[#e0e7ff]">Total Budget ($) *</Label>
                <Input
                  id="budget"
                  type="number"
                  placeholder="e.g., 1000"
                  value={formData.budget || ''}
                  onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
                  required
                  min="0"
                  className="mt-2 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff]"
                />
              </div>
            ) : (
              <div>
                <Label htmlFor="daily-budget" className="text-slate-800 dark:text-[#e0e7ff]">Daily Budget ($) *</Label>
                <Input
                  id="daily-budget"
                  type="number"
                  placeholder="e.g., 50"
                  value={formData.dailyBudget || ''}
                  onChange={(e) => setFormData({ ...formData, dailyBudget: Number(e.target.value) })}
                  required
                  min="0"
                  className="mt-2 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff]"
                />
                {formData.dailyBudget && formData.duration > 0 && (
                  <p className="text-sm text-[#00f0ff] mt-2">
                    Total budget: ${formData.dailyBudget * formData.duration}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Duration and Dates */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start-date" className="text-slate-800 dark:text-[#e0e7ff]">Start Date *</Label>
              <Input
                id="start-date"
                type="date"
                value={formData.startDate}
                onChange={(e) => {
                  const startDate = e.target.value;
                  setFormData({
                    ...formData,
                    startDate,
                    endDate: calculateEndDate(startDate, formData.duration)
                  });
                }}
                required
                className="mt-2 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] focus:border-[#00f0ff]"
              />
            </div>
            <div>
              <Label htmlFor="duration" className="text-slate-800 dark:text-[#e0e7ff]">Duration (days) *</Label>
              <Input
                id="duration"
                type="number"
                placeholder="e.g., 30"
                value={formData.duration || ''}
                onChange={(e) => handleDurationChange(Number(e.target.value))}
                required
                min="1"
                className="mt-2 bg-slate-100 dark:bg-[rgba(15,15,26,0.6)] border-slate-200 dark:border-[rgba(0,240,255,0.2)] text-slate-800 dark:text-[#e0e7ff] placeholder:text-slate-400 dark:placeholder:text-[#6b7280] focus:border-[#00f0ff]"
              />
            </div>
          </div>

          {formData.endDate && (
            <div className="backdrop-blur-md bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.3)] rounded-xl p-4">
              <p className="text-sm text-[#10b981]">
                <Calendar className="w-4 h-4 inline mr-2" />
                Service will run from <span className="font-medium">{formData.startDate}</span> to <span className="font-medium">{formData.endDate}</span>
              </p>
            </div>
          )}

          {/* Quick Preset Buttons */}
          <div>
            <Label className="text-slate-800 dark:text-[#e0e7ff] mb-2 block">Quick Presets</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDurationChange(7)}
                className="border-slate-300 dark:border-[rgba(0,240,255,0.3)] text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)]"
              >
                7 days
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDurationChange(30)}
                className="border-slate-300 dark:border-[rgba(0,240,255,0.3)] text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)]"
              >
                30 days
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDurationChange(90)}
                className="border-slate-300 dark:border-[rgba(0,240,255,0.3)] text-[#00f0ff] hover:bg-[rgba(0,240,255,0.1)]"
              >
                90 days
              </Button>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-[rgba(0,240,255,0.2)]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-slate-300 dark:border-[rgba(0,240,255,0.3)] text-slate-500 dark:text-[#9ca3af] hover:bg-[rgba(0,240,255,0.1)] hover:text-slate-800 dark:hover:text-[#e0e7ff]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-[#00f0ff] to-[#a855f7] text-[#0a0a0f] hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] transition-all"
            >
              Create Service
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
