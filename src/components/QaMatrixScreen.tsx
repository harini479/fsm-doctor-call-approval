import React from 'react';
import { CheckCircle2, Eye, RefreshCw } from 'lucide-react';
import { SCENARIO_MATRIX } from '../data/mockDataset';
import { FieldVisit } from '../types/triage';

interface QaMatrixScreenProps {
  visits: FieldVisit[];
  onInspectVisit: (visit: FieldVisit) => void;
  onResetDataset: () => void;
}

const RULES_REFERENCE = [
  { num: 1, name: 'Missing proof', fields: 'arrival_photo, exit_photo', threshold: 'Either is null', type: 'Hard', bucket: 'Suspicious' },
  { num: 2, name: 'Geofence deviation', fields: 'arrival_gps, clinic.registered_gps', threshold: 'Haversine distance > 300m', type: 'Hard', bucket: 'Suspicious' },
  { num: 3, name: 'Duplicate clinic-entity GPS', fields: 'arrival_gps, clinic.entity_id', threshold: 'Same GPS across unrelated entities same day (not camp-tagged); 3-4+ soft-routed to Review', type: 'Hard / Soft cluster', bucket: 'Suspicious / Review' },
  { num: 4, name: 'Travel infeasibility', fields: "consecutive calls' GPS & gap", threshold: 'Implied speed > 80 km/h', type: 'Hard', bucket: 'Suspicious' },
  { num: 5, name: 'Time-sequence overlap', fields: 'arrival_ts, prev departure_ts', threshold: 'arrival_ts < prev departure_ts', type: 'Hard', bucket: 'Suspicious' },
  { num: 6, name: 'Visit duration out of range', fields: 'arrival_ts, departure_ts', threshold: '< 2 min or > 90 min (30s camp floor via Mod 11)', type: 'Soft', bucket: 'Review' },
  { num: 7, name: 'POB anomaly', fields: 'POB, 30d mean/stddev or zone fallback', threshold: 'POB > mean + 2×stddev, or ₹0 with samples > 0', type: 'Soft', bucket: 'Review' },
  { num: 8, name: 'Call-note duplication', fields: 'call_notes text hash', threshold: 'Exact or near-duplicate from same rep within 7 days', type: 'Soft', bucket: 'Review' },
  { num: 9, name: 'Rep-level duration clustering', fields: '7-day duration distribution', threshold: 'Variance below threshold & mean within 20% of 2-min floor', type: 'Soft', bucket: 'Review' },
];

export const QaMatrixScreen: React.FC<QaMatrixScreenProps> = ({
  visits,
  onInspectVisit,
  onResetDataset,
}) => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            PRD Test Scenario Matrix &amp; Deterministic Rules Reference
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Live verification of all 16 PRD edge-case and rule scenarios computed directly by the deterministic engine.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDataset}
          className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset Demo Dataset
        </button>
      </div>

      {/* 16 Scenario Verification Matrix */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            16 Test Scenarios (Live Engine Evaluation)
          </h2>
          <span className="text-xs text-slate-500">
            Click Inspect on any scenario to view proof, GPS radar, and flag_reasons
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-4 w-10">#</th>
                <th className="py-2.5 px-4">Scenario &amp; Setup</th>
                <th className="py-2.5 px-4">Expected Bucket</th>
                <th className="py-2.5 px-4">Actual Engine Output</th>
                <th className="py-2.5 px-4">Live flag_reasons</th>
                <th className="py-2.5 px-4 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {SCENARIO_MATRIX.map((sc) => {
                const matchingVisits = visits.filter((v) => v.scenario_number === sc.number);
                const sampleVisit = matchingVisits[0];
                const actualBucket = sampleVisit?.risk_bucket ?? 'clean';
                const matchesExpected = actualBucket === sc.expectedBucket;
                const isRetroCampReclassified =
                  sc.number === 16 && actualBucket === 'clean' && Boolean(sampleVisit?.camp_tag_id);

                return (
                  <tr key={sc.number} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-mono-tabular font-semibold text-slate-500">
                      {sc.number}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-slate-900">
                        {sc.name}{' '}
                        <span className="font-normal text-slate-500">
                          · {sc.ruleOrModifier}
                          {matchingVisits.length > 1 ? ` (${matchingVisits.length} calls)` : ''}
                        </span>
                      </div>
                      <div className="text-slate-600 mt-0.5">{sc.setup}</div>
                    </td>
                    <td className="py-2.5 px-4 capitalize font-medium text-slate-700 whitespace-nowrap">
                      {sc.expectedBucket}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      {matchesExpected ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium capitalize">
                          <CheckCircle2 className="w-3 h-3" />
                          {actualBucket} (PASS)
                        </span>
                      ) : isRetroCampReclassified ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-medium capitalize">
                          <CheckCircle2 className="w-3 h-3" />
                          Clean (Confirmed Camp)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-medium capitalize">
                          {actualBucket}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 max-w-sm text-slate-600">
                      {sampleVisit && sampleVisit.flag_reasons.length > 0
                        ? sampleVisit.flag_reasons.join(' · ')
                        : sampleVisit?.camp_tag_id
                        ? `Camp-tagged (${sampleVisit.camp_tag_id}) · Modifier 11 active`
                        : sampleVisit?.used_zone_fallback
                        ? 'Zone fallback active (Modifier 10)'
                        : 'Clean · 0 flags'}
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      {sampleVisit && (
                        <button
                          type="button"
                          onClick={() => onInspectVisit(sampleVisit)}
                          className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded cursor-pointer inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Deterministic Rules Reference */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Deterministic Rules &amp; Modifiers Reference
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2.5 px-4 w-10">#</th>
                <th className="py-2.5 px-4">Rule</th>
                <th className="py-2.5 px-4">Fields Checked</th>
                <th className="py-2.5 px-4">Threshold / Logic</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4">Bucket</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {RULES_REFERENCE.map((r) => (
                <tr key={r.num} className="hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-mono-tabular text-slate-500">{r.num}</td>
                  <td className="py-2.5 px-4 font-medium text-slate-900">{r.name}</td>
                  <td className="py-2.5 px-4 font-mono-tabular text-slate-600">{r.fields}</td>
                  <td className="py-2.5 px-4 text-slate-700">{r.threshold}</td>
                  <td className="py-2.5 px-4 font-medium text-slate-800">{r.type}</td>
                  <td className="py-2.5 px-4 font-medium text-slate-800">{r.bucket}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
