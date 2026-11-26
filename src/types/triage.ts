export type RiskBucket = 'clean' | 'review' | 'suspicious';

export type CallStatus =
  | 'ASSIGNED'
  | 'EN_ROUTE'
  | 'ARRIVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'APPROVED'
  | 'REJECTED';

export type FlagType = 'Hard' | 'Soft';

export type OverrideReasonCode =
  | 'Verified in person'
  | 'Known doctor relationship'
  | 'Camp — see tag'
  | 'Other — explained to HR';

export const OVERRIDE_REASON_CODES: OverrideReasonCode[] = [
  'Verified in person',
  'Known doctor relationship',
  'Camp — see tag',
  'Other — explained to HR',
];

export type DoctorCategory = 'Cardiologist' | 'Diabetologist' | 'General Physician' | 'Orthopedic' | 'Pediatrician';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface ClinicDoctorMaster {
  id: string;
  entity_id: string;
  parent_hospital_id: string | null;
  entity_name: string;
  doctor_name: string;
  doctor_category: DoctorCategory;
  zone: string;
  registered_gps: GeoPoint;
  address: string;
}

export interface BusinessExecutive {
  id: string;
  name: string;
  employee_code: string;
  territory: string;
  zone: string;
  is_new_rep: boolean;
  joined_date: string;
}

export interface CampTag {
  camp_id: string;
  title: string;
  location_gps: GeoPoint;
  date: string; // YYYY-MM-DD
  approved_by: string;
  status: 'PLANNED' | 'RETROACTIVE_CONFIRMED';
  created_at: string;
}

export interface RepBaseline {
  rep_id: string;
  doctor_category: DoctorCategory;
  trailing_mean: number;
  trailing_stddev: number;
  visit_count: number;
}

export interface ZoneBaseline {
  zone: string;
  doctor_category: DoctorCategory;
  trailing_mean: number;
  trailing_stddev: number;
}

export interface FlagDetail {
  ruleNumber: number;
  ruleName: string;
  type: FlagType;
  reason: string;
  modifierApplied?: string;
}

export interface FieldVisit {
  visit_id: string;
  rep_id: string;
  clinic_id: string;
  clinic_entity_id: string;
  doctor_name: string;
  doctor_category: DoctorCategory;
  entity_name: string;
  zone: string;
  date: string; // YYYY-MM-DD
  status: CallStatus;
  arrival_gps: GeoPoint;
  arrival_ts: number; // epoch ms
  departure_ts: number; // epoch ms
  arrival_photo: string | null;
  exit_photo: string | null;
  pob_amount: number;
  samples_delivered: number;
  call_notes: string;
  camp_tag_id: string | null;

  // Deterministic triage outputs written at COMPLETED
  risk_bucket: RiskBucket;
  flag_reasons: string[];
  flag_details: FlagDetail[];
  unplanned_camp_cluster_key?: string | null;
  geofence_distance_m?: number;
  implied_speed_kmh?: number | null;
  used_zone_fallback?: boolean;

  // Approval / Audit fields (Workflow 4)
  approver_id: string | null;
  approval_ts: number | null;
  approval_mode?: 'BATCH_CLEAN' | 'INDIVIDUAL_REVIEW' | 'SUSPICIOUS_OVERRIDE' | 'REJECTED' | null;
  override_reason_code: OverrideReasonCode | null;
  coaching_note: string | null;

  // Optional QA scenario tag for test matrix traceability
  scenario_number?: number;
}

export interface AuditLogEntry {
  audit_id: string;
  visit_id: string;
  date: string;
  rep_id: string;
  rep_name: string;
  doctor_name: string;
  entity_name: string;
  decision: 'APPROVED' | 'REJECTED' | 'CAMP_CONFIRMED';
  approval_mode: 'BATCH_CLEAN' | 'INDIVIDUAL_REVIEW' | 'SUSPICIOUS_OVERRIDE' | 'REJECTED' | 'RETROACTIVE_CAMP';
  bucket_label: RiskBucket;
  flag_reasons: string[];
  approver_id: string;
  approval_ts: number;
  override_reason_code: OverrideReasonCode | null;
  coaching_note: string | null;
  arrival_photo: string | null;
  exit_photo: string | null;
  pob_amount: number;
}

export interface ScenarioDefinition {
  number: number;
  name: string;
  setup: string;
  expectedBucket: RiskBucket;
  ruleOrModifier: string;
  note?: string;
}
