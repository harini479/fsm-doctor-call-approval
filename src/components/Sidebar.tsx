import React from 'react';
import {
  Calendar,
  CalendarCheck,
  Camera,
  ClipboardCheck,
  Compass,
  FlaskConical,
  MapPin,
  Menu,
  Users,
} from 'lucide-react';
import { ActiveAccount, AppTab } from './TopBar';

interface SidebarProps {
  account: ActiveAccount;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  pendingCount: number;
  assignedRepCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  account,
  activeTab,
  onSelectTab,
  pendingCount,
  assignedRepCount,
}) => {
  if (account.role === 'REP') {
    const repItems: { id: AppTab; label: string; icon: React.ReactNode; badge?: number }[] = [
      {
        id: 'rep_plans',
        label: 'Doctor Plans',
        icon: <Calendar className="w-4 h-4" />,
      },
      {
        id: 'rep_visit_log',
        label: 'Visit Log',
        icon: <Camera className="w-4 h-4" />,
        badge: assignedRepCount,
      },
    ];

    return (
      <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-white border-r border-slate-200 min-h-[calc(100vh-56px)] px-3 py-4">
        <div className="flex items-center gap-2.5 px-3 pb-4 text-sm font-semibold text-slate-800">
          <Menu className="w-4 h-4 text-slate-600" />
          <span>Menu</span>
        </div>

        <div className="space-y-6">
          <div>
            <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-slate-400">
              MY WORKSPACE
            </div>
            <nav className="space-y-1" aria-label="Rep workspace navigation">
              {repItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-sm rounded-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-50 text-emerald-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-3 whitespace-nowrap">
                      <span className={active ? 'text-emerald-600' : 'text-slate-400'}>
                        {item.icon}
                      </span>
                      {item.label}
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="font-mono-tabular text-xs font-semibold px-1.5 py-0.5 rounded bg-teal-600 text-white">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </aside>
    );
  }

  const workspaceItems: { id: AppTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'triage',
      label: 'Team Approvals',
      icon: <CalendarCheck className="w-4 h-4" />,
      badge: pendingCount,
    },
    {
      id: 'camps',
      label: 'Camp Whitelist',
      icon: <MapPin className="w-4 h-4" />,
    },
    {
      id: 'audit',
      label: 'Audit Trail',
      icon: <ClipboardCheck className="w-4 h-4" />,
    },
  ];

  const teamItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'qa',
      label: 'QA Scenarios (16)',
      icon: <FlaskConical className="w-4 h-4" />,
    },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-white border-r border-slate-200 min-h-[calc(100vh-56px)] px-3 py-4">
      <div className="flex items-center gap-2.5 px-3 pb-4 text-sm font-semibold text-slate-800">
        <Menu className="w-4 h-4 text-slate-600" />
        <span>Menu</span>
      </div>

      <div className="space-y-6">
        <div>
          <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-slate-400">
            MY WORKSPACE
          </div>
          <nav className="space-y-1" aria-label="Workspace navigation">
            {workspaceItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-sm rounded-lg transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-50 text-emerald-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    <span className={active ? 'text-emerald-600' : 'text-slate-400'}>
                      {item.icon}
                    </span>
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="font-mono-tabular text-xs font-semibold px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          <div className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-slate-400">
            VERIFICATION &amp; RULES
          </div>
          <nav className="space-y-1" aria-label="Verification navigation">
            {teamItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-emerald-50 text-emerald-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                  }`}
                >
                  <span className={active ? 'text-emerald-600' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              );
            })}
            <div className="px-3 py-2.5 text-xs text-slate-400 flex items-center gap-3">
              <Users className="w-4 h-4" />
              <span>7 Active BEs</span>
            </div>
            <div className="px-3 py-2 text-xs text-slate-400 flex items-center gap-3">
              <Compass className="w-4 h-4" />
              <span>4 Metro Zones</span>
            </div>
          </nav>
        </div>
      </div>
    </aside>
  );
};
