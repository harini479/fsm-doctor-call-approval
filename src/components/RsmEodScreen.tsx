import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  Flag,
  Layers,
  MapPin,
  ShieldAlert,
  X,
} from 'lucide-react';
import { TODAY_DATE } from '../data/mockDataset';
import { formatDuration, formatTime } from '../engine/triageEngine';
import {
  BusinessExecutive,
  CallStatus,
  FieldVisit,
  RiskBucket,
} from '../types/triage';

interface RsmEodScreenProps {
  visits: FieldVisit[];
  reps: BusinessExecutive[];
  selectedDate: string;
  onChangeDate: (date: string) => void;
  selectedRepId: string;
  onChangeRepId: (repId: string) => void;
  selectedStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL';
  onChangeStatus: (status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL') => void;
  onInspectVisit: (visit: FieldVisit) => void;
  onApproveAllClean: (visitIds: string[]) => void;
  onApproveSingle: (visitId: string) => void;
  onRejectVisit: (visit: FieldVisit) => void;
  onConfirmUnplannedCamp: (clusterKey: string, clusterVisits: FieldVisit[]) => void;
}

type BucketFilter = 'all' | RiskBucket;

export const RsmEodScreen: React.FC<RsmEodScreenProps> = ({
  visits,
  reps,
  selectedDate,
  onChangeDate,
  selectedRepId,
  onChangeRepId,
  selectedStatus,
  onChangeStatus,
  onInspectVisit,
  onApproveAllClean,
  onApproveSingle,
  onRejectVisit,
  onConfirmUnplannedCamp,
}) => {
  const [bucketFilter, setBucketFilter] = useState<BucketFilter>('all');
  const [cleanExpanded, setCleanExpanded] = useState(false); // PRD: collapsed by default
  const [reviewExpanded, setReviewExpanded] = useState(true); // PRD: expanded by default
  const [suspiciousExpanded, setSuspiciousExpanded] = useState(true); // PRD: expanded by default
  const [clusterExpandedMap, setClusterExpandedMap] = useState<Record<string, boolean>>({});

  const repMap = useMemo(() => new Map(reps.map((r) => [r.id, r])), [reps]);

  const availableDates = useMemo(() => {
    const set = new Set(visits.map((v) => v.date));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [visits]);

  const statusMatches = (status: CallStatus) => {
    if (selectedStatus === 'ALL')
      return status === 'COMPLETED' || status === 'APPROVED' || status === 'REJECTED';
    if (selectedStatus === 'PENDING') return status === 'COMPLETED';
    return status === selectedStatus;
  };

  const dayPendingTotal = useMemo(
    () =>
      visits.filter((v) => v.date === selectedDate && v.status === 'COMPLETED').length,
    [visits, selectedDate]
  );

  const dayApprovedTotal = useMemo(
    () =>
      visits.filter((v) => v.date === selectedDate && v.status === 'APPROVED').length,
    [visits, selectedDate]
  );

  const scopedVisits = useMemo(() => {
    return visits
      .filter((v) => v.date === selectedDate)
      .filter((v) => (selectedRepId === 'ALL' ? true : v.rep_id === selectedRepId))
      .filter((v) => statusMatches(v.status))
      .sort((a, b) => a.arrival_ts - b.arrival_ts);
  }, [visits, selectedDate, selectedRepId, selectedStatus]);

  const cleanVisits = useMemo(
    () => scopedVisits.filter((v) => v.risk_bucket === 'clean'),
    [scopedVisits]
  );
  const reviewVisits = useMemo(
    () => scopedVisits.filter((v) => v.risk_bucket === 'review'),
    [scopedVisits]
  );
  const suspiciousVisits = useMemo(
    () => scopedVisits.filter((v) => v.risk_bucket === 'suspicious'),
    [scopedVisits]
  );

  const { unplannedClusters, individualReviewVisits } = useMemo(() => {
    const clusterGroups = new Map<string, FieldVisit[]>();
    const standalone: FieldVisit[] = [];

    for (const v of reviewVisits) {
      if (v.unplanned_camp_cluster_key) {
        const list = clusterGroups.get(v.unplanned_camp_cluster_key) ?? [];
        list.push(v);
        clusterGroups.set(v.unplanned_camp_cluster_key, list);
      } else {
        standalone.push(v);
      }
    }

    return {
      unplannedClusters: Array.from(clusterGroups.entries()),
      individualReviewVisits: standalone,
    };
  }, [reviewVisits]);

  const pendingCleanIds = useMemo(
    () => cleanVisits.filter((v) => v.status === 'COMPLETED').map((v) => v.visit_id),
    [cleanVisits]
  );

  const showClean = bucketFilter === 'all' || bucketFilter === 'clean';
  const showReview = bucketFilter === 'all' || bucketFilter === 'review';
  const showSuspicious = bucketFilter === 'all' || bucketFilter === 'suspicious';

  return (
    <div className="space-y-4">
      {/* Top Planner Header Card (matching ORCA LABS reference screenshot) */}
      <div className="bg-white border border-slate-200 rounded-2xl px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900">
            Team Approvals · Scheduled Calls
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Admin &amp; RSM review: every completed call is sorted into Clean, Review, or Suspicious.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-blue-600 bg-blue-50/70 border border-blue-200 rounded-xl self-start lg:self-auto whitespace-nowrap">
          <span>Pending Team Approvals</span>
          <span className="font-mono-tabular text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-600 text-white">
            {dayPendingTotal}
          </span>
        </div>
      </div>

      {/* Filter & Action Toolbar (matching reference screenshot) */}
      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Segmented Tabs: Pending | All Visits | Approved */}
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => onChangeStatus('PENDING')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                selectedStatus === 'PENDING'
                  ? 'bg-white text-blue-600 shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Pending</span>
              <span className="font-mono-tabular text-[11px] px-1.5 py-0.2 rounded-full bg-red-500 text-white font-semibold">
                {dayPendingTotal}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onChangeStatus('ALL')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedStatus === 'ALL'
                  ? 'bg-white text-blue-600 shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Visits
            </button>
            <button
              type="button"
              onClick={() => onChangeStatus('APPROVED')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedStatus === 'APPROVED'
                  ? 'bg-white text-blue-600 shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Approved ({dayApprovedTotal})
            </button>
          </div>

          {/* Rep Dropdown */}
          <select
            aria-label="Filter by representative"
            value={selectedRepId}
            onChange={(e) => onChangeRepId(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="ALL">All Members ({reps.length})</option>
            {reps.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          {/* Date Picker */}
          <select
            aria-label="Select date"
            value={selectedDate}
            onChange={(e) => onChangeDate(e.target.value)}
            className="px-3 py-1.5 text-xs font-mono-tabular font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            {availableDates.map((d) => (
              <option key={d} value={d}>
                {d === TODAY_DATE ? `${d} (Today)` : d}
              </option>
            ))}
          </select>
        </div>

        {/* Bucket Quick Filter Chips + Batch Clean Action */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl text-xs">
            {(
              [
                { id: 'all', label: 'All', count: scopedVisits.length },
                { id: 'clean', label: 'Clean', count: cleanVisits.length },
                { id: 'review', label: 'Review', count: reviewVisits.length },
                { id: 'suspicious', label: 'Suspicious', count: suspiciousVisits.length },
              ] as const
            ).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBucketFilter(b.id)}
                className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer font-medium ${
                  bucketFilter === b.id
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {b.label} ({b.count})
              </button>
            ))}
          </div>

          {pendingCleanIds.length > 0 && (
            <button
              type="button"
              onClick={() => onApproveAllClean(pendingCleanIds)}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-full transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
            >
              <Check className="w-3.5 h-3.5" />
              Approve all Clean ({pendingCleanIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {scopedVisits.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
          <div className="text-sm font-semibold text-slate-900">
            No calls in this view
          </div>
          <p className="text-xs text-slate-500 mt-1">
            All pending calls for this filter are cleared, or switch to All Visits to review approved calls.
          </p>
          {selectedStatus === 'PENDING' && (
            <button
              type="button"
              onClick={() => onChangeStatus('ALL')}
              className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-full cursor-pointer"
            >
              View All Visits
            </button>
          )}
        </div>
      )}

      {/* 1. CLEAN BUCKET (Collapsed by default) */}
      {showClean && cleanVisits.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCleanExpanded((prev) => !prev)}
              className="flex items-center gap-3 text-left cursor-pointer"
              aria-expanded={cleanExpanded}
            >
              <span className="p-1 rounded-lg bg-emerald-50 text-emerald-600">
                {cleanExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">Clean</span>
                  <span className="font-mono-tabular text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {cleanVisits.length} records
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  All 9 rules passed · Collapsed by default, approve in one click
                </p>
              </div>
            </button>

            {pendingCleanIds.length > 0 ? (
              <button
                type="button"
                onClick={() => onApproveAllClean(pendingCleanIds)}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-full transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                Approve all Clean ({pendingCleanIds.length})
              </button>
            ) : (
              <span className="text-xs font-medium text-emerald-700">
                All Clean calls approved
              </span>
            )}
          </div>

          {cleanExpanded && (
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
              {cleanVisits.map((v) => {
                const rep = repMap.get(v.rep_id);
                const dur = Math.round((v.departure_ts - v.arrival_ts) / 1000);
                return (
                  <div
                    key={v.visit_id}
                    className="bg-emerald-50/35 border border-emerald-200/80 rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-semibold text-slate-700 uppercase">
                          {rep?.name ?? v.rep_id}
                        </span>
                        <span className="font-bold text-slate-900 text-sm">
                          {v.doctor_name}
                        </span>
                        <span className="font-mono-tabular px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                          {v.date} · {formatTime(v.arrival_ts)} · {formatDuration(dur)}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-semibold">
                          Clean
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          {v.entity_name}
                        </span>
                        <span className="font-mono-tabular text-slate-700 font-medium">
                          POB ₹{v.pob_amount.toLocaleString('en-IN')}
                        </span>
                        {v.camp_tag_id && (
                          <span className="text-blue-700 font-medium">
                            Camp verified ({v.camp_tag_id})
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onInspectVisit(v)}
                        className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-full cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </button>
                      {v.status === 'COMPLETED' && (
                        <button
                          type="button"
                          onClick={() => onApproveSingle(v.visit_id)}
                          className="px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-full cursor-pointer inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Approve
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 2. REVIEW BUCKET (Expanded by default — warm yellow/amber cards matching reference screenshot) */}
      {showReview && reviewVisits.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <button
              type="button"
              onClick={() => setReviewExpanded((prev) => !prev)}
              className="flex items-center gap-3 text-left cursor-pointer"
              aria-expanded={reviewExpanded}
            >
              <span className="p-1 rounded-lg bg-amber-50 text-amber-600">
                {reviewExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">Review</span>
                  <span className="font-mono-tabular text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                    {reviewVisits.length} records
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Soft flags · Approve individually or confirm unplanned camp clusters
                </p>
              </div>
            </button>

            <span className="text-xs text-slate-400">No bulk approve</span>
          </div>

          {reviewExpanded && (
            <div className="mt-4 space-y-3">
              {/* Unplanned Camp Cluster Group */}
              {unplannedClusters.map(([clusterKey, clusterCalls]) => {
                const first = clusterCalls[0];
                const rep = repMap.get(first.rep_id);
                const isExpanded = Boolean(clusterExpandedMap[clusterKey]);
                const hasPending = clusterCalls.some((c) => c.status === 'COMPLETED');

                return (
                  <div
                    key={clusterKey}
                    className="bg-amber-50/70 border border-amber-300 rounded-xl px-5 py-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="px-2 py-0.5 rounded-md bg-white border border-amber-200 font-semibold text-slate-800 uppercase">
                            {rep?.name ?? first.rep_id}
                          </span>
                          <span className="font-bold text-slate-900 text-sm inline-flex items-center gap-1.5">
                            <Layers className="w-4 h-4 text-amber-700" />
                            Unplanned Camp Cluster ({clusterCalls.length} calls at same GPS)
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-amber-200/70 text-amber-950 font-semibold">
                            Review
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {first.zone} · ({first.arrival_gps.lat.toFixed(4)}, {first.arrival_gps.lng.toFixed(4)}) · Confirming as camp tags all {clusterCalls.length} calls and reclassifies them to Clean.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setClusterExpandedMap((prev) => ({
                              ...prev,
                              [clusterKey]: !prev[clusterKey],
                            }))
                          }
                          className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-full cursor-pointer"
                        >
                          {isExpanded ? 'Hide Calls' : `View ${clusterCalls.length} Calls`}
                        </button>
                        {hasPending && (
                          <button
                            type="button"
                            onClick={() => onConfirmUnplannedCamp(clusterKey, clusterCalls)}
                            className="px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-full cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            Confirm as camp
                          </button>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="bg-white border border-amber-200 rounded-lg divide-y divide-slate-100">
                        {clusterCalls.map((cv) => {
                          const dur = Math.round((cv.departure_ts - cv.arrival_ts) / 1000);
                          return (
                            <div
                              key={cv.visit_id}
                              className="px-4 py-2.5 flex items-center justify-between text-xs"
                            >
                              <div>
                                <span className="font-semibold text-slate-900">
                                  {cv.doctor_name}
                                </span>
                                <span className="text-slate-500 ml-2">{cv.entity_name}</span>
                              </div>
                              <div className="flex items-center gap-4">
                                <span className="font-mono-tabular text-slate-600">
                                  {formatTime(cv.arrival_ts)} · {formatDuration(dur)} · ₹{cv.pob_amount.toLocaleString('en-IN')}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onInspectVisit(cv)}
                                  className="text-blue-600 font-medium hover:underline cursor-pointer"
                                >
                                  Inspect
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Individual Review Cards (matching reference screenshot) */}
              {individualReviewVisits.map((v) => {
                const rep = repMap.get(v.rep_id);
                const dur = Math.round((v.departure_ts - v.arrival_ts) / 1000);
                const isPending = v.status === 'COMPLETED';
                return (
                  <div
                    key={v.visit_id}
                    className="bg-amber-50/45 border border-amber-200 rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      {/* Line 1: Rep chip + Doctor Name + Timestamp + Bucket */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-semibold text-slate-700 uppercase">
                          {rep?.name ?? v.rep_id}
                        </span>
                        <span className="font-bold text-slate-900 text-sm">
                          {v.doctor_name}
                        </span>
                        <span className="font-mono-tabular px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                          {v.date} · {formatTime(v.arrival_ts)} · {formatDuration(dur)}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-semibold inline-flex items-center gap-1">
                          <Flag className="w-3 h-3" />
                          Review
                        </span>
                      </div>

                      {/* Line 2: Clinic & POB */}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          {v.entity_name}
                        </span>
                        <span className="font-mono-tabular text-slate-700">
                          POB ₹{v.pob_amount.toLocaleString('en-IN')} · {v.samples_delivered} samples
                        </span>
                      </div>

                      {/* Line 3: Plain reason chip */}
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        {v.flag_reasons.map((reason, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 bg-white border border-amber-300 rounded-md text-xs font-medium text-amber-950"
                          >
                            {reason}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Right Action Buttons: Inspect, Approve, Reject */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onInspectVisit(v)}
                        className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-full cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </button>
                      {isPending ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onApproveSingle(v.visit_id)}
                            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-full cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => onRejectVisit(v)}
                            className="px-4 py-2 text-xs font-semibold text-red-600 bg-white border border-red-200 hover:bg-red-50 rounded-full cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <X className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className="px-3 py-1.5 text-xs font-semibold rounded-full bg-white border border-slate-200 text-slate-700">
                          {v.status}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 3. SUSPICIOUS BUCKET (Expanded by default, red accent, NO batch action) */}
      {showSuspicious && suspiciousVisits.length > 0 && (
        <section className="bg-white border border-red-200 rounded-2xl p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-red-100">
            <button
              type="button"
              onClick={() => setSuspiciousExpanded((prev) => !prev)}
              className="flex items-center gap-3 text-left cursor-pointer"
              aria-expanded={suspiciousExpanded}
            >
              <span className="p-1 rounded-lg bg-red-50 text-red-600">
                {suspiciousExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-red-950">Suspicious</span>
                  <span className="font-mono-tabular text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                    {suspiciousVisits.length} records
                  </span>
                </div>
                <p className="text-xs text-red-700 mt-0.5">
                  Hard flags · Open photo proof &amp; pick an override reason code to approve
                </p>
              </div>
            </button>

            <span className="text-xs font-semibold text-red-700 inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 rounded-full border border-red-200">
              <ShieldAlert className="w-3.5 h-3.5" />
              Batch action disabled
            </span>
          </div>

          {suspiciousExpanded && (
            <div className="mt-4 space-y-3">
              {suspiciousVisits.map((v) => {
                const rep = repMap.get(v.rep_id);
                const dur = Math.round((v.departure_ts - v.arrival_ts) / 1000);
                const isPending = v.status === 'COMPLETED';
                return (
                  <div
                    key={v.visit_id}
                    className="bg-red-50/45 border border-red-200 rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      {/* Line 1: Rep chip + Doctor Name + Timestamp + Suspicious badge */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded-md bg-white border border-red-200 font-semibold text-slate-800 uppercase">
                          {rep?.name ?? v.rep_id}
                        </span>
                        <span className="font-bold text-slate-900 text-sm">
                          {v.doctor_name}
                        </span>
                        <span className="font-mono-tabular px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                          {v.date} · {formatTime(v.arrival_ts)} · {formatDuration(dur)}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-800 font-semibold inline-flex items-center gap-1">
                          <AlertOctagon className="w-3 h-3" />
                          Suspicious
                        </span>
                      </div>

                      {/* Line 2: Clinic & POB */}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          {v.entity_name}
                        </span>
                        <span className="font-mono-tabular text-slate-700">
                          POB ₹{v.pob_amount.toLocaleString('en-IN')}
                        </span>
                      </div>

                      {/* Line 3: Hard Flag Reason */}
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        {v.flag_reasons.map((reason, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 bg-white border border-red-300 rounded-md text-xs font-semibold text-red-800"
                          >
                            {reason}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Right Action Buttons: Inspect & Decide (no blind 1-click approve!), Reject */}
                    <div className="flex items-center gap-2 shrink-0">
                      {isPending ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onInspectVisit(v)}
                            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-full cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Inspect &amp; Decide
                          </button>
                          <button
                            type="button"
                            onClick={() => onRejectVisit(v)}
                            className="px-4 py-2 text-xs font-semibold text-red-600 bg-white border border-red-200 hover:bg-red-50 rounded-full cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <X className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onInspectVisit(v)}
                          className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-full cursor-pointer"
                        >
                          {v.status}
                          {v.override_reason_code ? ` · ${v.override_reason_code}` : ''}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Footer Audit Note */}
      <footer className="pt-1 pb-4 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2 px-1">
        <span>
          Every bucket decision — including batch-approved Clean calls — writes its flag_reasons and bucket label to the Corporate Admin audit trail.
        </span>
        <span className="font-mono-tabular">Deterministic v1</span>
      </footer>
    </div>
  );
};
