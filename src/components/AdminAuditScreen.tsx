import React, { useMemo, useState } from 'react';
import { Camera, FileCheck2, Search, X } from 'lucide-react';
import { formatTime } from '../engine/triageEngine';
import { AuditLogEntry } from '../types/triage';

interface AdminAuditScreenProps {
  auditLogs: AuditLogEntry[];
}

export const AdminAuditScreen: React.FC<AdminAuditScreenProps> = ({ auditLogs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<string>('ALL');
  const [lightboxEntry, setLightboxEntry] = useState<AuditLogEntry | null>(null);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return auditLogs.filter((entry) => {
      if (modeFilter !== 'ALL' && entry.approval_mode !== modeFilter) return false;
      if (!q) return true;
      return (
        entry.visit_id.toLowerCase().includes(q) ||
        entry.rep_name.toLowerCase().includes(q) ||
        entry.doctor_name.toLowerCase().includes(q) ||
        entry.entity_name.toLowerCase().includes(q) ||
        (entry.override_reason_code ?? '').toLowerCase().includes(q) ||
        entry.flag_reasons.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [auditLogs, searchQuery, modeFilter]);

  const counts = useMemo(() => {
    return {
      total: auditLogs.length,
      batch: auditLogs.filter((l) => l.approval_mode === 'BATCH_CLEAN').length,
      overrides: auditLogs.filter((l) => l.approval_mode === 'SUSPICIOUS_OVERRIDE').length,
      rejected: auditLogs.filter((l) => l.decision === 'REJECTED').length,
    };
  }, [auditLogs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Corporate Admin · Reason-Coded Audit Trail
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Every approval — including batch-approved Clean calls and Suspicious overrides — writes bucket_label, flag_reasons, and proof snapshots here (Module 2).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 font-mono-tabular">
          <span>Records: {counts.total}</span>
          <span aria-hidden="true">·</span>
          <span>Batch Clean: {counts.batch}</span>
          <span aria-hidden="true">·</span>
          <span className="text-red-700">Suspicious Overrides: {counts.overrides}</span>
          <span aria-hidden="true">·</span>
          <span>Rejected: {counts.rejected}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search visit ID, rep, doctor, override code, or rule..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-md px-3 py-1.5">
          <label htmlFor="audit-mode-filter" className="text-xs font-medium text-slate-500">
            Decision Mode
          </label>
          <select
            id="audit-mode-filter"
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="text-xs font-medium text-slate-900 bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Modes</option>
            <option value="BATCH_CLEAN">Batch Clean</option>
            <option value="INDIVIDUAL_REVIEW">Individual Review</option>
            <option value="SUSPICIOUS_OVERRIDE">Suspicious Override</option>
            <option value="RETROACTIVE_CAMP">Retroactive Camp Confirm</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Audit Ledger Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-4">Timestamp &amp; Visit</th>
                <th className="py-2.5 px-4">Rep &amp; Doctor</th>
                <th className="py-2.5 px-4">Bucket</th>
                <th className="py-2.5 px-4">Decision &amp; Mode</th>
                <th className="py-2.5 px-4">Reason Code / Flag Reasons</th>
                <th className="py-2.5 px-4 text-right">Proof</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredLogs.map((entry) => {
                const bucketStyle =
                  entry.bucket_label === 'suspicious'
                    ? 'text-red-700 bg-red-50 border-red-200'
                    : entry.bucket_label === 'review'
                    ? 'text-amber-800 bg-amber-50 border-amber-200'
                    : 'text-emerald-700 bg-emerald-50 border-emerald-200';
                return (
                  <tr key={entry.audit_id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <div className="font-mono-tabular font-medium text-slate-900">
                        {entry.date} · {formatTime(entry.approval_ts)}
                      </div>
                      <div className="font-mono-tabular text-slate-500">{entry.visit_id}</div>
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="font-medium text-slate-900">{entry.doctor_name}</div>
                      <div className="text-slate-500">
                        {entry.rep_name} · {entry.entity_name}
                      </div>
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 border rounded font-medium capitalize ${bucketStyle}`}>
                        {entry.bucket_label}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-800">{entry.decision}</div>
                      <div className="font-mono-tabular text-slate-500">{entry.approval_mode}</div>
                    </td>
                    <td className="py-2.5 px-4 max-w-md">
                      {entry.override_reason_code && (
                        <div className="font-semibold text-red-700 mb-0.5">
                          Override: {entry.override_reason_code}
                        </div>
                      )}
                      {entry.coaching_note && (
                        <div className="text-slate-700 mb-0.5">
                          Coaching: “{entry.coaching_note}”
                        </div>
                      )}
                      {entry.flag_reasons.length > 0 ? (
                        <div className="text-slate-600">{entry.flag_reasons.join(' | ')}</div>
                      ) : (
                        <div className="text-slate-400">No deterministic flags</div>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setLightboxEntry(entry)}
                        className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded cursor-pointer inline-flex items-center gap-1"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        Proof Lightbox
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No audit records match your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Module 2 Attendance & Visit Proof Lightbox */}
      {lightboxEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-slate-700" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Module 2 Proof Lightbox · {lightboxEntry.visit_id}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {lightboxEntry.rep_name} · {lightboxEntry.doctor_name} · Approver: {lightboxEntry.approver_id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxEntry(null)}
                aria-label="Close lightbox"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded overflow-hidden">
                  <div className="px-3 py-1.5 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-700">
                    Arrival Proof Photo
                  </div>
                  {lightboxEntry.arrival_photo ? (
                    <img
                      src={lightboxEntry.arrival_photo}
                      alt="Arrival proof"
                      referrerPolicy="no-referrer"
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="h-48 flex items-center justify-center bg-red-50 text-xs font-medium text-red-700">
                      Arrival photo null
                    </div>
                  )}
                </div>

                <div className="border border-slate-200 rounded overflow-hidden">
                  <div className="px-3 py-1.5 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-700">
                    Exit Proof Photo
                  </div>
                  {lightboxEntry.exit_photo ? (
                    <img
                      src={lightboxEntry.exit_photo}
                      alt="Exit proof"
                      referrerPolicy="no-referrer"
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="h-48 flex items-center justify-center bg-red-50 text-xs font-medium text-red-700">
                      Exit photo null
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-md p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Permanent Bucket Label</span>
                  <span className="font-mono-tabular font-semibold uppercase text-slate-900">
                    {lightboxEntry.bucket_label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Approval Mode</span>
                  <span className="font-mono-tabular text-slate-900">
                    {lightboxEntry.approval_mode}
                  </span>
                </div>
                {lightboxEntry.override_reason_code && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Override Reason Code</span>
                    <span className="font-semibold text-red-700">
                      {lightboxEntry.override_reason_code}
                    </span>
                  </div>
                )}
                <div className="pt-1 border-t border-slate-200">
                  <span className="text-slate-500 block mb-0.5">Recorded flag_reasons</span>
                  <span className="text-slate-800">
                    {lightboxEntry.flag_reasons.length > 0
                      ? lightboxEntry.flag_reasons.join(' · ')
                      : 'None (Clean call)'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
