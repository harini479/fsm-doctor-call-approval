import { runDeterministicTriage } from '../engine/triageEngine';
import {
  AuditLogEntry,
  BusinessExecutive,
  CampTag,
  ClinicDoctorMaster,
  DoctorCategory,
  FieldVisit,
  RepBaseline,
  ScenarioDefinition,
  ZoneBaseline,
} from '../types/triage';

export const PHOTO_CLINIC = '/src/assets/images/proof_clinic_entrance_1795607840299.jpg';
export const PHOTO_HOSPITAL = '/src/assets/images/proof_hospital_lobby_1795607840054.jpg';
export const PHOTO_PHARMACY = '/src/assets/images/proof_pharmacy_counter_1795607839936.jpg';
export const PHOTO_CAMP = '/src/assets/images/proof_medical_camp_1795607840528.jpg';

export const TODAY_DATE = '2026-11-25';
export const CURRENT_RSM = {
  id: 'rsm-vikram',
  name: 'Vikram Deshmukh',
  title: 'Regional Sales Manager · West & Metro Cluster',
};

export const BUSINESS_EXECUTIVES: BusinessExecutive[] = [
  {
    id: 'be-arjun',
    name: 'Arjun Mehta',
    employee_code: 'BE-104',
    territory: 'Bandra & Andheri West',
    zone: 'North Metro',
    is_new_rep: false,
    joined_date: '2023-04-12',
  },
  {
    id: 'be-priya',
    name: 'Priya Nair',
    employee_code: 'BE-109',
    territory: 'Powai & Vikhroli',
    zone: 'North Metro',
    is_new_rep: false,
    joined_date: '2022-09-01',
  },
  {
    id: 'be-rohan',
    name: 'Rohan Kulkarni',
    employee_code: 'BE-112',
    territory: 'Dadar & Prabhadevi',
    zone: 'South Metro',
    is_new_rep: false,
    joined_date: '2024-01-15',
  },
  {
    id: 'be-sneha',
    name: 'Sneha Iyer',
    employee_code: 'BE-141',
    territory: 'Worli & Lower Parel',
    zone: 'South Metro',
    is_new_rep: true,
    joined_date: '2026-11-04',
  },
  {
    id: 'be-karthik',
    name: 'Karthik Rao',
    employee_code: 'BE-118',
    territory: 'Thane Central',
    zone: 'East Zone',
    is_new_rep: false,
    joined_date: '2023-08-21',
  },
  {
    id: 'be-ananya',
    name: 'Ananya Sen',
    employee_code: 'BE-125',
    territory: 'Chembur & Ghatkopar',
    zone: 'East Zone',
    is_new_rep: false,
    joined_date: '2024-05-10',
  },
  {
    id: 'be-dev',
    name: 'Devendra Joshi',
    employee_code: 'BE-130',
    territory: 'Navi Mumbai',
    zone: 'West Zone',
    is_new_rep: false,
    joined_date: '2023-11-19',
  },
];

// Coordinates around Mumbai metropolitan sub-zones
export const CLINIC_MASTER: ClinicDoctorMaster[] = [
  // Standard North Metro Clinics
  {
    id: 'cl-carewell',
    entity_id: 'ent-carewell',
    parent_hospital_id: null,
    entity_name: 'Carewell Medical Clinic',
    doctor_name: 'Dr. Rahul Sharma',
    doctor_category: 'General Physician',
    zone: 'North Metro',
    registered_gps: { lat: 19.0596, lng: 72.8295 },
    address: 'Hill Road, Bandra West',
  },
  {
    id: 'cl-lifeline',
    entity_id: 'ent-lifeline',
    parent_hospital_id: null,
    entity_name: 'Lifeline Heart Care',
    doctor_name: 'Dr. Kavita Gokhale',
    doctor_category: 'Cardiologist',
    zone: 'North Metro',
    registered_gps: { lat: 19.1136, lng: 72.8697 },
    address: 'SV Road, Andheri West',
  },
  {
    id: 'cl-sugarcare',
    entity_id: 'ent-sugarcare',
    parent_hospital_id: null,
    entity_name: 'Metro Diabetes Centre',
    doctor_name: 'Dr. Suresh Menon',
    doctor_category: 'Diabetologist',
    zone: 'North Metro',
    registered_gps: { lat: 19.1176, lng: 72.9060 },
    address: 'Hiranandani Gardens, Powai',
  },
  {
    id: 'cl-ortho-plus',
    entity_id: 'ent-ortho-plus',
    parent_hospital_id: null,
    entity_name: 'OrthoPlus Bone & Joint',
    doctor_name: 'Dr. Nikhil Bansal',
    doctor_category: 'Orthopedic',
    zone: 'North Metro',
    registered_gps: { lat: 19.0985, lng: 72.8452 },
    address: 'Vile Parle East',
  },
  // Scenario 5: Same Hospital, 3 Doctors, Identical GPS (Modifier 12)
  {
    id: 'cl-apollo-d1',
    entity_id: 'ent-apollo-hosp',
    parent_hospital_id: 'ent-apollo-hosp',
    entity_name: 'Apollo Multispecialty Hospital',
    doctor_name: 'Dr. Arvind Deshpande',
    doctor_category: 'Cardiologist',
    zone: 'North Metro',
    registered_gps: { lat: 19.0760, lng: 72.8777 },
    address: 'Kurla Complex Wing A',
  },
  {
    id: 'cl-apollo-d2',
    entity_id: 'ent-apollo-hosp',
    parent_hospital_id: 'ent-apollo-hosp',
    entity_name: 'Apollo Multispecialty Hospital',
    doctor_name: 'Dr. Meera Krishnan',
    doctor_category: 'Diabetologist',
    zone: 'North Metro',
    registered_gps: { lat: 19.0760, lng: 72.8777 },
    address: 'Kurla Complex Wing B',
  },
  {
    id: 'cl-apollo-d3',
    entity_id: 'ent-apollo-hosp',
    parent_hospital_id: 'ent-apollo-hosp',
    entity_name: 'Apollo Multispecialty Hospital',
    doctor_name: 'Dr. Sanjay Bhat',
    doctor_category: 'Orthopedic',
    zone: 'North Metro',
    registered_gps: { lat: 19.0760, lng: 72.8777 },
    address: 'Kurla Complex Wing C',
  },
  // Scenario 4: Two unrelated clinic entities (City Hospital & Apollo Pharmacy)
  {
    id: 'cl-city-hosp',
    entity_id: 'ent-city-hosp',
    parent_hospital_id: null,
    entity_name: 'City Hospital',
    doctor_name: 'Dr. Pradeep Kulkarni',
    doctor_category: 'General Physician',
    zone: 'South Metro',
    registered_gps: { lat: 19.0178, lng: 72.8478 },
    address: 'Dadar TT Circle',
  },
  {
    id: 'cl-apollo-pharm',
    entity_id: 'ent-apollo-pharm',
    parent_hospital_id: null,
    entity_name: 'Apollo Pharmacy & Polyclinic',
    doctor_name: 'Dr. Neha Kapoor',
    doctor_category: 'Pediatrician',
    zone: 'South Metro',
    registered_gps: { lat: 19.0241, lng: 72.8421 },
    address: 'Shivaji Park Road',
  },
  // South Metro & Distant Clinics (for Travel Infeasibility Scenario 6 & New Rep Scenario 12)
  {
    id: 'cl-worli-heart',
    entity_id: 'ent-worli-heart',
    parent_hospital_id: null,
    entity_name: 'Worli Heart Institute',
    doctor_name: 'Dr. Sameer Rao',
    doctor_category: 'Cardiologist',
    zone: 'South Metro',
    registered_gps: { lat: 19.0091, lng: 72.8157 },
    address: 'Worli Sea Face',
  },
  {
    id: 'cl-dadar-care',
    entity_id: 'ent-dadar-care',
    parent_hospital_id: null,
    entity_name: 'Dadar Family Health',
    doctor_name: 'Dr. Sunita Patil',
    doctor_category: 'General Physician',
    zone: 'South Metro',
    registered_gps: { lat: 19.0195, lng: 72.8432 },
    address: 'Ranade Road, Dadar',
  },
  {
    id: 'cl-parel-endo',
    entity_id: 'ent-parel-endo',
    parent_hospital_id: null,
    entity_name: 'Parel Endocrine Clinic',
    doctor_name: 'Dr. Vivek Chavan',
    doctor_category: 'Diabetologist',
    zone: 'South Metro',
    registered_gps: { lat: 18.9977, lng: 72.8376 },
    address: 'Lower Parel High Street',
  },
  // East & West Zone clinics (including ~24km away for Rule 4 travel infeasibility)
  {
    id: 'cl-thane-med',
    entity_id: 'ent-thane-med',
    parent_hospital_id: null,
    entity_name: 'Thane Medicity Clinic',
    doctor_name: 'Dr. Rajeshwari Iyer',
    doctor_category: 'General Physician',
    zone: 'East Zone',
    registered_gps: { lat: 19.2183, lng: 72.9781 },
    address: 'Ghodbunder Road, Thane',
  },
  {
    id: 'cl-chembur-ped',
    entity_id: 'ent-chembur-ped',
    parent_hospital_id: null,
    entity_name: 'Chembur Child Care',
    doctor_name: 'Dr. Ashwini Deshmukh',
    doctor_category: 'Pediatrician',
    zone: 'East Zone',
    registered_gps: { lat: 19.0522, lng: 72.9005 },
    address: 'Diamond Garden, Chembur',
  },
  {
    id: 'cl-vashi-ortho',
    entity_id: 'ent-vashi-ortho',
    parent_hospital_id: null,
    entity_name: 'Vashi Spine & Ortho',
    doctor_name: 'Dr. Gaurav Malhotra',
    doctor_category: 'Orthopedic',
    zone: 'West Zone',
    registered_gps: { lat: 19.0771, lng: 72.9986 },
    address: 'Sector 17, Vashi',
  },
  {
    id: 'cl-nerul-diab',
    entity_id: 'ent-nerul-diab',
    parent_hospital_id: null,
    entity_name: 'Nerul Metabolic Care',
    doctor_name: 'Dr. Pooja Hegde',
    doctor_category: 'Diabetologist',
    zone: 'West Zone',
    registered_gps: { lat: 19.0330, lng: 73.0197 },
    address: 'Palm Beach Road, Nerul',
  },
];

