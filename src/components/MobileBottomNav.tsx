import { Activity, Cpu, LineChart } from 'lucide-react';

export type MobileTab = 'overview' | 'system' | 'history';

interface MobileBottomNavProps {
  activeTab: MobileTab;
  onChangeTab: (tab: MobileTab) => void;
  hasAlertBadge: boolean;
}

export function MobileBottomNav({
  activeTab,
  onChangeTab,
  hasAlertBadge,
}: MobileBottomNavProps) {
  const tabs: { id: MobileTab; label: string; icon: typeof Activity }[] = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'system', label: 'Purifier & IoT', icon: Cpu },
    { id: 'history', label: 'Trends & Logs', icon: LineChart },
  ];

  return (
    <nav
      aria-label="Mobile dashboard sections"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-lg"
    >
      <div className="grid grid-cols-3 h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 ${
                isActive ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 2} aria-hidden="true" />
                {tab.id === 'overview' && hasAlertBadge && (
                  <span
                    className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-red-500"
                    aria-hidden="true"
                  />
                )}
              </div>
              <span className="whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
