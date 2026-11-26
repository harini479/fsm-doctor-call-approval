import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Play,
  Plus,
  Stethoscope,
} from 'lucide-react';
import { TODAY_DATE } from '../data/mockDataset';
import { formatDuration, formatTime } from '../engine/triageEngine';
import {
  BusinessExecutive,
  ClinicDoctorMaster,
  FieldVisit,
} from '../types/triage';

interface RepWorkspaceProps {
  mode: 'rep_visit_log' | 'rep_plans';
  onSwitchMode: (mode: 'rep_visit_log' | 'rep_plans') => void;
  rep: BusinessExecutive;
  visits: FieldVisit[];
  clinics: ClinicDoctorMaster[];
  onStartProofCapture: (visit: FieldVisit) => void;
  onAddNewVisitWithProofs: () => void;
  onPlanNewVisit: (clinicId: string, date: string, hour: number, minute: number) => void;
  onRescheduleVisit: (visitId: string) => void;
}

const WEEK_DAYS = [
  { date: '2026-11-23', shortDay: 'MON', dayNum: '23', label: 'Monday' },
  { date: '2026-11-24', shortDay: 'TUE', dayNum: '24', label: 'Tuesday' },
  { date: '2026-11-25', shortDay: 'WED', dayNum: '25', label: 'Today', fullTitle: 'Wednesday, November 25' },
  { date: '2026-11-26', shortDay: 'THU', dayNum: '26', label: 'Thursday' },
  { date: '2026-11-27', shortDay: 'FRI', dayNum: '27', label: 'Friday' },
  { date: '2026-11-28', shortDay: 'SAT', dayNum: '28', label: 'Saturday' },
];