// Add 15 doctors for Scenario 15 (Planned Camp at Thane Civic Ground)
for (let i = 1; i <= 15; i++) {
  CLINIC_MASTER.push({
    id: `cl-pcamp-${i}`,
    entity_id: `ent-pcamp-${i}`,
    parent_hospital_id: null,
    entity_name: `Planned Camp Booth ${i}`,
    doctor_name: `Dr. Camp Specialist ${i}`,
    doctor_category: i % 2 === 0 ? 'General Physician' : 'Diabetologist',
    zone: 'East Zone',
    registered_gps: { lat: 19.1972, lng: 72.9635 },
    address: 'Thane Civic Health Camp Ground',
  });
}

// Add 15 doctors for Scenario 16 (Unplanned Camp at Ghatkopar Health Drive)
for (let i = 1; i <= 15; i++) {
  CLINIC_MASTER.push({
    id: `cl-ucamp-${i}`,
    entity_id: `ent-ucamp-${i}`,
    parent_hospital_id: null,
    entity_name: `Community Clinic Unit ${i}`,
    doctor_name: `Dr. Outreach Physician ${i}`,
    doctor_category: i % 3 === 0 ? 'Cardiologist' : 'General Physician',
    zone: 'West Zone',
    registered_gps: { lat: 19.0861, lng: 72.9082 },
    address: 'Ghatkopar East Community Hall',
  });
}

export const INITIAL_CAMPS: CampTag[] = [
  {
    camp_id: 'camp-planned-01',
    title: 'Thane Mega Diabetes & GP Screening Camp',
    location_gps: { lat: 19.1972, lng: 72.9635 },
    date: TODAY_DATE,
    approved_by: CURRENT_RSM.name,
    status: 'PLANNED',
    created_at: '2026-11-23T10:15:00Z',
  },
  {
    camp_id: 'camp-hist-01',
    title: 'Vashi Senior Citizens Cardiac Camp',
    location_gps: { lat: 19.0771, lng: 72.9986 },
    date: '2026-11-18',
    approved_by: CURRENT_RSM.name,
    status: 'PLANNED',
    created_at: '2026-11-16T09:00:00Z',
  },
];

export const ZONE_BASELINES: ZoneBaseline[] = [
  { zone: 'North Metro', doctor_category: 'General Physician', trailing_mean: 1600, trailing_stddev: 400 },
  { zone: 'North Metro', doctor_category: 'Cardiologist', trailing_mean: 2400, trailing_stddev: 550 },
  { zone: 'North Metro', doctor_category: 'Diabetologist', trailing_mean: 2100, trailing_stddev: 480 },
  { zone: 'North Metro', doctor_category: 'Orthopedic', trailing_mean: 1900, trailing_stddev: 450 },
  { zone: 'North Metro', doctor_category: 'Pediatrician', trailing_mean: 1500, trailing_stddev: 380 },

  { zone: 'South Metro', doctor_category: 'General Physician', trailing_mean: 1700, trailing_stddev: 420 },
  { zone: 'South Metro', doctor_category: 'Cardiologist', trailing_mean: 2300, trailing_stddev: 520 },
  { zone: 'South Metro', doctor_category: 'Diabetologist', trailing_mean: 2050, trailing_stddev: 460 },
  { zone: 'South Metro', doctor_category: 'Orthopedic', trailing_mean: 1950, trailing_stddev: 440 },
  { zone: 'South Metro', doctor_category: 'Pediatrician', trailing_mean: 1550, trailing_stddev: 390 },

  { zone: 'East Zone', doctor_category: 'General Physician', trailing_mean: 1450, trailing_stddev: 360 },
  { zone: 'East Zone', doctor_category: 'Cardiologist', trailing_mean: 2150, trailing_stddev: 490 },
  { zone: 'East Zone', doctor_category: 'Diabetologist', trailing_mean: 1850, trailing_stddev: 410 },
  { zone: 'East Zone', doctor_category: 'Orthopedic', trailing_mean: 1750, trailing_stddev: 400 },
  { zone: 'East Zone', doctor_category: 'Pediatrician', trailing_mean: 1400, trailing_stddev: 350 },

  { zone: 'West Zone', doctor_category: 'General Physician', trailing_mean: 1550, trailing_stddev: 390 },
  { zone: 'West Zone', doctor_category: 'Cardiologist', trailing_mean: 2250, trailing_stddev: 510 },
  { zone: 'West Zone', doctor_category: 'Diabetologist', trailing_mean: 1950, trailing_stddev: 430 },
  { zone: 'West Zone', doctor_category: 'Orthopedic', trailing_mean: 1850, trailing_stddev: 420 },
  { zone: 'West Zone', doctor_category: 'Pediatrician', trailing_mean: 1450, trailing_stddev: 360 },
];

