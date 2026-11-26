import React, { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Plus } from 'lucide-react';
import { CURRENT_RSM, TODAY_DATE } from '../data/mockDataset';
import { CampTag } from '../types/triage';

interface CampPlannerProps {
  camps: CampTag[];
  onCreateCamp: (camp: CampTag) => void;
}

const LOCATION_PRESETS = [
  { label: 'Thane Civic Health Camp Ground', lat: 19.1972, lng: 72.9635 },
  { label: 'Ghatkopar East Community Hall', lat: 19.0861, lng: 72.9082 },
  { label: 'Dadar Shivaji Park Medical Tent', lat: 19.0279, lng: 72.8397 },
  { label: 'Bandra Reclamation Health Drive', lat: 19.0513, lng: 72.8224 },
];

export const CampPlanner: React.FC<CampPlannerProps> = ({ camps, onCreateCamp }) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(TODAY_DATE);
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const preset = LOCATION_PRESETS[selectedPresetIdx] ?? LOCATION_PRESETS[0];
    const camp: CampTag = {
      camp_id: `camp-${Date.now().toString().slice(-5)}`,
      title: title.trim() || `${preset.label} Screening Camp`,
      location_gps: { lat: preset.lat, lng: preset.lng },
      date,
      approved_by: CURRENT_RSM.name,
      status: 'PLANNED',
      created_at: new Date().toISOString(),
    };
    onCreateCamp(camp);
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Module 4 · Camp Whitelist &amp; Modifier 11 Registry
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          RSM-approved camp tags (location + date) suppress Rules 3 &amp; 5 and lower Rule 6&apos;s duration floor to 30 seconds.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Planned Camp Form */}
        <section className="bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">
            Register Planned Camp Tag
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label htmlFor="camp-title" className="block font-medium text-slate-700 mb-1">
                Camp Name / Event Title
              </label>
              <input
                id="camp-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Ghatkopar Community Outreach Camp"
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="camp-date" className="block font-medium text-slate-700 mb-1">
                Camp Date
              </label>
              <input
                id="camp-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 font-mono-tabular border border-slate-300 rounded-md text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="camp-loc" className="block font-medium text-slate-700 mb-1">
                Location Coordinates
              </label>
              <select
                id="camp-loc"
                value={selectedPresetIdx}
                onChange={(e) => setSelectedPresetIdx(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-slate-900"
              >
                {LOCATION_PRESETS.map((loc, idx) => (
                  <option key={loc.label} value={idx}>
                    {loc.label} ({loc.lat.toFixed(4)}, {loc.lng.toFixed(4)})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Approve Camp Whitelist Tag
            </button>
          </form>
        </section>

        {/* Active & Retroactive Camps Table */}
        <section className="lg:col-span-2 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              pharma_hrms_camps ({camps.length})
            </h2>
            <span className="text-xs text-slate-500">
              Planned &amp; Retroactively Confirmed
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4">Camp ID &amp; Title</th>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Location GPS</th>
                  <th className="py-2.5 px-4">Approved By</th>
                  <th className="py-2.5 px-4">Origin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {camps.map((c) => (
                  <tr key={c.camp_id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{c.title}</div>
                      <div className="font-mono-tabular text-slate-500">{c.camp_id}</div>
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-slate-700 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {c.date}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-slate-600 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {c.location_gps.lat.toFixed(4)}, {c.location_gps.lng.toFixed(4)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                      {c.approved_by}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-medium ${
                          c.status === 'RETROACTIVE_CONFIRMED'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {c.status === 'RETROACTIVE_CONFIRMED'
                          ? 'Retroactive Confirm'
                          : 'Planned'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
