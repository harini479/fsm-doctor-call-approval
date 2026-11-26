import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ShieldCheck, User } from 'lucide-react';
import { CURRENT_RSM } from '../data/mockDataset';
import { BusinessExecutive } from '../types/triage';

export type AppTab = 'triage' | 'camps' | 'audit' | 'qa' | 'rep_plans' | 'rep_visit_log';

export type ActiveAccount =
  | { role: 'RSM' }
  | { role: 'REP'; repId: string };

interface TopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  account: ActiveAccount;
  reps: BusinessExecutive[];
  onSwitchAccount: (account: ActiveAccount) => void;
  onOpenSimulator: () => void;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  account,
  reps,
  onSwitchAccount,
  onOpenSimulator,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentRep =
    account.role === 'REP'
      ? reps.find((r) => r.id === account.repId) ?? reps[0]
      : null;

  const displayName = currentRep ? currentRep.name : CURRENT_RSM.name;
  const displayRole = currentRep
    ? `Field Executive (BE) · ${currentRep.zone}`
    : 'Regional Sales Manager (Admin)';
  const initials = getInitials(displayName);

  const mobileTabs: { id: AppTab; label: string }[] =
    account.role === 'REP'
      ? [
          { id: 'rep_plans', label: 'Doctor Plans' },
          { id: 'rep_visit_log', label: 'Visit Log' },
        ]
      : [
          { id: 'triage', label: 'Approvals' },
          { id: 'camps', label: 'Camps' },
          { id: 'audit', label: 'Audit' },
          { id: 'qa', label: 'QA' },
        ];

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="h-14 px-6 flex items-center justify-between gap-4">
        {/* Left: Brand Lockup matching ORCA LABS style */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab(account.role === 'REP' ? 'rep_visit_log' : 'triage')}
            className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <circle cx="14" cy="14" r="12" fill="#ECFDF5" />
              <path
                d="M14 6C9.58 6 6 9.58 6 14C6 18.42 9.58 22 14 22"
                stroke="#059669"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M14 22C18.42 22 22 18.42 22 14C22 9.58 18.42 6 14 6"
                stroke="#F59E0B"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="6 6"
              />
              <circle cx="14" cy="14" r="3" fill="#0F172A" />
            </svg>
            <div>
              <div className="font-display text-sm font-bold tracking-tight text-slate-900 leading-none">
                ORCA <span className="text-emerald-600">LABS</span>
              </div>
              <div className="text-[10px] font-semibold tracking-wider text-slate-400 mt-0.5 leading-none">
                PHARMA HRMS
              </div>
            </div>
          </button>
        </div>

        {/* Mobile quick nav */}
        <nav className="flex lg:hidden items-center gap-2 overflow-x-auto text-xs font-medium">
          {mobileTabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`px-2.5 py-1 rounded whitespace-nowrap cursor-pointer ${
                activeTab === item.id
                  ? 'bg-emerald-50 text-emerald-700 font-semibold'
                  : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right: Quick Call Simulator (RSM) + Flexible Account Switcher Dropdown */}
        <div className="flex items-center gap-3 shrink-0">
          {account.role === 'RSM' && (
            <button
              type="button"
              onClick={onOpenSimulator}
              className="hidden sm:inline-flex px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              + Simulate Call
            </button>
          )}

          {/* Account Switcher */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 pl-2 pr-3 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div
                className={`w-7 h-7 rounded-full text-white text-[11px] font-semibold flex items-center justify-center shrink-0 ${
                  account.role === 'REP' ? 'bg-teal-700' : 'bg-slate-800'
                }`}
              >
                {initials}
              </div>
              <div className="text-left leading-tight hidden sm:block">
                <div className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                  {displayName}
                </div>
                <div className="text-[10px] text-slate-500 whitespace-nowrap">
                  {displayRole}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-50"
              >
                <div className="px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400">
                  SWITCH ACCOUNT · ADMIN / RSM
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSwitchAccount({ role: 'RSM' });
                    setMenuOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer ${
                    account.role === 'RSM' ? 'bg-blue-50/60' : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-slate-800 text-white text-[11px] font-semibold flex items-center justify-center">
                      VD
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                        {CURRENT_RSM.name}
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                      </div>
                      <div className="text-[11px] text-slate-500">
                        RSM / Admin · Team Approvals
                      </div>
                    </div>
                  </div>
                  {account.role === 'RSM' && (
                    <Check className="w-4 h-4 text-blue-600 shrink-0" />
                  )}
                </button>

                <div className="my-1.5 border-t border-slate-100" />

                <div className="px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400">
                  SWITCH ACCOUNT · FIELD REP (BE)
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {reps.map((rep) => {
                    const isSelected =
                      account.role === 'REP' && account.repId === rep.id;
                    return (
                      <button
                        key={rep.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onSwitchAccount({ role: 'REP', repId: rep.id });
                          setMenuOpen(false);
                        }}
                        className={`w-full px-3.5 py-2 flex items-center justify-between text-left hover:bg-slate-50 cursor-pointer ${
                          isSelected ? 'bg-teal-50/70' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-teal-700 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                            {getInitials(rep.name)}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-900 flex items-center gap-1.5 truncate">
                              {rep.name}
                              {rep.is_new_rep && (
                                <span className="text-[10px] font-medium px-1.5 py-0.2 bg-blue-50 text-blue-700 border border-blue-200 rounded">
                                  New
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {rep.employee_code} · {rep.zone}
                            </div>
                          </div>
                        </div>
                        {isSelected ? (
                          <Check className="w-4 h-4 text-teal-700 shrink-0" />
                        ) : (
                          <User className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