const CATEGORIES: DoctorCategory[] = [
  'General Physician',
  'Cardiologist',
  'Diabetologist',
  'Orthopedic',
  'Pediatrician',
];

export const REP_BASELINES: RepBaseline[] = [];
for (const rep of BUSINESS_EXECUTIVES) {
  for (const cat of CATEGORIES) {
    if (rep.id === 'be-sneha' && cat === 'Cardiologist') {
      // Scenario 12: New rep with visit_count = 4 (< 10), falls back to zone baseline
      REP_BASELINES.push({
        rep_id: rep.id,
        doctor_category: cat,
        trailing_mean: 400,
        trailing_stddev: 120,
        visit_count: 4,
      });
    } else if (rep.id === 'be-sneha') {
      REP_BASELINES.push({
        rep_id: rep.id,
        doctor_category: cat,
        trailing_mean: 900,
        trailing_stddev: 200,
        visit_count: 6,
      });
    } else if (rep.id === 'be-arjun' && cat === 'Cardiologist') {
      // Scenario 10: Rep trailing mean ₹1,500 / stddev ₹300 -> ₹8,000 triggers POB spike
      REP_BASELINES.push({
        rep_id: rep.id,
        doctor_category: cat,
        trailing_mean: 1500,
        trailing_stddev: 300,
        visit_count: 28,
      });
    } else {
      REP_BASELINES.push({
        rep_id: rep.id,
        doctor_category: cat,
        trailing_mean: 1750,
        trailing_stddev: 450,
        visit_count: 24,
      });
    }
  }
}

export const SCENARIO_MATRIX: ScenarioDefinition[] = [
  { number: 1, name: 'Ordinary call', setup: 'All fields present, in range', expectedBucket: 'clean', ruleOrModifier: 'No flags' },
  { number: 2, name: 'Missing exit photo', setup: 'exit_photo = null', expectedBucket: 'suspicious', ruleOrModifier: 'Rule 1 (Hard)' },
  { number: 3, name: 'Geofence breach', setup: 'arrival_gps 450m from clinic.registered_gps', expectedBucket: 'suspicious', ruleOrModifier: 'Rule 2 (Hard)' },
  { number: 4, name: 'Fabricated duplicate location', setup: 'Same GPS across two calls tagged to unrelated clinic entities, no camp tag', expectedBucket: 'suspicious', ruleOrModifier: 'Rule 3 (Hard)' },
  { number: 5, name: 'Hospital, 3 doctors, same GPS', setup: '3 calls, same GPS, same clinic_entity_id (hospital), no overlap', expectedBucket: 'clean', ruleOrModifier: 'Modifier 12' },
  { number: 6, name: 'Travel infeasibility', setup: 'Implied speed ~100 km/h between two calls', expectedBucket: 'suspicious', ruleOrModifier: 'Rule 4 (Hard)' },
  { number: 7, name: 'Overlapping timestamps', setup: "Call B's arrival before Call A's departure, same rep", expectedBucket: 'suspicious', ruleOrModifier: 'Rule 5 (Hard)' },
  { number: 8, name: 'Short duration', setup: 'Duration 90 seconds, no camp tag', expectedBucket: 'review', ruleOrModifier: 'Rule 6 (Soft)' },
  { number: 9, name: 'Camp floor', setup: 'Duration 95 seconds, camp_tag_id set', expectedBucket: 'clean', ruleOrModifier: 'Modifier 11' },
  { number: 10, name: 'POB spike', setup: "POB ₹8,000 vs. rep's trailing mean ₹1,500 / stddev ₹300", expectedBucket: 'review', ruleOrModifier: 'Rule 7 (Soft)' },
  { number: 11, name: 'Zero POB with samples', setup: 'POB ₹0, samples_delivered > 0', expectedBucket: 'review', ruleOrModifier: 'Rule 7 (Soft)' },
  { number: 12, name: 'New rep', setup: 'visit_count = 4 for that doctor category, POB within zone average', expectedBucket: 'clean', ruleOrModifier: 'Modifier 10' },
  { number: 13, name: 'Duplicate notes', setup: 'Call notes text-hash matches another call from the same rep within 7 days', expectedBucket: 'review', ruleOrModifier: 'Rule 8 (Soft)' },
  { number: 14, name: 'Duration clustering', setup: "Rep's 7-day duration distribution: low variance, mean 2:10", expectedBucket: 'review', ruleOrModifier: 'Rule 9 (Soft)' },
  { number: 15, name: 'Planned camp', setup: '15 calls, same GPS, camp_tag_id pre-set by RSM at planning', expectedBucket: 'clean', ruleOrModifier: 'Modifier 11' },
  { number: 16, name: 'Unplanned camp', setup: '15 calls, same GPS, no camp tag', expectedBucket: 'review', ruleOrModifier: 'Rule 3 Cluster · Confirm as camp' },
];

function ts(dateStr: string, hour: number, minute: number, second = 0): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d, hour, minute, second).getTime();
}

function makeVisit(
  partial: Omit<
    FieldVisit,
    'risk_bucket' | 'flag_reasons' | 'flag_details' | 'approver_id' | 'approval_ts' | 'override_reason_code' | 'coaching_note'
  > & {
    approver_id?: string | null;
    approval_ts?: number | null;
    approval_mode?: FieldVisit['approval_mode'];
    override_reason_code?: FieldVisit['override_reason_code'];
    coaching_note?: string | null;
  }
): FieldVisit {
  return {
    ...partial,
    risk_bucket: 'clean',
    flag_reasons: [],
    flag_details: [],
    approver_id: partial.approver_id ?? null,
    approval_ts: partial.approval_ts ?? null,
    approval_mode: partial.approval_mode ?? null,
    override_reason_code: partial.override_reason_code ?? null,
    coaching_note: partial.coaching_note ?? null,
  };
}

