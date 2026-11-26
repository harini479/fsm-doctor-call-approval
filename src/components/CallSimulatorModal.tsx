import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { PHOTO_CAMP, PHOTO_CLINIC, PHOTO_HOSPITAL, TODAY_DATE } from '../data/mockDataset';
import {
  BusinessExecutive,
  CampTag,
  ClinicDoctorMaster,
  FieldVisit,
} from '../types/triage';

interface CallSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  reps: BusinessExecutive[];
  clinics: ClinicDoctorMaster[];
  camps: CampTag[];
  onSubmitNewCall: (visit: FieldVisit) => void;
}

type PresetType =
  | 'clean_normal'
  | 'hard_missing_exit'
  | 'hard_geofence_450m'
  | 'soft_short_90s'
  | 'soft_pob_spike'
  | 'soft_zero_pob_samples'
  | 'clean_camp_call';

export const CallSimulatorModal: React.FC<CallSimulatorModalProps> = ({
  isOpen,
  onClose,
  reps,
  clinics,
  camps,
  onSubmitNewCall,
}) => {
  const selectableClinics = useMemo(
    () => clinics.filter((c) => !c.id.startsWith('cl-pcamp-') && !c.id.startsWith('cl-ucamp-')),
    [clinics]
  );

  const [repId, setRepId] = useState(reps[0]?.id ?? 'be-arjun');
  const [clinicId, setClinicId] = useState(selectableClinics[0]?.id ?? 'cl-carewell');
  const [preset, setPreset] = useState<PresetType>('clean_normal');
  const [durationSec, setDurationSec] = useState(660); // 11 min
  const [pobAmount, setPobAmount] = useState(1750);
  const [samplesDelivered, setSamplesDelivered] = useState(2);
  const [geofenceOffsetM, setGeofenceOffsetM] = useState(25);
  const [includeExitPhoto, setIncludeExitPhoto] = useState(true);
  const [campTagId, setCampTagId] = useState<string>('');
  const [notes, setNotes] = useState(
    'Reviewed prescription adherence and left updated clinical dosing reference card.'
  );

  if (!isOpen) return null;

  const todayCamps = camps.filter((c) => c.date === TODAY_DATE);

  const applyPreset = (p: PresetType) => {
    setPreset(p);
    if (p === 'clean_normal') {
      setDurationSec(660);
      setPobAmount(1750);
      setSamplesDelivered(2);
      setGeofenceOffsetM(20);
      setIncludeExitPhoto(true);
      setCampTagId('');
    } else if (p === 'hard_missing_exit') {
      setDurationSec(540);
      setPobAmount(1600);
      setSamplesDelivered(1);
      setGeofenceOffsetM(15);
      setIncludeExitPhoto(false);
      setCampTagId('');
    } else if (p === 'hard_geofence_450m') {
      setDurationSec(600);
      setPobAmount(1700);
      setSamplesDelivered(2);
      setGeofenceOffsetM(450);
      setIncludeExitPhoto(true);
      setCampTagId('');
    } else if (p === 'soft_short_90s') {
      setDurationSec(90);
      setPobAmount(1500);
      setSamplesDelivered(1);
      setGeofenceOffsetM(20);
      setIncludeExitPhoto(true);
      setCampTagId('');
    } else if (p === 'soft_pob_spike') {
      setDurationSec(720);
      setPobAmount(8200);
      setSamplesDelivered(3);
      setGeofenceOffsetM(15);
      setIncludeExitPhoto(true);
      setCampTagId('');
    } else if (p === 'soft_zero_pob_samples') {
      setDurationSec(540);
      setPobAmount(0);
      setSamplesDelivered(4);
      setGeofenceOffsetM(18);
      setIncludeExitPhoto(true);
      setCampTagId('');
    } else if (p === 'clean_camp_call') {
      setDurationSec(95);
      setPobAmount(1400);
      setSamplesDelivered(2);
      setGeofenceOffsetM(10);
      setIncludeExitPhoto(true);
      setCampTagId(todayCamps[0]?.camp_id ?? '');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clinic = clinics.find((c) => c.id === clinicId) ?? clinics[0];
    const rep = reps.find((r) => r.id === repId) ?? reps[0];

    // Convert geofenceOffsetM northward into latitude degrees (~111,320 m/deg)
    const latOffset = geofenceOffsetM / 111320;
    const activeCamp = camps.find((c) => c.camp_id === campTagId);
    const arrivalGps = activeCamp
      ? { lat: activeCamp.location_gps.lat + 0.00002, lng: activeCamp.location_gps.lng + 0.00002 }
      : { lat: clinic.registered_gps.lat + latOffset, lng: clinic.registered_gps.lng };

    const now = new Date(2026, 10, 25, 17, 15, 0).getTime() + Math.floor(Math.random() * 900000);
    const arrivalTs = now - durationSec * 1000;
    const departureTs = now;

    const photo = activeCamp
      ? PHOTO_CAMP
      : clinic.entity_id === 'ent-apollo-hosp'
      ? PHOTO_HOSPITAL
      : PHOTO_CLINIC;

    const newVisit: FieldVisit = {
      visit_id: `VIS-SIM-${Math.floor(1000 + Math.random() * 8999)}`,
      rep_id: rep.id,
      clinic_id: clinic.id,
      clinic_entity_id: clinic.entity_id,
      doctor_name: clinic.doctor_name,
      doctor_category: clinic.doctor_category,
      entity_name: clinic.entity_name,
      zone: clinic.zone,
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: arrivalGps,
      arrival_ts: arrivalTs,
      departure_ts: departureTs,
      arrival_photo: photo,
      exit_photo: includeExitPhoto ? photo : null,
      pob_amount: Number(pobAmount),
      samples_delivered: Number(samplesDelivered),
      call_notes: notes.trim() || 'Routine detailing visit.',
      camp_tag_id: campTagId || null,
      risk_bucket: 'clean',
      flag_reasons: [],
      flag_details: [],
      approver_id: null,
      approval_ts: null,
      override_reason_code: null,
      coaching_note: null,
    };

    onSubmitNewCall(newVisit);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sim-modal-title"
    >
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 id="sim-modal-title" className="text-base font-semibold text-slate-900">
              Simulate Module 6 Field Call Completion
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Transitions call to COMPLETED and immediately runs deterministic triage scoring.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close simulator"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {/* Quick Presets */}
          <div>
            <div className="font-medium text-slate-700 mb-1.5">Quick Test Presets</div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'clean_normal', label: 'Clean Call' },
                  { id: 'hard_missing_exit', label: 'Missing Exit Photo' },
                  { id: 'hard_geofence_450m', label: 'Geofence 450m' },
                  { id: 'soft_short_90s', label: 'Short 90s' },
                  { id: 'soft_pob_spike', label: 'POB Spike ₹8,200' },
                  { id: 'soft_zero_pob_samples', label: '₹0 POB + Samples' },
                  { id: 'clean_camp_call', label: 'Camp Floor 95s' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => applyPreset(item.id)}
                  className={`px-2.5 py-1 rounded border font-medium cursor-pointer ${
                    preset === item.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="sim-rep" className="block font-medium text-slate-700 mb-1">
                Business Executive
              </label>
              <select
                id="sim-rep"
                value={repId}
                onChange={(e) => setRepId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-slate-900"
              >
                {reps.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.zone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sim-clinic" className="block font-medium text-slate-700 mb-1">
                Clinic / Doctor (Module 9)
              </label>
              <select
                id="sim-clinic"
                value={clinicId}
                onChange={(e) => setClinicId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-slate-900"
              >
                {selectableClinics.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.doctor_name} · {c.entity_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="sim-dur" className="block font-medium text-slate-700 mb-1">
                Duration (sec)
              </label>
              <input
                id="sim-dur"
                type="number"
                min={10}
                max={7200}
                value={durationSec}
                onChange={(e) => setDurationSec(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 font-mono-tabular border border-slate-300 rounded-md"
              />
            </div>

            <div>
              <label htmlFor="sim-geo" className="block font-medium text-slate-700 mb-1">
                GPS Offset (m)
              </label>
              <input
                id="sim-geo"
                type="number"
                min={0}
                max={5000}
                value={geofenceOffsetM}
                onChange={(e) => setGeofenceOffsetM(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 font-mono-tabular border border-slate-300 rounded-md"
              />
            </div>

            <div>
              <label htmlFor="sim-pob" className="block font-medium text-slate-700 mb-1">
                POB (₹)
              </label>
              <input
                id="sim-pob"
                type="number"
                min={0}
                step={50}
                value={pobAmount}
                onChange={(e) => setPobAmount(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 font-mono-tabular border border-slate-300 rounded-md"
              />
            </div>

            <div>
              <label htmlFor="sim-smp" className="block font-medium text-slate-700 mb-1">
                Samples
              </label>
              <input
                id="sim-smp"
                type="number"
                min={0}
                max={20}
                value={samplesDelivered}
                onChange={(e) => setSamplesDelivered(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 font-mono-tabular border border-slate-300 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <label htmlFor="sim-camp" className="block font-medium text-slate-700 mb-1">
                Camp Tag (Modifier 11)
              </label>
              <select
                id="sim-camp"
                value={campTagId}
                onChange={(e) => setCampTagId(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-300 rounded-md bg-white text-slate-900"
              >
                <option value="">None (Standard clinic call)</option>
                {todayCamps.map((c) => (
                  <option key={c.camp_id} value={c.camp_id}>
                    {c.title} ({c.camp_id})
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 pt-4 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeExitPhoto}
                onChange={(e) => setIncludeExitPhoto(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span className="font-medium text-slate-700">
                Include Exit Proof Photo (uncheck to trip Rule 1)
              </span>
            </label>
          </div>

          <div>
            <label htmlFor="sim-notes" className="block font-medium text-slate-700 mb-1">
              Call Notes
            </label>
            <textarea
              id="sim-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer"
            >
              Complete Call &amp; Score
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
