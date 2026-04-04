'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useAgentStore } from '@/store/agentStore';

const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'trading', label: 'Trading' },
  { value: 'research', label: 'Research' },
  { value: 'monitoring', label: 'Monitoring' },
  { value: 'alerts', label: 'Alerts' },
  { value: 'other', label: 'Other' },
];

const SORT_OPTIONS = [
  { value: 'most_used', label: 'Most Used' },
  { value: 'highest_rated', label: 'Highest Rated' },
  { value: 'newest', label: 'Newest' },
  { value: 'lowest_price', label: 'Lowest Price' },
];

export default function AgentFilters() {
  const {
    marketplaceSearch,
    setMarketplaceSearch,
    marketplaceCategory,
    setMarketplaceCategory,
    marketplaceSort,
    setMarketplaceSort,
    marketplaceVerifiedOnly,
    setMarketplaceVerifiedOnly,
  } = useAgentStore();

  return (
    <div className="flex flex-col gap-4">
      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-agentfi-text-muted" />
        <Input
          placeholder="Search agents..."
          value={marketplaceSearch}
          onChange={(e) => setMarketplaceSearch(e.target.value)}
          className="pl-10 h-11 bg-agentfi-bg border-agentfi-border text-agentfi-text placeholder:text-agentfi-text-muted focus-visible:border-purple-500/50 focus-visible:ring-purple-500/20 rounded-xl"
        />
      </div>

      {/* Category filter buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const isActive = marketplaceCategory === cat.value;
          return (
            <button
              key={cat.value}
              onClick={() => setMarketplaceCategory(cat.value)}
              className={`px-3 py-1.5 text-sm rounded-lg border whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-purple-600/20 text-purple-400 border-purple-600/30'
                  : 'bg-agentfi-bg text-agentfi-text-secondary border-agentfi-border hover:border-agentfi-text-muted'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Sort and Verified row */}
      <div className="flex items-center gap-4 flex-wrap">
        {/* Sort dropdown */}
        <Select value={marketplaceSort} onValueChange={setMarketplaceSort}>
          <SelectTrigger className="w-[170px] bg-agentfi-bg border-agentfi-border text-agentfi-text text-sm rounded-xl">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent className="bg-agentfi-card border-agentfi-border rounded-xl">
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value} className="text-agentfi-text focus:bg-agentfi-border rounded-lg">
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Verified toggle */}
        <div className="flex items-center gap-2.5">
          <Switch
            checked={marketplaceVerifiedOnly}
            onCheckedChange={setMarketplaceVerifiedOnly}
            className="data-[state=checked]:bg-purple-600"
          />
          <span className="text-sm text-agentfi-text-secondary">Verified only</span>
        </div>
      </div>
    </div>
  );
}
