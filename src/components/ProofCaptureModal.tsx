import React, { useEffect, useRef, useState } from 'react';
import { Camera, Check, MapPin, Upload, Video, X } from 'lucide-react';
import {
  PHOTO_CAMP,
  PHOTO_CLINIC,
  PHOTO_HOSPITAL,
  PHOTO_PHARMACY,
  TODAY_DATE,
} from '../data/mockDataset';
import {
  CampTag,
  ClinicDoctorMaster,
  FieldVisit,
} from '../types/triage';

interface ProofCaptureModalProps {
  visit: FieldVisit | null;
  isCreatingNew: boolean;
  repId: string;
  clinics: ClinicDoctorMaster[];
  camps: CampTag[];
  onClose: () => void;
  onCompleteVisit: (completedVisit: FieldVisit, isNew: boolean) => void;
}

const SAMPLE_PHOTOS = [
  { label: 'Clinic Exterior', url: PHOTO_CLINIC },
  { label: 'Hospital Lobby', url: PHOTO_HOSPITAL },
  { label: 'Pharmacy Counter', url: PHOTO_PHARMACY },
  { label: 'Medical Camp', url: PHOTO_CAMP },
];

export const ProofCaptureModal: React.FC<ProofCaptureModalProps> = ({
  visit,
  isCreatingNew,
  repId,
  clinics,
  camps,
  onClose,
  onCompleteVisit,
}) => {
  const selectableClinics = clinics.filter(
    (c) => !c.id.startsWith('cl-pcamp-') && !c.id.startsWith('cl-ucamp-')
  );
  const todayCamps = camps.filter((c) => c.date === TODAY_DATE);

  const [clinicId, setClinicId] = useState(
    visit?.clinic_id ?? selectableClinics[0]?.id ?? 'cl-carewell'
  );
  const [arrivalPhoto, setArrivalPhoto] = useState<string | null>(PHOTO_CLINIC);
  const [exitPhoto, setExitPhoto] = useState<string | null>(PHOTO_CLINIC);
  const [geofenceOffsetM, setGeofenceOffsetM] = useState<number>(15);
  const [durationSec, setDurationSec] = useState<number>(720);
  const [pobAmount, setPobAmount] = useState<number>(1700);
  const [samplesDelivered, setSamplesDelivered] = useState<number>(2);
  const [campTagId, setCampTagId] = useState<string>(visit?.camp_tag_id ?? '');
  const [notes, setNotes] = useState<string>(
    'Detailed chronic care portfolio with doctor and confirmed local chemist stock availability.'
  );

  // Live camera capture state
  const [cameraTarget, setCameraTarget] = useState<'arrival' | 'exit' | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraTarget(null);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (visit) {
      setClinicId(visit.clinic_id);
      setArrivalPhoto(visit.arrival_photo ?? PHOTO_CLINIC);
      setExitPhoto(visit.exit_photo ?? PHOTO_CLINIC);
      setGeofenceOffsetM(15);
      setDurationSec(720);
      setPobAmount(visit.pob_amount > 0 ? visit.pob_amount : 1700);
      setSamplesDelivered(visit.samples_delivered > 0 ? visit.samples_delivered : 2);
      setCampTagId(visit.camp_tag_id ?? '');
      setNotes(
        visit.call_notes ||
          'Detailed chronic care portfolio with doctor and confirmed local chemist stock availability.'
      );
      setCameraError(null);
      stopCamera();
    } else if (isCreatingNew) {
      setClinicId(selectableClinics[0]?.id ?? 'cl-carewell');
      setArrivalPhoto(PHOTO_CLINIC);
      setExitPhoto(PHOTO_CLINIC);
      setGeofenceOffsetM(15);
      setDurationSec(720);
      setPobAmount(1700);
      setSamplesDelivered(2);
      setCampTagId('');
      setNotes(
        'Detailed chronic care portfolio with doctor and confirmed local chemist stock availability.'
      );
      setCameraError(null);
      stopCamera();
    }
  }, [visit, isCreatingNew]);

  if (!visit && !isCreatingNew) return null;

  const selectedClinic =
    clinics.find((c) => c.id === clinicId) ?? selectableClinics[0];

  const startCamera = async (target: 'arrival' | 'exit') => {
    setCameraError(null);
    stopCamera();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API is unavailable in this browser. Use Upload Photo instead.');
      return;
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      streamRef.current = stream;
      setCameraTarget(target);

      // Attach stream after video element renders
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Camera permission was denied. Allow camera access or use Upload Photo.'
          : 'Could not start camera device. Check hardware or use Upload Photo.';
      setCameraError(msg);
      stopCamera();
    }
  };

  const captureFromCamera = () => {
    if (!videoRef.current || !cameraTarget) return;
    const video = videoRef.current;
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    if (cameraTarget === 'arrival') {
      setArrivalPhoto(dataUrl);
    } else {
      setExitPhoto(dataUrl);
    }
    stopCamera();
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'arrival' | 'exit'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (target === 'arrival') setArrivalPhoto(reader.result);
        else setExitPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    stopCamera();
    const activeCamp = camps.find((c) => c.camp_id === campTagId);
    const latOffset = geofenceOffsetM / 111320;
    const arrivalGps = activeCamp
      ? {
          lat: activeCamp.location_gps.lat + 0.00002,
          lng: activeCamp.location_gps.lng + 0.00002,
        }
      : {
          lat: selectedClinic.registered_gps.lat + latOffset,
          lng: selectedClinic.registered_gps.lng,
        };

    const baseArrivalTs =
      visit?.arrival_ts ?? new Date(2026, 10, 25, 17, 40, 0).getTime();
    const departureTs = baseArrivalTs + Math.max(10, durationSec) * 1000;

    const completed: FieldVisit = {
      visit_id:
        visit?.visit_id ?? `VIS-REP-${Math.floor(1000 + Math.random() * 8999)}`,
      rep_id: visit?.rep_id ?? repId,
      clinic_id: selectedClinic.id,
      clinic_entity_id: selectedClinic.entity_id,
      doctor_name: selectedClinic.doctor_name,
      doctor_category: selectedClinic.doctor_category,
      entity_name: selectedClinic.entity_name,
      zone: selectedClinic.zone,
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: arrivalGps,
      arrival_ts: baseArrivalTs,
      departure_ts: departureTs,
      arrival_photo: arrivalPhoto,
      exit_photo: exitPhoto,
      pob_amount: Number(pobAmount),
      samples_delivered: Number(samplesDelivered),
      call_notes: notes.trim() || 'Doctor detailing visit completed.',
      camp_tag_id: campTagId || null,
      risk_bucket: 'clean',
      flag_reasons: [],
      flag_details: [],
      approver_id: null,
      approval_ts: null,
      override_reason_code: null,
      coaching_note: null,
    };

    onCompleteVisit(completed, isCreatingNew);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="proof-modal-title"
    >
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 id="proof-modal-title" className="text-base font-bold text-slate-900">
                {isCreatingNew
                  ? 'Add Doctor Visit & Capture Proofs'
                  : `Log Visit Proofs · ${visit?.doctor_name}`}
              </h3>
              <p className="text-xs text-slate-500">
                {selectedClinic.entity_name} · {selectedClinic.address}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close proof capture"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {/* Doctor / Clinic Selection (when adding new visit) */}
          {isCreatingNew && (
            <div>
              <label htmlFor="proof-clinic" className="block font-semibold text-slate-700 mb-1.5">
                Doctor &amp; Clinic (Module 9 Master)
              </label>
              <select
                id="proof-clinic"
                value={clinicId}
                onChange={(e) => setClinicId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900"
              >
                {selectableClinics.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.doctor_name} ({c.doctor_category}) · {c.entity_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Live Camera Viewfinder */}
          {cameraTarget && (
            <div className="border-2 border-teal-500 rounded-xl overflow-hidden bg-slate-950">
              <div className="px-4 py-2 bg-slate-900 text-white flex items-center justify-between">
                <span className="font-semibold inline-flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-teal-400" />
                  Live Camera · Capturing {cameraTarget === 'arrival' ? 'Arrival Proof' : 'Exit Proof'}
                </span>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel Camera
                </button>
              </div>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full max-h-64 object-cover bg-black"
              />
              <div className="px-4 py-3 bg-slate-900 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-3.5 py-1.5 font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-full cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={captureFromCamera}
                  className="px-4 py-1.5 font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-full cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Capture {cameraTarget === 'arrival' ? 'Arrival' : 'Exit'} Photo
                </button>
              </div>
            </div>
          )}

          {cameraError && (
            <div className="px-3.5 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 font-medium">
              {cameraError}
            </div>
          )}

          {/* Arrival & Exit Photo Proofs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Arrival Photo Box */}
            <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/70 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">1. Arrival Proof Photo</span>
                {arrivalPhoto ? (
                  <button
                    type="button"
                    onClick={() => setArrivalPhoto(null)}
                    className="text-[11px] font-medium text-red-600 hover:underline cursor-pointer"
                  >
                    Remove photo
                  </button>
                ) : (
                  <span className="text-[11px] font-medium text-red-600">Null (Missing)</span>
                )}
              </div>

              {arrivalPhoto ? (
                <img
                  src={arrivalPhoto}
                  alt="Arrival proof preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-32 object-cover rounded-lg border border-slate-200"
                />
              ) : (
                <div className="h-32 rounded-lg border border-dashed border-red-300 bg-red-50 flex items-center justify-center text-red-700 font-medium">
                  No arrival photo attached
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void startCamera('arrival')}
                  className="px-2.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold cursor-pointer inline-flex items-center gap-1"
                >
                  <Camera className="w-3 h-3" />
                  Take Photo
                </button>
                <label className="px-2.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg font-medium text-slate-700 cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3 h-3" />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handleFileUpload(e, 'arrival')}
                    className="hidden"
                  />
                </label>
                {SAMPLE_PHOTOS.slice(0, 2).map((sp) => (
                  <button
                    key={sp.label}
                    type="button"
                    onClick={() => setArrivalPhoto(sp.url)}
                    className="px-2 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg text-[11px] text-slate-600 cursor-pointer"
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Exit Photo Box */}
            <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/70 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">2. Exit Proof Photo</span>
                {exitPhoto ? (
                  <button
                    type="button"
                    onClick={() => setExitPhoto(null)}
                    className="text-[11px] font-medium text-red-600 hover:underline cursor-pointer"
                  >
                    Remove photo
                  </button>
                ) : (
                  <span className="text-[11px] font-medium text-red-600">Null (Missing)</span>
                )}
              </div>

              {exitPhoto ? (
                <img
                  src={exitPhoto}
                  alt="Exit proof preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-32 object-cover rounded-lg border border-slate-200"
                />
              ) : (
                <div className="h-32 rounded-lg border border-dashed border-red-300 bg-red-50 flex items-center justify-center text-red-700 font-medium">
                  No exit photo attached
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void startCamera('exit')}
                  className="px-2.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-semibold cursor-pointer inline-flex items-center gap-1"
                >
                  <Camera className="w-3 h-3" />
                  Take Photo
                </button>
                <label className="px-2.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg font-medium text-slate-700 cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3 h-3" />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handleFileUpload(e, 'exit')}
                    className="hidden"
                  />
                </label>
                {SAMPLE_PHOTOS.slice(0, 2).map((sp) => (
                  <button
                    key={sp.label}
                    type="button"
                    onClick={() => setExitPhoto(sp.url)}
                    className="px-2 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg text-[11px] text-slate-600 cursor-pointer"
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* GPS, Duration, POB & Samples */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="proof-gps-offset" className="block font-semibold text-slate-700 mb-1">
                GPS Offset (m)
              </label>
              <input
                id="proof-gps-offset"
                type="number"
                min={0}
                max={5000}
                value={geofenceOffsetM}
                onChange={(e) => setGeofenceOffsetM(Number(e.target.value))}
                className="w-full px-3 py-2 font-mono-tabular border border-slate-300 rounded-xl"
              />
              <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                300m limit
              </div>
            </div>

            <div>
              <label htmlFor="proof-duration" className="block font-semibold text-slate-700 mb-1">
                Duration (sec)
              </label>
              <input
                id="proof-duration"
                type="number"
                min={10}
                max={7200}
                value={durationSec}
                onChange={(e) => setDurationSec(Number(e.target.value))}
                className="w-full px-3 py-2 font-mono-tabular border border-slate-300 rounded-xl"
              />
              <div className="text-[11px] text-slate-400 mt-1">
                120s–5400s normal
              </div>
            </div>

            <div>
              <label htmlFor="proof-pob" className="block font-semibold text-slate-700 mb-1">
                POB Amount (₹)
              </label>
              <input
                id="proof-pob"
                type="number"
                min={0}
                step={50}
                value={pobAmount}
                onChange={(e) => setPobAmount(Number(e.target.value))}
                className="w-full px-3 py-2 font-mono-tabular border border-slate-300 rounded-xl"
              />
            </div>

            <div>
              <label htmlFor="proof-samples" className="block font-semibold text-slate-700 mb-1">
                Samples Given
              </label>
              <input
                id="proof-samples"
                type="number"
                min={0}
                max={25}
                value={samplesDelivered}
                onChange={(e) => setSamplesDelivered(Number(e.target.value))}
                className="w-full px-3 py-2 font-mono-tabular border border-slate-300 rounded-xl"
              />
            </div>
          </div>

          {/* Camp Tag & Call Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="proof-camp" className="block font-semibold text-slate-700 mb-1">
                Planned Camp Tag (optional)
              </label>
              <select
                id="proof-camp"
                value={campTagId}
                onChange={(e) => setCampTagId(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900"
              >
                <option value="">None (Standard Clinic Call)</option>
                {todayCamps.map((c) => (
                  <option key={c.camp_id} value={c.camp_id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="proof-notes" className="block font-semibold text-slate-700 mb-1">
                Call Notes
              </label>
              <input
                id="proof-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900"
              />
            </div>
          </div>

          {/* Submit Footer */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-full cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-full cursor-pointer inline-flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Complete &amp; Submit Proofs
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