export const RepWorkspace: React.FC<RepWorkspaceProps> = ({
  mode,
  onSwitchMode,
  rep,
  visits,
  clinics,
  onStartProofCapture,
  onAddNewVisitWithProofs,
  onPlanNewVisit,
  onRescheduleVisit,
}) => {
  const [selectedPlanDate, setSelectedPlanDate] = useState<string>(TODAY_DATE);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [planClinicId, setPlanClinicId] = useState(clinics[0]?.id ?? 'cl-carewell');
  const [planTime, setPlanTime] = useState('16:30');

  const selectableClinics = useMemo(
    () => clinics.filter((c) => !c.id.startsWith('cl-pcamp-') && !c.id.startsWith('cl-ucamp-')),
    [clinics]
  );
  const clinicMap = useMemo(() => new Map(clinics.map((c) => [c.id, c])), [clinics]);

  const repTodayVisits = useMemo(
    () =>
      visits
        .filter((v) => v.rep_id === rep.id && v.date === TODAY_DATE)
        .sort((a, b) => a.arrival_ts - b.arrival_ts),
    [visits, rep.id]
  );

  const assignedToday = useMemo(
    () =>
      repTodayVisits.filter(
        (v) =>
          v.status === 'ASSIGNED' ||
          v.status === 'EN_ROUTE' ||
          v.status === 'ARRIVED' ||
          v.status === 'IN_PROGRESS'
      ),
    [repTodayVisits]
  );

  const completedToday = useMemo(
    () =>
      repTodayVisits.filter(
        (v) => v.status === 'COMPLETED' || v.status === 'APPROVED' || v.status === 'REJECTED'
      ),
    [repTodayVisits]
  );

  // PRD Module 1: read-only summary chip (count-only, no rule thresholds or reasons shown to BE)
  const cleanCount = completedToday.filter((v) => v.risk_bucket === 'clean').length;
  const reviewCount = completedToday.filter((v) => v.risk_bucket === 'review').length;
  const suspiciousCount = completedToday.filter((v) => v.risk_bucket === 'suspicious').length;

  const selectedDayVisits = useMemo(
    () =>
      visits
        .filter((v) => v.rep_id === rep.id && v.date === selectedPlanDate)
        .sort((a, b) => a.arrival_ts - b.arrival_ts),
    [visits, rep.id, selectedPlanDate]
  );

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const [hh, mm] = planTime.split(':').map(Number);
    onPlanNewVisit(planClinicId, selectedPlanDate, hh || 16, mm || 30);
    setShowPlanModal(false);
  };

  if (mode === 'rep_visit_log') {
    return (
      <div className="space-y-5">
        {/* Field Visit Log Header Card (matching image_a0481004.png) */}
        <div className="bg-white border border-slate-200 rounded-2xl px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-slate-900">
                Field Visit Log
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Log your doctor &amp; clinic visits with GPS-verified arrival and departure proof photos
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onAddNewVisitWithProofs}
            className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Doctor Visit
          </button>
        </div>

        {/* Read-only Module 1 count chip (counts only, no rule thresholds/reasons shown) */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-700 font-mono-tabular">
            <span className="text-slate-500">Today:</span>
            <span className="text-emerald-700 font-semibold">{cleanCount} Clean</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-amber-700 font-semibold">{reviewCount} Review</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-red-700 font-semibold">{suspiciousCount} Suspicious</span>
          </div>
          <span className="text-xs text-slate-500">
            Logged in as {rep.name} ({rep.employee_code}) · {rep.territory}
          </span>
        </div>

        {/* Today's Assigned Visits Card (matching image_a0481004.png 2-column grid) */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Today&apos;s Assigned Visits ({assignedToday.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select a visit to begin logging your arrival and exit proof photos
            </p>
          </div>

          {assignedToday.length === 0 ? (
            <div className="border border-dashed border-slate-200 rounded-xl p-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-teal-600 mx-auto mb-2" />
              <div className="text-sm font-semibold text-slate-900">
                All assigned visits completed
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Use &ldquo;+ Add Doctor Visit&rdquo; above or schedule a call in Doctor Plans to log more proofs.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assignedToday.map((v) => {
                const clinic = clinicMap.get(v.clinic_id);
                return (
                  <div
                    key={v.visit_id}
                    className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4 hover:border-teal-300 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-bold tracking-wide text-teal-700">
                          DOCTOR VISIT
                        </div>
                        <div className="text-sm font-bold text-slate-900 mt-0.5">
                          Visit: {v.doctor_name}
                        </div>
                        <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            {v.entity_name}
                            {clinic?.address ? ` · ${clinic.address}` : ''}
                          </span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wide bg-slate-100 text-slate-600 rounded-md uppercase shrink-0">
                        {v.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
                      <span className="font-mono-tabular text-xs text-slate-500">
                        {formatTime(v.arrival_ts)}:00
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onRescheduleVisit(v.visit_id)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() => onStartProofCapture(v)}
                          className="px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Arrive &amp; Snap Proof
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Submitted / Completed Visits Today */}
        {completedToday.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Submitted Today ({completedToday.length})
            </h2>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {completedToday.map((v) => {
                const dur = Math.round((v.departure_ts - v.arrival_ts) / 1000);
                return (
                  <div
                    key={v.visit_id}
                    className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs bg-white"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">
                        {v.doctor_name}{' '}
                        <span className="font-normal text-slate-500">· {v.entity_name}</span>
                      </div>
                      <div className="font-mono-tabular text-slate-500 mt-0.5">
                        {formatTime(v.arrival_ts)} – {formatTime(v.departure_ts)} ({formatDuration(dur)}) · POB ₹
                        {v.pob_amount.toLocaleString('en-IN')} · {v.samples_delivered} samples
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="text-slate-500">
                        Arrival: {v.arrival_photo ? 'Photo ✓' : 'Missing'} · Exit:{' '}
                        {v.exit_photo ? 'Photo ✓' : 'Missing'}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-semibold ${
                          v.status === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : v.status === 'REJECTED'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {v.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    );
  }

  // Doctor Plans view (matching image_e543dfae.png)
  const selectedDayObj =
    WEEK_DAYS.find((d) => d.date === selectedPlanDate) ?? WEEK_DAYS[2];

  return (
    <div className="space-y-4">
      {/* Top Card: Doctor Visit Planner */}
      <div className="bg-white border border-slate-200 rounded-2xl px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900">
            Doctor Visit Planner
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Plan, track and verify daily clinic &amp; doctor visits across hospital networks
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded-xl">
            <button
              type="button"
              className="px-3.5 py-1.5 text-xs font-semibold text-blue-600 bg-white rounded-lg shadow-2xs border border-slate-200/70 whitespace-nowrap flex items-center gap-1.5"
            >
              <Calendar className="w-3.5 h-3.5" />
              My Doctor Visits
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode('rep_visit_log')}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg whitespace-nowrap cursor-pointer flex items-center gap-1.5"
            >
              Visit Log
              {assignedToday.length > 0 && (
                <span className="font-mono-tabular text-[11px] font-semibold px-1.5 py-0.2 rounded-full bg-teal-600 text-white">
                  {assignedToday.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Week Range Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl px-5 py-3 flex items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-3 text-xs font-semibold text-slate-800">
          <ChevronLeft className="w-4 h-4 text-slate-400" />
          <span>Nov 23 — Nov 28, 2026</span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>

        <button
          type="button"
          onClick={() => setShowPlanModal(true)}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-full cursor-pointer inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          Plan Doctor Visit
        </button>
      </div>

      {/* 2-Column Split: SELECT DAY | Scheduled Calls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: SELECT DAY */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-2">
          <div className="px-2 pb-1 text-[11px] font-semibold tracking-wider text-slate-400">
            SELECT DAY
          </div>
          {WEEK_DAYS.map((d) => {
            const count = visits.filter(
              (v) => v.rep_id === rep.id && v.date === d.date
            ).length;
            const isSelected = selectedPlanDate === d.date;
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => setSelectedPlanDate(d.date)}
                className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg flex flex-col items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-blue-500 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <span className="text-[9px] font-semibold leading-none">
                    {d.shortDay}
                  </span>
                  <span className="font-mono-tabular text-sm font-bold leading-tight">
                    {d.dayNum}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-semibold">{d.label}</div>
                  <div
                    className={`text-[11px] font-mono-tabular ${
                      isSelected ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {count} calls
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Selected Day Calls */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs min-h-[380px] flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {selectedDayObj.fullTitle ?? `${selectedDayObj.label}, November ${selectedDayObj.dayNum}`}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
                {selectedDayVisits.length} calls scheduled
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPlanModal(true)}
              className="px-3.5 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-full cursor-pointer inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Doctor
            </button>
          </div>

          {selectedDayVisits.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                <Stethoscope className="w-6 h-6" />
              </div>
              <div className="text-sm font-semibold text-slate-900">
                No doctor calls planned
              </div>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Schedule visits directly — your calls are ready for instant photo execution in Visit Log.
              </p>
              <button
                type="button"
                onClick={() => setShowPlanModal(true)}
                className="mt-4 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-full cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Plan a Doctor Call
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {selectedDayVisits.map((v) => (
                <div
                  key={v.visit_id}
                  className="border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-900">{v.doctor_name}</div>
                    <div className="text-slate-500">
                      {v.entity_name} · {formatTime(v.arrival_ts)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                      {v.status}
                    </span>
                    {v.status === 'ASSIGNED' && v.date === TODAY_DATE && (
                      <button
                        type="button"
                        onClick={() => onStartProofCapture(v)}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-full cursor-pointer"
                      >
                        Snap Proof
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Plan a Doctor Call Modal */}
      {showPlanModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-5 space-y-4 text-xs">
            <h3 className="text-base font-bold text-slate-900">Plan a Doctor Call</h3>
            <form onSubmit={handleCreatePlan} className="space-y-3">
              <div>
                <label htmlFor="plan-clinic" className="block font-semibold text-slate-700 mb-1">
                  Doctor &amp; Clinic
                </label>
                <select
                  id="plan-clinic"
                  value={planClinicId}
                  onChange={(e) => setPlanClinicId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                >
                  {selectableClinics.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.doctor_name} · {c.entity_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="plan-time" className="block font-semibold text-slate-700 mb-1">
                  Scheduled Time
                </label>
                <input
                  id="plan-time"
                  type="time"
                  value={planTime}
                  onChange={(e) => setPlanTime(e.target.value)}
                  className="w-full px-3 py-2 font-mono-tabular border border-slate-300 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPlanModal(false)}
                  className="px-4 py-2 font-medium text-slate-700 bg-white border border-slate-300 rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-full cursor-pointer"
                >
                  Save to Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
