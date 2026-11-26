import { useCallback, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AdminAuditScreen } from './components/AdminAuditScreen';
import { CallSimulatorModal } from './components/CallSimulatorModal';
import { CampPlanner } from './components/CampPlanner';
import { InspectorDrawer } from './components/InspectorDrawer';
import { ProofCaptureModal } from './components/ProofCaptureModal';
import { QaMatrixScreen } from './components/QaMatrixScreen';
import { RejectModal } from './components/RejectModal';
import { RepWorkspace } from './components/RepWorkspace';
import { RsmEodScreen } from './components/RsmEodScreen';
import { Sidebar } from './components/Sidebar';
import { ActiveAccount, AppTab, TopBar } from './components/TopBar';
import {
  buildInitialDataset,
  BUSINESS_EXECUTIVES,
  CLINIC_MASTER,
  CURRENT_RSM,
  INITIAL_CAMPS,
  REP_BASELINES,
  TODAY_DATE,
  ZONE_BASELINES,
} from './data/mockDataset';
import { runDeterministicTriage } from './engine/triageEngine';
import {
  AuditLogEntry,
  CampTag,
  FieldVisit,
  OverrideReasonCode,
} from './types/triage';

export default function App() {
  const initialData = useMemo(() => buildInitialDataset(), []);

  const [account, setAccount] = useState<ActiveAccount>({ role: 'RSM' });
  const [activeTab, setActiveTab] = useState<AppTab>('triage');
  const [visits, setVisits] = useState<FieldVisit[]>(initialData.visits);
  const [camps, setCamps] = useState<CampTag[]>(INITIAL_CAMPS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(initialData.auditLogs);

  // RSM EOD Filter State
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_DATE);
  const [selectedRepId, setSelectedRepId] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<
    'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'
  >('PENDING');

  // Drawers & Modals
  const [inspectedVisitId, setInspectedVisitId] = useState<string | null>(null);
  const [rejectTargetVisit, setRejectTargetVisit] = useState<FieldVisit | null>(null);
  const [simulatorOpen, setSimulatorOpen] = useState<boolean>(false);

  // Rep Proof Capture Modal State
  const [proofTargetVisit, setProofTargetVisit] = useState<FieldVisit | null>(null);
  const [proofCreatingNew, setProofCreatingNew] = useState<boolean>(false);

  // Action Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  const repMap = useMemo(
    () => new Map(BUSINESS_EXECUTIVES.map((r) => [r.id, r])),
    []
  );
  const clinicMap = useMemo(() => new Map(CLINIC_MASTER.map((c) => [c.id, c])), []);

  const inspectedVisit = useMemo(
    () => visits.find((v) => v.visit_id === inspectedVisitId) ?? null,
    [visits, inspectedVisitId]
  );

  const rescoreAll = useCallback(
    (nextVisits: FieldVisit[], nextCamps: CampTag[]) => {
      return runDeterministicTriage(nextVisits, {
        clinics: CLINIC_MASTER,
        reps: BUSINESS_EXECUTIVES,
        camps: nextCamps,
        repBaselines: REP_BASELINES,
        zoneBaselines: ZONE_BASELINES,
      });
    },
    []
  );

  const handleSwitchAccount = useCallback((nextAcc: ActiveAccount) => {
    setAccount(nextAcc);
    setInspectedVisitId(null);
    if (nextAcc.role === 'REP') {
      setActiveTab('rep_visit_log');
    } else {
      setActiveTab('triage');
    }
  }, []);

  const createAuditEntry = useCallback(
    (
      visit: FieldVisit,
      decision: AuditLogEntry['decision'],
      approvalMode: AuditLogEntry['approval_mode'],
      approvalTs: number,
      overrideCode: OverrideReasonCode | null = null,
      coachingNote: string | null = null
    ): AuditLogEntry => {
      const rep = repMap.get(visit.rep_id);
      return {
        audit_id: `AUD-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        visit_id: visit.visit_id,
        date: visit.date,
        rep_id: visit.rep_id,
        rep_name: rep?.name ?? visit.rep_id,
        doctor_name: visit.doctor_name,
        entity_name: visit.entity_name,
        decision,
        approval_mode: approvalMode,
        bucket_label: visit.risk_bucket,
        flag_reasons: [...visit.flag_reasons],
        approver_id: CURRENT_RSM.id,
        approval_ts: approvalTs,
        override_reason_code: overrideCode,
        coaching_note: coachingNote,
        arrival_photo: visit.arrival_photo,
        exit_photo: visit.exit_photo,
        pob_amount: visit.pob_amount,
      };
    },
    [repMap]
  );

  // Batch Approve Clean (N)
  const handleApproveAllClean = useCallback(
    (visitIds: string[]) => {
      const idSet = new Set(visitIds);
      const nowTs = Date.now();
      const newAuditEntries: AuditLogEntry[] = [];

      setVisits((prev) =>
        prev.map((v) => {
          if (!idSet.has(v.visit_id) || v.status !== 'COMPLETED') return v;
          newAuditEntries.push(createAuditEntry(v, 'APPROVED', 'BATCH_CLEAN', nowTs));
          return {
            ...v,
            status: 'APPROVED',
            approver_id: CURRENT_RSM.id,
            approval_ts: nowTs,
            approval_mode: 'BATCH_CLEAN',
          };
        })
      );

      if (newAuditEntries.length > 0) {
        setAuditLogs((prev) => [...newAuditEntries, ...prev]);
        showToast(
          `Batch approved ${newAuditEntries.length} Clean calls and recorded audit entries.`
        );
      }
    },
    [createAuditEntry, showToast]
  );

  // Single Approve (Review / Clean / Suspicious with mandatory reason code)
  const handleApproveSingle = useCallback(
    (visitId: string, overrideReasonCode?: OverrideReasonCode) => {
      const nowTs = Date.now();
      let approvedEntry: AuditLogEntry | null = null;

      setVisits((prev) =>
        prev.map((v) => {
          if (v.visit_id !== visitId) return v;
          const mode: AuditLogEntry['approval_mode'] =
            v.risk_bucket === 'suspicious'
              ? 'SUSPICIOUS_OVERRIDE'
              : v.risk_bucket === 'review'
              ? 'INDIVIDUAL_REVIEW'
              : 'BATCH_CLEAN';
          approvedEntry = createAuditEntry(
            v,
            'APPROVED',
            mode,
            nowTs,
            overrideReasonCode ?? null
          );
          return {
            ...v,
            status: 'APPROVED',
            approver_id: CURRENT_RSM.id,
            approval_ts: nowTs,
            approval_mode: mode,
            override_reason_code: overrideReasonCode ?? null,
          };
        })
      );

      if (approvedEntry) {
        setAuditLogs((prev) => [approvedEntry!, ...prev]);
        showToast(
          overrideReasonCode
            ? `Approved ${visitId} with override reason "${overrideReasonCode}".`
            : `Approved ${visitId} and logged to audit trail.`
        );
      }
      if (inspectedVisitId === visitId) {
        setInspectedVisitId(null);
      }
    },
    [createAuditEntry, inspectedVisitId, showToast]
  );

  // Reject Flow (Module 8)
  const handleConfirmReject = useCallback(
    (visitId: string, coachingNote: string) => {
      const nowTs = Date.now();
      let rejectedEntry: AuditLogEntry | null = null;

      setVisits((prev) =>
        prev.map((v) => {
          if (v.visit_id !== visitId) return v;
          rejectedEntry = createAuditEntry(
            v,
            'REJECTED',
            'REJECTED',
            nowTs,
            null,
            coachingNote
          );
          return {
            ...v,
            status: 'REJECTED',
            approver_id: CURRENT_RSM.id,
            approval_ts: nowTs,
            approval_mode: 'REJECTED',
            coaching_note: coachingNote,
          };
        })
      );

      if (rejectedEntry) {
        setAuditLogs((prev) => [rejectedEntry!, ...prev]);
        showToast(`Rejected ${visitId} with coaching note sent to BE.`);
      }
      setRejectTargetVisit(null);
      if (inspectedVisitId === visitId) {
        setInspectedVisitId(null);
      }
    },
    [createAuditEntry, inspectedVisitId, showToast]
  );

  // Confirm as camp (Retroactive Modifier 11 on Unplanned Camp Cluster)
  const handleConfirmUnplannedCamp = useCallback(
    (_clusterKey: string, clusterVisits: FieldVisit[]) => {
      if (clusterVisits.length === 0) return;
      const anchor = clusterVisits[0];
      const newCampId = `camp-retro-${Date.now().toString().slice(-4)}`;
      const newCamp: CampTag = {
        camp_id: newCampId,
        title: `${anchor.zone} Confirmed Camp (${anchor.date})`,
        location_gps: anchor.arrival_gps,
        date: anchor.date,
        approved_by: CURRENT_RSM.name,
        status: 'RETROACTIVE_CONFIRMED',
        created_at: new Date().toISOString(),
      };

      const nextCamps = [newCamp, ...camps];
      const clusterIds = new Set(clusterVisits.map((c) => c.visit_id));
      const updatedVisits = visits.map((v) =>
        clusterIds.has(v.visit_id) ? { ...v, camp_tag_id: newCampId } : v
      );

      const rescored = rescoreAll(updatedVisits, nextCamps);
      setCamps(nextCamps);
      setVisits(rescored);

      const nowTs = Date.now();
      const campAuditEntries = clusterVisits.map((cv) =>
        createAuditEntry(cv, 'CAMP_CONFIRMED', 'RETROACTIVE_CAMP', nowTs, 'Camp — see tag')
      );
      setAuditLogs((prev) => [...campAuditEntries, ...prev]);

      showToast(
        `Confirmed ${clusterVisits.length} calls as camp (${newCampId}) and reclassified live.`
      );
    },
    [camps, createAuditEntry, rescoreAll, showToast, visits]
  );

  // Add Planned Camp in Module 4
  const handleCreateCamp = useCallback(
    (camp: CampTag) => {
      const nextCamps = [camp, ...camps];
      const rescored = rescoreAll(visits, nextCamps);
      setCamps(nextCamps);
      setVisits(rescored);
      showToast(`Registered planned camp "${camp.title}" and re-evaluated matching calls.`);
    },
    [camps, rescoreAll, showToast, visits]
  );

  // Simulate new Module 6 Field Call reaching COMPLETED (RSM Simulator)
  const handleSubmitNewCall = useCallback(
    (newVisit: FieldVisit) => {
      const nextVisits = rescoreAll([newVisit, ...visits], camps);
      setVisits(nextVisits);
      const scored = nextVisits.find((v) => v.visit_id === newVisit.visit_id);
      showToast(
        `Call ${newVisit.visit_id} reached COMPLETED → Triage bucket: ${
          scored?.risk_bucket.toUpperCase() ?? 'CLEAN'
        }`
      );
    },
    [camps, rescoreAll, showToast, visits]
  );

  // Rep submits proofs via Visit Log ProofCaptureModal
  const handleCompleteRepVisit = useCallback(
    (completedVisit: FieldVisit, isNew: boolean) => {
      const updated = isNew
        ? [completedVisit, ...visits]
        : visits.map((v) =>
            v.visit_id === completedVisit.visit_id ? completedVisit : v
          );
      const rescored = rescoreAll(updated, camps);
      setVisits(rescored);
      setProofTargetVisit(null);
      setProofCreatingNew(false);
      showToast(
        `Proofs submitted for ${completedVisit.doctor_name}. Switch to RSM account to review triage.`
      );
    },
    [camps, rescoreAll, showToast, visits]
  );

  // Rep plans a new ASSIGNED visit in Doctor Plans
  const handlePlanNewVisit = useCallback(
    (clinicId: string, date: string, hour: number, minute: number) => {
      if (account.role !== 'REP') return;
      const clinic = clinicMap.get(clinicId);
      if (!clinic) return;
      const [y, m, d] = date.split('-').map(Number);
      const schedTs = new Date(y, m - 1, d, hour, minute, 0).getTime();

      const newAssigned: FieldVisit = {
        visit_id: `VIS-PLAN-${Math.floor(1000 + Math.random() * 8999)}`,
        rep_id: account.repId,
        clinic_id: clinic.id,
        clinic_entity_id: clinic.entity_id,
        doctor_name: clinic.doctor_name,
        doctor_category: clinic.doctor_category,
        entity_name: clinic.entity_name,
        zone: clinic.zone,
        date,
        status: 'ASSIGNED',
        arrival_gps: { ...clinic.registered_gps },
        arrival_ts: schedTs,
        departure_ts: schedTs,
        arrival_photo: null,
        exit_photo: null,
        pob_amount: 0,
        samples_delivered: 0,
        call_notes: '',
        camp_tag_id: null,
        risk_bucket: 'clean',
        flag_reasons: [],
        flag_details: [],
        approver_id: null,
        approval_ts: null,
        override_reason_code: null,
        coaching_note: null,
      };
      setVisits((prev) => [newAssigned, ...prev]);
      showToast(`Scheduled visit with ${clinic.doctor_name} on ${date}.`);
    },
    [account, clinicMap, showToast]
  );

  const handleRescheduleVisit = useCallback(
    (visitId: string) => {
      setVisits((prev) =>
        prev.map((v) =>
          v.visit_id === visitId
            ? { ...v, arrival_ts: v.arrival_ts + 30 * 60000 }
            : v
        )
      );
      showToast('Rescheduled visit +30 minutes.');
    },
    [showToast]
  );

  const handleResetDataset = useCallback(() => {
    const fresh = buildInitialDataset();
    setVisits(fresh.visits);
    setAuditLogs(fresh.auditLogs);
    setCamps(INITIAL_CAMPS);
    setSelectedDate(TODAY_DATE);
    setSelectedRepId('ALL');
    setSelectedStatus('PENDING');
    showToast('Reset dataset and all 16 PRD scenarios to initial state.');
  }, [showToast]);

  const inspectedClinic = inspectedVisit
    ? clinicMap.get(inspectedVisit.clinic_id)
    : undefined;
  const inspectedRep = inspectedVisit ? repMap.get(inspectedVisit.rep_id) : undefined;
  const inspectedRepBaseline = inspectedVisit
    ? REP_BASELINES.find(
        (b) =>
          b.rep_id === inspectedVisit.rep_id &&
          b.doctor_category === inspectedVisit.doctor_category
      )
    : undefined;
  const inspectedZoneBaseline = inspectedVisit
    ? ZONE_BASELINES.find(
        (b) =>
          b.zone === (inspectedRep?.zone ?? inspectedVisit.zone) &&
          b.doctor_category === inspectedVisit.doctor_category
      )
    : undefined;

  const pendingTodayCount = useMemo(
    () =>
      visits.filter((v) => v.date === selectedDate && v.status === 'COMPLETED').length,
    [visits, selectedDate]
  );

  const activeRep =
    account.role === 'REP'
      ? repMap.get(account.repId) ?? BUSINESS_EXECUTIVES[0]
      : BUSINESS_EXECUTIVES[0];

  const assignedRepTodayCount = useMemo(() => {
    if (account.role !== 'REP') return 0;
    return visits.filter(
      (v) =>
        v.rep_id === account.repId &&
        v.date === TODAY_DATE &&
        v.status === 'ASSIGNED'
    ).length;
  }, [account, visits]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        account={account}
        reps={BUSINESS_EXECUTIVES}
        onSwitchAccount={handleSwitchAccount}
        onOpenSimulator={() => setSimulatorOpen(true)}
      />

      <div className="flex-1 flex">
        <Sidebar
          account={account}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          pendingCount={pendingTodayCount}
          assignedRepCount={assignedRepTodayCount}
        />

        <main className="flex-1 min-w-0 max-w-[1280px] mx-auto px-6 py-6">
          {account.role === 'REP' &&
            (activeTab === 'rep_visit_log' || activeTab === 'rep_plans') && (
              <RepWorkspace
                mode={activeTab}
                onSwitchMode={setActiveTab}
                rep={activeRep}
                visits={visits}
                clinics={CLINIC_MASTER}
                onStartProofCapture={(v) => {
                  setProofCreatingNew(false);
                  setProofTargetVisit(v);
                }}
                onAddNewVisitWithProofs={() => {
                  setProofTargetVisit(null);
                  setProofCreatingNew(true);
                }}
                onPlanNewVisit={handlePlanNewVisit}
                onRescheduleVisit={handleRescheduleVisit}
              />
            )}

          {account.role === 'RSM' && activeTab === 'triage' && (
            <RsmEodScreen
              visits={visits}
              reps={BUSINESS_EXECUTIVES}
              selectedDate={selectedDate}
              onChangeDate={setSelectedDate}
              selectedRepId={selectedRepId}
              onChangeRepId={setSelectedRepId}
              selectedStatus={selectedStatus}
              onChangeStatus={setSelectedStatus}
              onInspectVisit={(v) => setInspectedVisitId(v.visit_id)}
              onApproveAllClean={handleApproveAllClean}
              onApproveSingle={(id) => handleApproveSingle(id)}
              onRejectVisit={(v) => setRejectTargetVisit(v)}
              onConfirmUnplannedCamp={handleConfirmUnplannedCamp}
            />
          )}

          {account.role === 'RSM' && activeTab === 'camps' && (
            <CampPlanner camps={camps} onCreateCamp={handleCreateCamp} />
          )}

          {account.role === 'RSM' && activeTab === 'audit' && (
            <AdminAuditScreen auditLogs={auditLogs} />
          )}

          {account.role === 'RSM' && activeTab === 'qa' && (
            <QaMatrixScreen
              visits={visits}
              onInspectVisit={(v) => setInspectedVisitId(v.visit_id)}
              onResetDataset={handleResetDataset}
            />
          )}
        </main>
      </div>

      {/* Module 7 Inspector Drawer */}
      <InspectorDrawer
        visit={inspectedVisit}
        clinic={inspectedClinic}
        rep={inspectedRep}
        repBaseline={inspectedRepBaseline}
        zoneBaseline={inspectedZoneBaseline}
        onClose={() => setInspectedVisitId(null)}
        onApprove={handleApproveSingle}
        onReject={(v) => setRejectTargetVisit(v)}
      />

      {/* Module 8 Reject Modal */}
      <RejectModal
        visit={rejectTargetVisit}
        onClose={() => setRejectTargetVisit(null)}
        onConfirmReject={handleConfirmReject}
      />

      {/* Module 6 Field Call Simulator (RSM Quick Test) */}
      <CallSimulatorModal
        isOpen={simulatorOpen}
        onClose={() => setSimulatorOpen(false)}
        reps={BUSINESS_EXECUTIVES}
        clinics={CLINIC_MASTER}
        camps={camps}
        onSubmitNewCall={handleSubmitNewCall}
      />

      {/* Rep Proof Capture Modal (Visit Log) */}
      <ProofCaptureModal
        visit={proofTargetVisit}
        isCreatingNew={proofCreatingNew}
        repId={activeRep.id}
        clinics={CLINIC_MASTER}
        camps={camps}
        onClose={() => {
          setProofTargetVisit(null);
          setProofCreatingNew(false);
        }}
        onCompleteVisit={handleCompleteRepVisit}
      />

      {/* Action Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg border border-slate-700"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="ml-2 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
