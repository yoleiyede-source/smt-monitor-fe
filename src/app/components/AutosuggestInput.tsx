import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Clock, Loader2 } from 'lucide-react';
import { monitoringService } from '../../services/monitoring.service';

interface Suggestion {
  text: string;
  type: 'suggestion' | 'history';
}

interface AutosuggestInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

const DEBOUNCE_MS = 300;

export default function AutosuggestInput({
  value,
  onChange,
  placeholder = 'Type to search...',
  className = '',
  disabled = false,
}: AutosuggestInputProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestQuery = useRef('');

  // Fetch suggestions with debounce
  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.trim().length < 1) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    latestQuery.current = q;
    setLoading(true);
    const results = await monitoringService.getSuggestions(q);
    // Discard stale responses
    if (latestQuery.current !== q) return;
    setSuggestions(results);
    setOpen(results.length > 0);
    setLoading(false);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    onChange(q);
    setActiveIndex(-1);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (q.trim().length < 1) {
      setSuggestions([]);
      setOpen(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    debounceTimer.current = setTimeout(() => fetchSuggestions(q), DEBOUNCE_MS);
  };

  const selectSuggestion = (text: string) => {
    onChange(text);
    setOpen(false);
    setSuggestions([]);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => Math.max(i - 1, -1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      selectSuggestion(suggestions[activeIndex].text);
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  // Close on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Cleanup debounce on unmount
  useEffect(() => () => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          spellCheck={false}
          className={[
            'flex h-10 w-full rounded-md border px-3 py-2 text-sm ring-offset-background',
            'file:border-0 file:bg-transparent file:text-sm file:font-medium',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            'disabled:cursor-not-allowed disabled:opacity-50',
            'pr-8', // space for spinner
            className,
          ].join(' ')}
        />
        {loading && (
          <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-slate-400 dark:text-[#6b7280]" />
        )}
      </div>

      {open && suggestions.length > 0 && (
        <ul
          className="absolute z-50 w-full mt-1 backdrop-blur-xl bg-white dark:bg-[#0f0f1a] border border-slate-200 dark:border-[rgba(0,240,255,0.2)] rounded-xl shadow-xl overflow-hidden"
          role="listbox"
        >
          {suggestions.map((s, i) => (
            <li
              key={i}
              role="option"
              aria-selected={i === activeIndex}
              onMouseDown={() => selectSuggestion(s.text)}
              onMouseEnter={() => setActiveIndex(i)}
              className={[
                'flex items-center gap-3 px-3 py-2.5 cursor-pointer text-sm transition-colors select-none',
                i === activeIndex
                  ? 'bg-slate-100 dark:bg-[rgba(0,240,255,0.08)] text-slate-900 dark:text-[#e0e7ff]'
                  : 'text-slate-700 dark:text-[#cbd5e1] hover:bg-slate-50 dark:hover:bg-[rgba(0,240,255,0.05)]',
                i < suggestions.length - 1
                  ? 'border-b border-slate-100 dark:border-[rgba(0,240,255,0.06)]'
                  : '',
              ].join(' ')}
            >
              {s.type === 'history' ? (
                <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-[#6b7280]" />
              ) : (
                <Search className="w-3.5 h-3.5 shrink-0 text-[#00f0ff]" />
              )}
              <span className="truncate">{s.text}</span>
              {s.type === 'history' && (
                <span className="ml-auto text-xs text-slate-400 dark:text-[#6b7280] shrink-0">history</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
