import React, { useState } from 'react';
import { X } from 'lucide-react';
import { FieldVisit } from '../types/triage';

interface RejectModalProps {
  visit: FieldVisit | null;
  onClose: () => void;
  onConfirmReject: (visitId: string, coachingNote: string) => void;
}

export const RejectModal: React.FC<RejectModalProps> = ({
  visit,
  onClose,
  onConfirmReject,
}) => {
  const [coachingNote, setCoachingNote] = useState('');
  const [error, setError] = useState('');

  if (!visit) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = coachingNote.trim();
    if (!trimmed) {
      setError('Enter a coaching note for the BE before rejecting.');
      return;
    }
    onConfirmReject(visit.visit_id, trimmed);
    setCoachingNote('');
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reject-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div>
            <h3 id="reject-modal-title" className="text-base font-semibold text-slate-900">
              Reject Field Call
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {visit.visit_id} · {visit.doctor_name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reject dialog"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {visit.flag_reasons.length > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-md p-3">
              <div className="text-xs font-medium text-slate-700 mb-1">
                Flagged reasons
              </div>
              <ul className="space-y-1 text-xs text-slate-600">
                {visit.flag_reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <label
              htmlFor="coaching-note-input"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Coaching note for Business Executive
            </label>
            <textarea
              id="coaching-note-input"
              rows={3}
              value={coachingNote}
              onChange={(e) => {
                setCoachingNote(e.target.value);
                if (error) setError('');
              }}
              placeholder="Explain what needs correction (e.g., capture exit proof photo inside clinic boundary)..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
            {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