// Deterministic pseudo-random helper for reproducible 24-day history
function seeded(n: number): number {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const UNIQUE_NOTES_POOL = [
  'Discussed Telma-AM 40mg titration compliance with elderly hypertensive patients.',
  'Reviewed HbA1c drop across 12 newly initiated DPP4i cases; requested starter pack restock.',
  'Doctor requested comparative bioequivalence sheet for Rosuvastatin 10mg.',
  'Shared pediatric suspension dosing chart and verified pharmacy stock availability.',
  'Followed up on post-op orthopedic pain protocol; 4 new prescriptions pledged this week.',
  'Detailed CardioShield XR morning dosing benefit; clinic expects higher footfall next week.',
  'Clarified renal dose adjustment guidelines for Stage 3 CKD diabetic cohort.',
  'Reviewed formulary inclusion update and confirmed chemist supply chain coverage.',
];

export function buildInitialDataset(): {
  visits: FieldVisit[];
  auditLogs: AuditLogEntry[];
} {
  const raw: FieldVisit[] = [];
  const clinicMap = new Map(CLINIC_MASTER.map((c) => [c.id, c]));
  const standardClinicIds = [
    'cl-carewell',
    'cl-lifeline',
    'cl-sugarcare',
    'cl-ortho-plus',
    'cl-city-hosp',
    'cl-apollo-pharm',
    'cl-worli-heart',
    'cl-dadar-care',
    'cl-parel-endo',
    'cl-thane-med',
    'cl-chembur-ped',
    'cl-vashi-ortho',
    'cl-nerul-diab',
  ];

  let seq = 1;

  // 1. Generate 24 days of historical visits (2026-11-01 to 2026-11-24): ~34 calls/day
  for (let day = 1; day <= 24; day++) {
    const dateStr = `2026-11-${day.toString().padStart(2, '0')}`;
    const repsToday = BUSINESS_EXECUTIVES;

    repsToday.forEach((rep, rIdx) => {
      // 5 calls per rep = 35 calls/day
      const callsCount = 5;
      for (let c = 0; c < callsCount; c++) {
        const clinicId =
          standardClinicIds[(day * 3 + rIdx * 5 + c) % standardClinicIds.length];
        const clinic = clinicMap.get(clinicId)!;
        const startHour = 9 + c * 2;
        const startMin = Math.floor(seeded(day * 100 + rIdx * 10 + c) * 20);

        // Rule 9 deliberate clustering for Rohan Kulkarni in the trailing 7 days (Nov 19–25)
        let durationSec = 420 + Math.floor(seeded(seq * 7) * 540); // normal 7-16 min
        if (rep.id === 'be-rohan' && day >= 19) {
          // Mean ~130s (2:10), stddev ~7s
          const clusterOffsets = [124, 132, 128, 136, 130];
          durationSec = clusterOffsets[(day + c) % clusterOffsets.length];
        }

        const arrival = ts(dateStr, startHour, startMin, 0);
        const departure = arrival + durationSec * 1000;

        // Small realistic GPS jitter within 35m
        const jitterLat = (seeded(seq + 11) - 0.5) * 0.0003;
        const jitterLng = (seeded(seq + 23) - 0.5) * 0.0003;

        const basePob = 1500 + Math.floor(seeded(seq * 13) * 900);
        const photoChoice =
          clinic.entity_id === 'ent-apollo-hosp'
            ? PHOTO_HOSPITAL
            : clinic.entity_id === 'ent-apollo-pharm'
            ? PHOTO_PHARMACY
            : PHOTO_CLINIC;

        // Leave Nov 24 mostly approved, and a couple historical flags for audit variety
        const isHistSpike = day === 21 && rIdx === 0 && c === 2;
        const isHistGeofence = day === 22 && rIdx === 4 && c === 1;
        const status: FieldVisit['status'] =
          isHistGeofence ? 'REJECTED' : 'APPROVED';

        raw.push(
          makeVisit({
            visit_id: `VIS-H-${day.toString().padStart(2, '0')}-${seq++}`,
            rep_id: rep.id,
            clinic_id: clinic.id,
            clinic_entity_id: clinic.entity_id,
            doctor_name: clinic.doctor_name,
            doctor_category: clinic.doctor_category,
            entity_name: clinic.entity_name,
            zone: clinic.zone,
            date: dateStr,
            status,
            arrival_gps: {
              lat: clinic.registered_gps.lat + (isHistGeofence ? 0.0042 : jitterLat),
              lng: clinic.registered_gps.lng + jitterLng,
            },
            arrival_ts: arrival,
            departure_ts: departure,
            arrival_photo: photoChoice,
            exit_photo: photoChoice,
            pob_amount: isHistSpike ? 6900 : basePob,
            samples_delivered: 2,
            call_notes: `${UNIQUE_NOTES_POOL[(seq + day) % UNIQUE_NOTES_POOL.length]} [Visit #${seq} on ${dateStr}]`,
            camp_tag_id: null,
            approver_id: CURRENT_RSM.id,
            approval_ts: ts(dateStr, 20, 15, 0),
            approval_mode: isHistGeofence
              ? 'REJECTED'
              : isHistSpike
              ? 'INDIVIDUAL_REVIEW'
              : rep.id === 'be-rohan' && day >= 19
              ? 'INDIVIDUAL_REVIEW'
              : 'BATCH_CLEAN',
            override_reason_code: null,
            coaching_note: isHistGeofence
              ? 'Arrival GPS logged 465m outside clinic perimeter; please verify on-site.'
              : null,
          })
        );
      }
    });
  }

  // Seed a specific note for Arjun on 2026-11-22 so Scenario 13 (Duplicate notes within 7 days) triggers today
  const duplicateNoteText =
    'Discussed Metformin SR 500mg prescription retention and shared updated titration card with Dr. Suresh Menon.';
  raw.push(
    makeVisit({
      visit_id: 'VIS-HIST-NOTE-REF',
      rep_id: 'be-arjun',
      clinic_id: 'cl-sugarcare',
      clinic_entity_id: 'ent-sugarcare',
      doctor_name: 'Dr. Suresh Menon',
      doctor_category: 'Diabetologist',
      entity_name: 'Metro Diabetes Centre',
      zone: 'North Metro',
      date: '2026-11-22',
      status: 'APPROVED',
      arrival_gps: { lat: 19.11765, lng: 72.90605 },
      arrival_ts: ts('2026-11-22', 16, 10, 0),
      departure_ts: ts('2026-11-22', 16, 22, 0),
      arrival_photo: PHOTO_CLINIC,
      exit_photo: PHOTO_CLINIC,
      pob_amount: 1850,
      samples_delivered: 2,
      call_notes: duplicateNoteText,
      camp_tag_id: null,
      approver_id: CURRENT_RSM.id,
      approval_ts: ts('2026-11-22', 20, 30, 0),
      approval_mode: 'BATCH_CLEAN',
    })
  );

  // 2. TODAY (2026-11-25) — All 16 PRD Test Scenarios + realistic daily calls (all COMPLETED, pending EOD review)
  // Scenario 1: Ordinary call -> Clean
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-001',
      rep_id: 'be-arjun',
      clinic_id: 'cl-carewell',
      clinic_entity_id: 'ent-carewell',
      doctor_name: 'Dr. Rahul Sharma',
      doctor_category: 'General Physician',
      entity_name: 'Carewell Medical Clinic',
      zone: 'North Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.05965, lng: 72.82954 },
      arrival_ts: ts(TODAY_DATE, 9, 10, 0),
      departure_ts: ts(TODAY_DATE, 9, 24, 0), // 14 min
      arrival_photo: PHOTO_CLINIC,
      exit_photo: PHOTO_CLINIC,
      pob_amount: 1650,
      samples_delivered: 2,
      call_notes: 'Detailed respiratory antibiotic portfolio; clinic confirmed stock order for Friday.',
      camp_tag_id: null,
      scenario_number: 1,
    })
  );

  // Scenario 2: Missing exit photo -> Suspicious (Rule 1)
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-002',
      rep_id: 'be-priya',
      clinic_id: 'cl-ortho-plus',
      clinic_entity_id: 'ent-ortho-plus',
      doctor_name: 'Dr. Nikhil Bansal',
      doctor_category: 'Orthopedic',
      entity_name: 'OrthoPlus Bone & Joint',
      zone: 'North Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.09853, lng: 72.84522 },
      arrival_ts: ts(TODAY_DATE, 9, 30, 0),
      departure_ts: ts(TODAY_DATE, 9, 43, 0),
      arrival_photo: PHOTO_CLINIC,
      exit_photo: null,
      pob_amount: 1900,
      samples_delivered: 2,
      call_notes: 'Reviewed post-fracture calcium supplement uptake with Dr. Bansal.',
      camp_tag_id: null,
      scenario_number: 2,
    })
  );

  // Scenario 3: Geofence breach (450m from clinic.registered_gps) -> Suspicious (Rule 2)
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-003',
      rep_id: 'be-priya',
      clinic_id: 'cl-sugarcare',
      clinic_entity_id: 'ent-sugarcare',
      doctor_name: 'Dr. Suresh Menon',
      doctor_category: 'Diabetologist',
      entity_name: 'Metro Diabetes Centre',
      zone: 'North Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      // ~450m north of 19.1176, 72.9060 (0.00405 deg lat ≈ 450m)
      arrival_gps: { lat: 19.12165, lng: 72.9060 },
      arrival_ts: ts(TODAY_DATE, 10, 45, 0),
      departure_ts: ts(TODAY_DATE, 10, 58, 0),
      arrival_photo: PHOTO_CLINIC,
      exit_photo: PHOTO_CLINIC,
      pob_amount: 1750,
      samples_delivered: 1,
      call_notes: 'Discussed basal insulin titration outcomes and left patient starter kits.',
      camp_tag_id: null,
      scenario_number: 3,
    })
  );

  // Scenario 4: Fabricated duplicate location (2 calls, same GPS, unrelated clinic entities, no camp tag) -> Suspicious (Rule 3)
  const fabricatedGps = { lat: 19.01782, lng: 72.84781 };
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-004A',
      rep_id: 'be-karthik',
      clinic_id: 'cl-city-hosp',
      clinic_entity_id: 'ent-city-hosp',
      doctor_name: 'Dr. Pradeep Kulkarni',
      doctor_category: 'General Physician',
      entity_name: 'City Hospital',
      zone: 'South Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: fabricatedGps,
      arrival_ts: ts(TODAY_DATE, 9, 20, 0),
      departure_ts: ts(TODAY_DATE, 9, 32, 0),
      arrival_photo: PHOTO_HOSPITAL,
      exit_photo: PHOTO_HOSPITAL,
      pob_amount: 1450,
      samples_delivered: 2,
      call_notes: 'Reviewed general fever management protocol at City Hospital OPD.',
      camp_tag_id: null,
      scenario_number: 4,
    }),
    makeVisit({
      visit_id: 'VIS-2026-004B',
      rep_id: 'be-ananya',
      clinic_id: 'cl-apollo-pharm',
      clinic_entity_id: 'ent-apollo-pharm',
      doctor_name: 'Dr. Neha Kapoor',
      doctor_category: 'Pediatrician',
      entity_name: 'Apollo Pharmacy & Polyclinic',
      zone: 'South Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.02412, lng: 72.84212 }, // wait: Scenario 4 requires SAME GPS across two unrelated clinic entities! Let's check distance from cl-apollo-pharm? If cl-apollo-pharm is ~850m away, Rule 2 would also fire, which is fine (still Suspicious), OR if both entities sit near that coordinate without being same entity_id. Let's use fabricatedGps so Rule 3 fires explicitly!
      arrival_ts: ts(TODAY_DATE, 10, 15, 0),
      departure_ts: ts(TODAY_DATE, 10, 27, 0),
      arrival_photo: PHOTO_PHARMACY,
      exit_photo: PHOTO_PHARMACY,
      pob_amount: 1600,
      samples_delivered: 1,
      call_notes: 'Checked pediatric syrup inventory and spoke with clinic consultant.',
      camp_tag_id: null,
      scenario_number: 4,
    })
  );
  // Make sure VIS-2026-004B uses exact fabricatedGps so Rule 3 fires cleanly!
  raw[raw.length - 1].arrival_gps = fabricatedGps;

  // Scenario 5: Hospital, 3 doctors, same GPS, same clinic_entity_id, no overlap -> Clean (Modifier 12)
  const apolloHospGps = { lat: 19.07602, lng: 72.87771 };
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-005A',
      rep_id: 'be-priya',
      clinic_id: 'cl-apollo-d1',
      clinic_entity_id: 'ent-apollo-hosp',
      doctor_name: 'Dr. Arvind Deshpande',
      doctor_category: 'Cardiologist',
      entity_name: 'Apollo Multispecialty Hospital',
      zone: 'North Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: apolloHospGps,
      arrival_ts: ts(TODAY_DATE, 12, 5, 0),
      departure_ts: ts(TODAY_DATE, 12, 16, 0),
      arrival_photo: PHOTO_HOSPITAL,
      exit_photo: PHOTO_HOSPITAL,
      pob_amount: 2100,
      samples_delivered: 3,
      call_notes: 'Met Dr. Deshpande in Cardiology Wing A regarding anti-platelet adherence.',
      camp_tag_id: null,
      scenario_number: 5,
    }),
    makeVisit({
      visit_id: 'VIS-2026-005B',
      rep_id: 'be-priya',
      clinic_id: 'cl-apollo-d2',
      clinic_entity_id: 'ent-apollo-hosp',
      doctor_name: 'Dr. Meera Krishnan',
      doctor_category: 'Diabetologist',
      entity_name: 'Apollo Multispecialty Hospital',
      zone: 'North Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: apolloHospGps,
      arrival_ts: ts(TODAY_DATE, 12, 22, 0),
      departure_ts: ts(TODAY_DATE, 12, 34, 0),
      arrival_photo: PHOTO_HOSPITAL,
      exit_photo: PHOTO_HOSPITAL,
      pob_amount: 1950,
      samples_delivered: 2,
      call_notes: 'Updated Dr. Krishnan in Endocrinology Wing B on SGLT2i clinical study.',
      camp_tag_id: null,
      scenario_number: 5,
    }),
    makeVisit({
      visit_id: 'VIS-2026-005C',
      rep_id: 'be-priya',
      clinic_id: 'cl-apollo-d3',
      clinic_entity_id: 'ent-apollo-hosp',
      doctor_name: 'Dr. Sanjay Bhat',
      doctor_category: 'Orthopedic',
      entity_name: 'Apollo Multispecialty Hospital',
      zone: 'North Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: apolloHospGps,
      arrival_ts: ts(TODAY_DATE, 12, 40, 0),
      departure_ts: ts(TODAY_DATE, 12, 51, 0),
      arrival_photo: PHOTO_HOSPITAL,
      exit_photo: PHOTO_HOSPITAL,
      pob_amount: 1800,
      samples_delivered: 2,
      call_notes: 'Reviewed Vitamin D3 60K weekly compliance protocol with Dr. Bhat in Wing C.',
      camp_tag_id: null,
      scenario_number: 5,
    })
  );

  // Scenario 6: Travel infeasibility (~100 km/h between two calls) -> Suspicious (Rule 4)
  // From Nerul (19.0330, 73.0197) to Thane (19.2183, 72.9781) is ~21.1 km.
  // At 100 km/h, travel time = 12.6 min (12m 39s). Let's make gap 12 minutes (~105 km/h).
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-006A',
      rep_id: 'be-dev',
      clinic_id: 'cl-nerul-diab',
      clinic_entity_id: 'ent-nerul-diab',
      doctor_name: 'Dr. Pooja Hegde',
      doctor_category: 'Diabetologist',
      entity_name: 'Nerul Metabolic Care',
      zone: 'West Zone',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.03302, lng: 73.01972 },
      arrival_ts: ts(TODAY_DATE, 10, 0, 0),
      departure_ts: ts(TODAY_DATE, 10, 12, 0),
      arrival_photo: PHOTO_CLINIC,
      exit_photo: PHOTO_CLINIC,
      pob_amount: 1850,
      samples_delivered: 2,
      call_notes: 'Completed morning metabolic clinic visit in Nerul Palm Beach sector.',
      camp_tag_id: null,
    }),
    makeVisit({
      visit_id: 'VIS-2026-006B',
      rep_id: 'be-dev',
      clinic_id: 'cl-thane-med',
      clinic_entity_id: 'ent-thane-med',
      doctor_name: 'Dr. Rajeshwari Iyer',
      doctor_category: 'General Physician',
      entity_name: 'Thane Medicity Clinic',
      zone: 'East Zone',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.21832, lng: 72.97812 },
      arrival_ts: ts(TODAY_DATE, 10, 24, 0), // 12 min gap over 21.1 km = 105 km/h
      departure_ts: ts(TODAY_DATE, 10, 38, 0),
      arrival_photo: PHOTO_CLINIC,
      exit_photo: PHOTO_CLINIC,
      pob_amount: 1600,
      samples_delivered: 1,
      call_notes: 'Conducted GP detailing session at Thane Medicity Clinic.',
      camp_tag_id: null,
      scenario_number: 6,
    })
  );

  // Scenario 7: Overlapping timestamps (Call B's arrival before Call A's departure, same rep) -> Suspicious (Rule 5)
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-007A',
      rep_id: 'be-ananya',
      clinic_id: 'cl-chembur-ped',
      clinic_entity_id: 'ent-chembur-ped',
      doctor_name: 'Dr. Ashwini Deshmukh',
      doctor_category: 'Pediatrician',
      entity_name: 'Chembur Child Care',
      zone: 'East Zone',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.05222, lng: 72.90051 },
      arrival_ts: ts(TODAY_DATE, 11, 30, 0),
      departure_ts: ts(TODAY_DATE, 11, 48, 0),
      arrival_photo: PHOTO_CLINIC,
      exit_photo: PHOTO_CLINIC,
      pob_amount: 1450,
      samples_delivered: 2,
      call_notes: 'Reviewed pediatric probiotic formulation trials with Dr. Ashwini.',
      camp_tag_id: null,
    }),
    makeVisit({
      visit_id: 'VIS-2026-007B',
      rep_id: 'be-ananya',
      clinic_id: 'cl-vashi-ortho',
      clinic_entity_id: 'ent-vashi-ortho',
      doctor_name: 'Dr. Gaurav Malhotra',
      doctor_category: 'Orthopedic',
      entity_name: 'Vashi Spine & Ortho',
      zone: 'West Zone',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.07712, lng: 72.99861 },
      arrival_ts: ts(TODAY_DATE, 11, 41, 0), // 7 min BEFORE Call A departed at 11:48!
      departure_ts: ts(TODAY_DATE, 11, 56, 0),
      arrival_photo: PHOTO_CLINIC,
      exit_photo: PHOTO_CLINIC,
      pob_amount: 1700,
      samples_delivered: 1,
      call_notes: 'Detailed orthopedic topical analgesic gel to Dr. Malhotra.',
      camp_tag_id: null,
      scenario_number: 7,
    })
  );

  // Scenario 8: Short duration (90 seconds, no camp tag) -> Review (Rule 6)
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-008',
      rep_id: 'be-arjun',
      clinic_id: 'cl-ortho-plus',
      clinic_entity_id: 'ent-ortho-plus',
      doctor_name: 'Dr. Nikhil Bansal',
      doctor_category: 'Orthopedic',
      entity_name: 'OrthoPlus Bone & Joint',
      zone: 'North Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.09851, lng: 72.84521 },
      arrival_ts: ts(TODAY_DATE, 11, 15, 0),
      departure_ts: ts(TODAY_DATE, 11, 16, 30), // 90 seconds
      arrival_photo: PHOTO_CLINIC,
      exit_photo: PHOTO_CLINIC,
      pob_amount: 1650,
      samples_delivered: 1,
      call_notes: 'Quick drop-in between OPD surgeries to confirm bone density brochure delivery.',
      camp_tag_id: null,
      scenario_number: 8,
    })
  );

  // Scenario 9: Camp floor (95 seconds, camp_tag_id set) -> Clean (Modifier 11)
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-009',
      rep_id: 'be-karthik',
      clinic_id: 'cl-pcamp-1',
      clinic_entity_id: 'ent-pcamp-1',
      doctor_name: 'Dr. Camp Specialist 1',
      doctor_category: 'Diabetologist',
      entity_name: 'Planned Camp Booth 1',
      zone: 'East Zone',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.19721, lng: 72.96351 },
      arrival_ts: ts(TODAY_DATE, 10, 5, 0),
      departure_ts: ts(TODAY_DATE, 10, 6, 35), // 95 seconds!
      arrival_photo: PHOTO_CAMP,
      exit_photo: PHOTO_CAMP,
      pob_amount: 1400,
      samples_delivered: 3,
      call_notes: 'Camp booth check-in with Dr. Specialist 1 for glucose screening strips.',
      camp_tag_id: 'camp-planned-01',
      scenario_number: 9,
    })
  );

  // Scenario 10: POB spike (₹8,000 vs rep's trailing mean ₹1,500 / stddev ₹300) -> Review (Rule 7)
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-010',
      rep_id: 'be-arjun',
      clinic_id: 'cl-lifeline',
      clinic_entity_id: 'ent-lifeline',
      doctor_name: 'Dr. Kavita Gokhale',
      doctor_category: 'Cardiologist',
      entity_name: 'Lifeline Heart Care',
      zone: 'North Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.11362, lng: 72.86971 },
      arrival_ts: ts(TODAY_DATE, 13, 20, 0),
      departure_ts: ts(TODAY_DATE, 13, 36, 0),
      arrival_photo: PHOTO_CLINIC,
      exit_photo: PHOTO_CLINIC,
      pob_amount: 8000,
      samples_delivered: 4,
      call_notes: 'Clinic placed bulk quarterly cardiac formulary POB order for ₹8,000.',
      camp_tag_id: null,
      scenario_number: 10,
    })
  );

  // Scenario 11: Zero POB with samples (POB ₹0, samples_delivered > 0) -> Review (Rule 7)
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-011',
      rep_id: 'be-dev',
      clinic_id: 'cl-dadar-care',
      clinic_entity_id: 'ent-dadar-care',
      doctor_name: 'Dr. Sunita Patil',
      doctor_category: 'General Physician',
      entity_name: 'Dadar Family Health',
      zone: 'South Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.01952, lng: 72.84322 },
      arrival_ts: ts(TODAY_DATE, 14, 15, 0),
      departure_ts: ts(TODAY_DATE, 14, 27, 0),
      arrival_photo: PHOTO_CLINIC,
      exit_photo: PHOTO_CLINIC,
      pob_amount: 0,
      samples_delivered: 5,
      call_notes: 'Delivered 5 physician starter boxes; doctor deferred stockist POB until Monday.',
      camp_tag_id: null,
      scenario_number: 11,
    })
  );

  // Scenario 12: New rep (Sneha, visit_count = 4 for Cardiologist, POB ₹2,100 within South Metro zone avg ₹2,300 ± 520) -> Clean (Modifier 10)
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-012',
      rep_id: 'be-sneha',
      clinic_id: 'cl-worli-heart',
      clinic_entity_id: 'ent-worli-heart',
      doctor_name: 'Dr. Sameer Rao',
      doctor_category: 'Cardiologist',
      entity_name: 'Worli Heart Institute',
      zone: 'South Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.00912, lng: 72.81572 },
      arrival_ts: ts(TODAY_DATE, 10, 30, 0),
      departure_ts: ts(TODAY_DATE, 10, 46, 0),
      arrival_photo: PHOTO_HOSPITAL,
      exit_photo: PHOTO_HOSPITAL,
      pob_amount: 2100,
      samples_delivered: 2,
      call_notes: 'First territory detailing call with Dr. Sameer Rao; introduced lipid-lowering portfolio.',
      camp_tag_id: null,
      scenario_number: 12,
    }),
    // Second clean call for Sneha today
    makeVisit({
      visit_id: 'VIS-2026-012B',
      rep_id: 'be-sneha',
      clinic_id: 'cl-parel-endo',
      clinic_entity_id: 'ent-parel-endo',
      doctor_name: 'Dr. Vivek Chavan',
      doctor_category: 'Diabetologist',
      entity_name: 'Parel Endocrine Clinic',
      zone: 'South Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 18.99771, lng: 72.83761 },
      arrival_ts: ts(TODAY_DATE, 11, 20, 0),
      departure_ts: ts(TODAY_DATE, 11, 34, 0),
      arrival_photo: PHOTO_CLINIC,
      exit_photo: PHOTO_CLINIC,
      pob_amount: 1950,
      samples_delivered: 2,
      call_notes: 'Reviewed glycemic control brochure and confirmed nearby stockist availability.',
      camp_tag_id: null,
    })
  );

  // Scenario 13: Duplicate notes (matches Arjun's 2026-11-22 note hash within 7 days) -> Review (Rule 8)
  raw.push(
    makeVisit({
      visit_id: 'VIS-2026-013',
      rep_id: 'be-arjun',
      clinic_id: 'cl-sugarcare',
      clinic_entity_id: 'ent-sugarcare',
      doctor_name: 'Dr. Suresh Menon',
      doctor_category: 'Diabetologist',
      entity_name: 'Metro Diabetes Centre',
      zone: 'North Metro',
      date: TODAY_DATE,
      status: 'COMPLETED',
      arrival_gps: { lat: 19.11761, lng: 72.90601 },
      arrival_ts: ts(TODAY_DATE, 15, 0, 0),
      departure_ts: ts(TODAY_DATE, 15, 13, 0),
      arrival_photo: PHOTO_CLINIC,
      exit_photo: PHOTO_CLINIC,
      pob_amount: 1800,
      samples_delivered: 2,
      call_notes: duplicateNoteText,
      camp_tag_id: null,
      scenario_number: 13,
    })
  );

  // Scenario 14: Duration clustering (Rohan's 7-day distribution mean ~2:10, low variance) -> Review on every call that week (Rule 9)
  const rohanClinics = ['cl-dadar-care', 'cl-parel-endo', 'cl-worli-heart'];
  const rohanDurations = [128, 134, 126]; // ~2:08 - 2:14
  rohanClinics.forEach((cid, i) => {
    const clinic = clinicMap.get(cid)!;
    const arr = ts(TODAY_DATE, 10 + i * 2, 15, 0);
    const dep = arr + rohanDurations[i] * 1000;
    raw.push(
      makeVisit({
        visit_id: `VIS-2026-014-${i + 1}`,
        rep_id: 'be-rohan',
        clinic_id: clinic.id,
        clinic_entity_id: clinic.entity_id,
        doctor_name: clinic.doctor_name,
        doctor_category: clinic.doctor_category,
        entity_name: clinic.entity_name,
        zone: clinic.zone,
        date: TODAY_DATE,
        status: 'COMPLETED',
        arrival_gps: {
          lat: clinic.registered_gps.lat + 0.00003,
          lng: clinic.registered_gps.lng + 0.00003,
        },
        arrival_ts: arr,
        departure_ts: dep,
        arrival_photo: PHOTO_CLINIC,
        exit_photo: PHOTO_CLINIC,
        pob_amount: 1700 + i * 100,
        samples_delivered: 1,
        call_notes: `Rohan follow-up detailing call #${i + 1} with ${clinic.doctor_name} regarding chronic care therapy.`,
        camp_tag_id: null,
        scenario_number: 14,
      })
    );
  });

  // Scenario 15: Planned camp (14 more calls + Scenario 9's 1st call = 15 calls, same GPS, camp_tag_id pre-set) -> Clean, all 15
  for (let i = 2; i <= 15; i++) {
    const cid = `cl-pcamp-${i}`;
    const clinic = clinicMap.get(cid)!;
    const arr = ts(TODAY_DATE, 10, 10 + i * 4, 0);
    const dep = arr + 110 * 1000; // 110s each (would fail 2-min floor without Modifier 11!)
    raw.push(
      makeVisit({
        visit_id: `VIS-2026-015-${i.toString().padStart(2, '0')}`,
        rep_id: 'be-karthik',
        clinic_id: clinic.id,
        clinic_entity_id: clinic.entity_id,
        doctor_name: clinic.doctor_name,
        doctor_category: clinic.doctor_category,
        entity_name: clinic.entity_name,
        zone: clinic.zone,
        date: TODAY_DATE,
        status: 'COMPLETED',
        arrival_gps: { lat: 19.19721, lng: 72.96351 },
        arrival_ts: arr,
        departure_ts: dep,
        arrival_photo: PHOTO_CAMP,
        exit_photo: PHOTO_CAMP,
        pob_amount: 1200 + (i % 4) * 150,
        samples_delivered: 2,
        call_notes: `Planned Thane camp consultation touch with ${clinic.doctor_name} at Booth ${i}.`,
        camp_tag_id: 'camp-planned-01',
        scenario_number: 15,
      })
    );
  }

  // Scenario 16: Unplanned camp (15 calls, same GPS, no camp tag) -> Review, all 15, with "Confirm as camp" offered
  // Use sequential 3-min touches (180s >= 120s floor, no overlap) by be-dev in afternoon so ONLY Rule 3 cluster fires
  for (let i = 1; i <= 15; i++) {
    const cid = `cl-ucamp-${i}`;
    const clinic = clinicMap.get(cid)!;
    const startTotalMin = 15 * 60 + (i - 1) * 4;
    const hh = Math.floor(startTotalMin / 60);
    const mm = startTotalMin % 60;
    const arr = ts(TODAY_DATE, hh, mm, 0);
    const dep = arr + 180 * 1000; // 3 min each
    raw.push(
      makeVisit({
        visit_id: `VIS-2026-016-${i.toString().padStart(2, '0')}`,
        rep_id: 'be-dev',
        clinic_id: clinic.id,
        clinic_entity_id: clinic.entity_id,
        doctor_name: clinic.doctor_name,
        doctor_category: clinic.doctor_category,
        entity_name: clinic.entity_name,
        zone: clinic.zone,
        date: TODAY_DATE,
        status: 'COMPLETED',
        arrival_gps: { lat: 19.08611, lng: 72.90821 },
        arrival_ts: arr,
        departure_ts: dep,
        arrival_photo: PHOTO_CAMP,
        exit_photo: PHOTO_CAMP,
        pob_amount: 1350 + (i % 3) * 100,
        samples_delivered: 2,
        call_notes: `Ghatkopar community outreach touch ${i} with ${clinic.doctor_name}.`,
        camp_tag_id: null,
        scenario_number: 16,
      })
    );
  }

  // Seed ASSIGNED visits for Today across BE accounts so reps can log arrival & exit proofs live
  const assignedSeeds: { repId: string; clinicId: string; hour: number; min: number }[] = [
    { repId: 'be-arjun', clinicId: 'cl-carewell', hour: 16, min: 0 },
    { repId: 'be-arjun', clinicId: 'cl-lifeline', hour: 16, min: 45 },
    { repId: 'be-arjun', clinicId: 'cl-apollo-d1', hour: 17, min: 30 },
    { repId: 'be-priya', clinicId: 'cl-sugarcare', hour: 16, min: 15 },
    { repId: 'be-priya', clinicId: 'cl-ortho-plus', hour: 17, min: 0 },
    { repId: 'be-priya', clinicId: 'cl-apollo-d2', hour: 17, min: 45 },
    { repId: 'be-rohan', clinicId: 'cl-dadar-care', hour: 16, min: 10 },
    { repId: 'be-rohan', clinicId: 'cl-parel-endo', hour: 17, min: 0 },
    { repId: 'be-sneha', clinicId: 'cl-worli-heart', hour: 16, min: 0 },
    { repId: 'be-sneha', clinicId: 'cl-dadar-care', hour: 16, min: 45 },
    { repId: 'be-sneha', clinicId: 'cl-parel-endo', hour: 17, min: 30 },
    { repId: 'be-karthik', clinicId: 'cl-thane-med', hour: 16, min: 20 },
    { repId: 'be-karthik', clinicId: 'cl-chembur-ped', hour: 17, min: 15 },
    { repId: 'be-ananya', clinicId: 'cl-chembur-ped', hour: 16, min: 10 },
    { repId: 'be-ananya', clinicId: 'cl-city-hosp', hour: 17, min: 0 },
    { repId: 'be-dev', clinicId: 'cl-vashi-ortho', hour: 18, min: 0 },
    { repId: 'be-dev', clinicId: 'cl-nerul-diab', hour: 18, min: 45 },
  ];

  assignedSeeds.forEach((seed, idx) => {
    const clinic = clinicMap.get(seed.clinicId);
    if (!clinic) return;
    const schedTs = ts(TODAY_DATE, seed.hour, seed.min, 0);
    raw.push(
      makeVisit({
        visit_id: `VIS-ASSIGN-${(idx + 1).toString().padStart(3, '0')}`,
        rep_id: seed.repId,
        clinic_id: clinic.id,
        clinic_entity_id: clinic.entity_id,
        doctor_name: clinic.doctor_name,
        doctor_category: clinic.doctor_category,
        entity_name: clinic.entity_name,
        zone: clinic.zone,
        date: TODAY_DATE,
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
      })
    );
  });

  // Run the deterministic triage engine across the full 25-day dataset!
  const evaluatedVisits = runDeterministicTriage(raw, {
    clinics: CLINIC_MASTER,
    reps: BUSINESS_EXECUTIVES,
    camps: INITIAL_CAMPS,
    repBaselines: REP_BASELINES,
    zoneBaselines: ZONE_BASELINES,
  });

  // Build initial audit trail from historical approved/rejected calls
  const repMap = new Map(BUSINESS_EXECUTIVES.map((r) => [r.id, r]));
  const auditLogs: AuditLogEntry[] = evaluatedVisits
    .filter((v) => v.status === 'APPROVED' || v.status === 'REJECTED')
    .sort((a, b) => (b.approval_ts ?? 0) - (a.approval_ts ?? 0))
    .slice(0, 80)
    .map((v, idx) => ({
      audit_id: `AUD-HIST-${1000 + idx}`,
      visit_id: v.visit_id,
      date: v.date,
      rep_id: v.rep_id,
      rep_name: repMap.get(v.rep_id)?.name ?? v.rep_id,
      doctor_name: v.doctor_name,
      entity_name: v.entity_name,
      decision: v.status === 'REJECTED' ? 'REJECTED' : 'APPROVED',
      approval_mode: v.approval_mode ?? 'BATCH_CLEAN',
      bucket_label: v.risk_bucket,
      flag_reasons: v.flag_reasons,
      approver_id: v.approver_id ?? CURRENT_RSM.id,
      approval_ts: v.approval_ts ?? v.departure_ts + 3600000,
      override_reason_code: v.override_reason_code,
      coaching_note: v.coaching_note,
      arrival_photo: v.arrival_photo,
      exit_photo: v.exit_photo,
      pob_amount: v.pob_amount,
    }));

  return {
    visits: evaluatedVisits,
    auditLogs,
  };
}
