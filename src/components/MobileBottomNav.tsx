import { Car, Gauge, Thermometer, Zap } from 'lucide-react';
import { AppTab } from '../types/vehicle';

interface MobileBottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const TABS: { id: AppTab; label: string; Icon: typeof Car }[] = [
  { id: 'cockpit', label: 'Cockpit', Icon: Car },
  { id: 'dynamics', label: 'Dynamics', Icon: Gauge },
  { id: 'climate', label: 'Climate', Icon: Thermometer },
  { id: 'energy', label: 'Energy', Icon: Zap },
];

export function MobileBottomNav({ activeTab, onSelectTab }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-white/[0.08] bg-[#0A0B0E]/95 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid h-full grid-cols-4 items-center">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF5A1F] ${
                isActive ? 'text-[#FF5A1F]' : 'text-[#8F96A3] hover:text-[#F4F5F7]'
              }`}
            >
              <Icon className="w-[22px] h-[22px]" strokeWidth={isActive ? 2.2 : 1.75} />
              <span className="text-[11px] font-medium tracking-tight leading-none whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
