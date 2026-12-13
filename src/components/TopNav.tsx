import { Lock, Unlock } from 'lucide-react';
import { AppTab } from '../types/vehicle';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  locked: boolean;
  onToggleLock: () => void;
  batteryPercent: number;
  estimatedRangeKm: number;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'cockpit', label: 'Cockpit' },
  { id: 'dynamics', label: 'Dynamics' },
  { id: 'climate', label: 'Climate' },
  { id: 'energy', label: 'Energy' },
];

export function TopNav({
  activeTab,
  onSelectTab,
  locked,
  onToggleLock,
  batteryPercent,
  estimatedRangeKm,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0A0B0E]/90">
      <div className="mx-auto flex h-[52px] md:h-16 max-w-7xl items-center justify-between gap-4 md:gap-8 px-4 md:px-6">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('cockpit')}
          className="font-display text-lg md:text-xl font-semibold tracking-tight text-[#F4F5F7] whitespace-nowrap shrink-0 min-h-[44px] flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded-lg"
        >
          Veloce R-One
        </button>

        {/* Zone 2: Desktop concise navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Vehicle OS sections">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative min-h-[44px] px-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded-md ${
                  isActive ? 'text-[#F4F5F7]' : 'text-[#8F96A3] hover:text-[#F4F5F7]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-1.5 h-[2px] rounded-full bg-[#FF5A1F]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile compact telemetry + Zone 3 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex md:hidden items-center gap-1.5 font-mono text-xs tabular-nums text-[#A1A8B3]">
            <span>{batteryPercent}%</span>
            <span aria-hidden="true">·</span>
            <span>{estimatedRangeKm} km</span>
          </div>

          <button
            type="button"
            onClick={onToggleLock}
            aria-label={locked ? 'Unlock vehicle' : 'Lock vehicle'}
            className={`min-h-[44px] px-3.5 md:px-4 rounded-xl text-xs md:text-sm font-medium inline-flex items-center gap-2 transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
              locked
                ? 'bg-[#1C1F27] text-[#F4F5F7] border border-white/10 hover:bg-[#242833]'
                : 'bg-[#FF5A1F] text-white hover:bg-[#E54D17]'
            }`}
          >
            {locked ? <Lock className="w-4 h-4 shrink-0" /> : <Unlock className="w-4 h-4 shrink-0" />}
            <span>{locked ? 'Locked' : 'Unlocked'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
