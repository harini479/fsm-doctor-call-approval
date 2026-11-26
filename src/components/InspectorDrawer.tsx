import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  ShieldAlert,
  X,
} from 'lucide-react';
import { computeNoteHash, formatDuration, formatTime } from '../engine/triageEngine';
import {
  BusinessExecutive,
  ClinicDoctorMaster,
  FieldVisit,
  OVERRIDE_REASON_CODES,
  OverrideReasonCode,
  RepBaseline,
  ZoneBaseline,
} from '../types/triage';

interface InspectorDrawerProps {
  visit: FieldVisit | null;
  clinic?: ClinicDoctorMaster;
  rep?: BusinessExecutive;
  repBaseline?: RepBaseline;
  zoneBaseline?: ZoneBaseline;
  onClose: () => void;
  onApprove: (visitId: string, overrideReasonCode?: OverrideReasonCode) => void;
  onReject: (visit: FieldVisit) => void;
}

export const InspectorDrawer: React.FC<InspectorDrawerProps> = ({
  visit,
  clinic,
  rep,
  repBaseline,
  zoneBaseline,
  onClose,
  onApprove,
  onReject,
}) => {
  const [reasonCode, setReasonCode] = useState<OverrideReasonCode | ''>('');
  const [imgErrorArrival, setImgErrorArrival] = useState(false);
  const [imgErrorExit, setImgErrorExit] = useState(false);

  useEffect(() => {
    setReasonCode('');
    setImgErrorArrival(false);
    setImgErrorExit(false);
  }, [visit?.visit_id]);

  if (!visit) return null;

  const durationSec = Math.max(0, Math.round((visit.departure_ts - visit.arrival_ts) / 1000));
  const isPending = visit.status === 'COMPLETED';
  const isSuspicious = visit.risk_bucket === 'suspicious';
  const activeBaseline = visit.used_zone_fallback ? zoneBaseline : repBaseline;
  const noteHash = computeNoteHash(visit.call_notes);

  // Geofence radar plot projection (meters relative to registered clinic GPS)
  const distM = visit.geofence_distance_m ?? 0;
  const dLatM = clinic ? (visit.arrival_gps.lat - clinic.registered_gps.lat) * 111320 : 0;
  const dLngM = clinic
    ? (visit.arrival_gps.lng - clinic.registered_gps.lng) *
      111320 *
      Math.cos((clinic.registered_gps.lat * Math.PI) / 180)
    : 0;
  const maxPlotM = Math.max(400, distM + 80);
  const scalePx = 56 / maxPlotM; // 300m ring fits comfortably
  const ringRadiusPx = Math.max(12, 300 * scalePx);
  const arrivalX = 80 + dLngM * scalePx;
  const arrivalY = 80 - dLatM * scalePx;

  const bucketColor =
    visit.risk_bucket === 'suspicious'
      ? 'text-red-700 bg-red-50 border-red-200'
      : visit.risk_bucket === 'review'
      ? 'text-amber-800 bg-amber-50 border-amber-200'
      : 'text-emerald-700 bg-emerald-50 border-emerald-200';

  const bucketLabel =
    visit.risk_bucket === 'suspicious'
      ? 'Suspicious'
      : visit.risk_bucket === 'review'
      ? 'Review'
      : 'Clean';

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-950/35" role="dialog" aria-modal="true">
      <div className="w-full max-w-2xl bg-white h-full border-l border-slate-200 shadow-xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 text-xs text-slate-500">
              <span className="font-mono-tabular font-medium text-slate-700">{visit.visit_id}</span>
              <span aria-hidden="true">·</span>
              <span>{visit.date}</span>
              <span aria-hidden="true">·</span>
              <span className={`px-2 py-0.5 font-medium border rounded ${bucketColor}`}>
                {bucketLabel}
              </span>
              {visit.camp_tag_id && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-blue-700 font-medium">Camp Tagged ({visit.camp_tag_id})</span>
                </>
              )}
            </div>
            <h2 className="text-lg font-semibold text-slate-900 mt-1">
              {visit.doctor_name}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {visit.entity_name} · {visit.doctor_category} · Rep: {rep?.name ?? visit.rep_id} ({rep?.zone ?? visit.zone})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector drawer"
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Deterministic Rule Evaluation */}
          <section>
            <h3 className="text-xs font-semibold text-slate-700 mb-2.5 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-slate-500" />
              Deterministic Triage Assessment
            </h3>
            {visit.flag_details.length === 0 ? (
              <div className="flex items-center gap-2.5 px-3.5 py-3 bg-emerald-50/70 border border-emerald-200 rounded-md text-xs text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  All 9 deterministic rules passed cleanly.
                  {visit.camp_tag_id ? ' Modifier 11 (Camp exemption) active.' : ''}
                  {visit.used_zone_fallback ? ' Modifier 10 (Zone baseline fallback) active.' : ''}
                </span>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-md overflow-hidden">
                {visit.flag_details.map((f, idx) => (
                  <div
                    key={idx}
                    className={`px-3.5 py-2.5 flex items-start justify-between gap-4 text-xs ${
                      f.type === 'Hard' ? 'bg-red-50/60' : 'bg-amber-50/50'
                    }`}
                  >
                    <div>
                      <div className="font-medium text-slate-900">{f.reason}</div>
                      {f.modifierApplied && (
                        <div className="text-slate-500 mt-0.5">{f.modifierApplied}</div>
                      )}
                    </div>
                    <span
                      className={`shrink-0 font-mono-tabular font-medium px-2 py-0.5 rounded border ${
                        f.type === 'Hard'
                          ? 'text-red-700 bg-white border-red-200'
                          : 'text-amber-800 bg-white border-amber-200'
                      }`}
                    >
                      {f.type} Flag
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Photo Proof Pair (Module 7) */}
          <section>
            <h3 className="text-xs font-semibold text-slate-700 mb-2.5 flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-slate-500" />
              Arrival & Exit Proof Photos
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Arrival Photo */}
              <div className="border border-slate-200 rounded-md overflow-hidden bg-slate-50">
                <div className="px-3 py-1.5 bg-white border-b border-slate-200 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">Arrival Proof</span>
                  <span className="font-mono-tabular text-slate-500">{formatTime(visit.arrival_ts)}</span>
                </div>
                {visit.arrival_photo && !imgErrorArrival ? (
                  <img
                    src={visit.arrival_photo}
                    alt={`Arrival proof at ${visit.entity_name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrorArrival(true)}
                    className="w-full h-44 object-cover"
                  />
                ) : (
                  <div className="h-44 flex flex-col items-center justify-center p-4 text-center bg-red-50 text-red-700">
                    <AlertTriangle className="w-6 h-6 mb-1.5" />
                    <div className="text-xs font-semibold">Arrival Photo Missing</div>
                    <div className="text-xs text-red-600 mt-0.5">Rule 1 Hard Flag · Proof null</div>
                  </div>
                )}
              </div>

              {/* Exit Photo */}
              <div className="border border-slate-200 rounded-md overflow-hidden bg-slate-50">
                <div className="px-3 py-1.5 bg-white border-b border-slate-200 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">Exit Proof</span>
                  <span className="font-mono-tabular text-slate-500">{formatTime(visit.departure_ts)}</span>
                </div>
                {visit.exit_photo && !imgErrorExit ? (
                  <img
                    src={visit.exit_photo}
                    alt={`Exit proof at ${visit.entity_name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrorExit(true)}
                    className="w-full h-44 object-cover"
                  />
                ) : (
                  <div className="h-44 flex flex-col items-center justify-center p-4 text-center bg-red-50 text-red-700">
                    <AlertTriangle className="w-6 h-6 mb-1.5" />
                    <div className="text-xs font-semibold">Exit Photo Missing</div>
                    <div className="text-xs text-red-600 mt-0.5">Rule 1 Hard Flag · exit_photo = null</div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* GPS Geofence & Telemetry */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded-md p-4 bg-white">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  Geofence & Coordinates
                </h4>
                <span
                  className={`font-mono-tabular text-xs font-semibold ${
                    distM > 300 ? 'text-red-600' : 'text-emerald-700'
                  }`}
                >
                  {distM}m offset
                </span>
              </div>
              <div className="flex items-center gap-4">
                <svg
                  viewBox="0 0 160 160"
                  className="w-28 h-28 shrink-0 bg-slate-50 border border-slate-200 rounded"
                  aria-label="Geofence perimeter radar"
                >
                  {/* 300m boundary circle */}
                  <circle
                    cx="80"
                    cy="80"
                    r={ringRadiusPx}
                    fill={distM > 300 ? 'rgba(220,38,38,0.06)' : 'rgba(22,163,74,0.07)'}
                    stroke={distM > 300 ? '#DC2626' : '#16A34A'}
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                  {/* Clinic Registered Center */}
                  <circle cx="80" cy="80" r="3.5" fill="#0F172A" />
                  {/* Line from clinic to arrival */}
                  <line
                    x1="80"
                    y1="80"
                    x2={Math.max(8, Math.min(152, arrivalX))}
                    y2={Math.max(8, Math.min(152, arrivalY))}
                    stroke={distM > 300 ? '#DC2626' : '#2563EB'}
                    strokeWidth="1.2"
                  />
                  {/* Arrival Pin */}
                  <circle
                    cx={Math.max(8, Math.min(152, arrivalX))}
                    cy={Math.max(8, Math.min(152, arrivalY))}
                    r="4"
                    fill={distM > 300 ? '#DC2626' : '#2563EB'}
                  />
                </svg>
                <div className="text-xs space-y-1.5 text-slate-600 min-w-0">
                  <div>
                    <div className="text-slate-400">Clinic Master GPS</div>
                    <div className="font-mono-tabular text-slate-800 truncate">
                      {clinic
                        ? `${clinic.registered_gps.lat.toFixed(5)}, ${clinic.registered_gps.lng.toFixed(5)}`
                        : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Arrival GPS</div>
                    <div className="font-mono-tabular text-slate-800 truncate">
                      {visit.arrival_gps.lat.toFixed(5)}, {visit.arrival_gps.lng.toFixed(5)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Entity ID (Mod 12)</div>
                    <div className="font-mono-tabular text-slate-800 truncate">
                      {visit.clinic_entity_id}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Duration, Travel & POB Baseline */}
            <div className="border border-slate-200 rounded-md p-4 bg-white space-y-2.5 text-xs">
              <h4 className="font-semibold text-slate-700 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-500" />
                Time, Travel & POB Telemetry
              </h4>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Visit Window</span>
                <span className="font-mono-tabular text-slate-900">
                  {formatTime(visit.arrival_ts)} – {formatTime(visit.departure_ts)} ({formatDuration(durationSec)})
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Implied Travel Speed</span>
                <span
                  className={`font-mono-tabular ${
                    (visit.implied_speed_kmh ?? 0) > 80 ? 'text-red-600 font-semibold' : 'text-slate-900'
                  }`}
                >
                  {visit.implied_speed_kmh != null ? `${visit.implied_speed_kmh} km/h` : 'First call / N/A'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">POB / Samples</span>
                <span className="font-mono-tabular text-slate-900">
                  ₹{visit.pob_amount.toLocaleString('en-IN')} · {visit.samples_delivered} samples
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">
                  {visit.used_zone_fallback ? 'Zone Baseline (Mod 10)' : 'Rep 30d Baseline'}
                </span>
                <span className="font-mono-tabular text-slate-700">
                  {activeBaseline
                    ? `μ ₹${activeBaseline.trailing_mean.toLocaleString('en-IN')} · σ ₹${activeBaseline.trailing_stddev.toLocaleString('en-IN')}`
                    : '—'}
                </span>
              </div>
            </div>
          </section>

          {/* Call Notes & Hash */}
          <section className="border border-slate-200 rounded-md p-4 bg-white">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-slate-500" />
                Call Notes (Hash-checked only, no AI read)
              </h4>
              <span className="font-mono-tabular text-xs text-slate-400">
                fnv1a: {noteHash}
              </span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{visit.call_notes}</p>
          </section>

          {/* Existing Decision Summary if already processed */}
          {!isPending && (
            <section className="border border-slate-200 rounded-md p-4 bg-slate-50 text-xs space-y-1">
              <div className="font-semibold text-slate-900">
                Decision Recorded: {visit.status}
              </div>
              <div className="text-slate-600">
                Approver: {visit.approver_id} · Mode: {visit.approval_mode}
                {visit.override_reason_code ? ` · Reason Code: ${visit.override_reason_code}` : ''}
              </div>
              {visit.coaching_note && (
                <div className="text-slate-700 pt-1">
                  Coaching note: “{visit.coaching_note}”
                </div>
              )}
            </section>
          )}
        </div>

        {/* Action Footer */}
        {isPending && (
          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 space-y-3">
            {isSuspicious && (
              <div>
                <label
                  htmlFor="suspicious-override-select"
                  className="block text-xs font-semibold text-red-700 mb-1.5"
                >
                  Mandatory Override Reason Code (required to approve Suspicious call)
                </label>
                <select
                  id="suspicious-override-select"
                  value={reasonCode}
                  onChange={(e) => setReasonCode(e.target.value as OverrideReasonCode | '')}
                  className="w-full px-3 py-2 text-sm bg-white border border-red-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600"
                >
                  <option value="">Select auditable override reason code...</option>
                  {OVERRIDE_REASON_CODES.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onReject(visit)}
                className="px-4 py-2 text-xs font-semibold text-red-700 bg-white border border-red-300 hover:bg-red-50 rounded-md cursor-pointer"
              >
                Reject with Coaching Note
              </button>

              <button
                type="button"
                disabled={isSuspicious && !reasonCode}
                onClick={() =>
                  onApprove(visit.visit_id, isSuspicious ? (reasonCode as OverrideReasonCode) : undefined)
                }
                className={`px-5 py-2 text-xs font-semibold rounded-md transition-colors ${
                  isSuspicious && !reasonCode
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : isSuspicious
                    ? 'bg-red-600 text-white hover:bg-red-700 cursor-pointer'
                    : 'bg-blue-700 text-white hover:bg-blue-800 cursor-pointer'
                }`}
              >
                {isSuspicious ? 'Approve with Reason Code' : 'Approve Call'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
