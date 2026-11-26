import {
  BusinessExecutive,
  CampTag,
  ClinicDoctorMaster,
  FieldVisit,
  FlagDetail,
  GeoPoint,
  RepBaseline,
  RiskBucket,
  ZoneBaseline,
} from '../types/triage';

const EARTH_RADIUS_M = 6371000;

export function haversineMeters(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function normalizeNoteText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function computeNoteHash(text: string): string {
  const norm = normalizeNoteText(text);
  let hash = 2166136261;
  for (let i = 0; i < norm.length; i++) {
    hash ^= norm.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function noteSimilarity(a: string, b: string): number {
  const normA = normalizeNoteText(a);
  const normB = normalizeNoteText(b);
  if (!normA || !normB) return 0;
  if (normA === normB) return 1;

  const tokensA = new Set(normA.split(' ').filter((t) => t.length > 2));
  const tokensB = new Set(normB.split(' ').filter((t) => t.length > 2));
  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let intersection = 0;
  tokensA.forEach((token) => {
    if (tokensB.has(token)) intersection += 1;
  });
  const union = tokensA.size + tokensB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function addDays(dateStr: string, deltaDays: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

function gpsClusterKey(date: string, gps: GeoPoint): string {
  // ~11m grid precision for grouping identical GPS pins
  return `${date}::${gps.lat.toFixed(4)},${gps.lng.toFixed(4)}`;
}

function isTriageEligible(status: FieldVisit['status']): boolean {
  return status === 'COMPLETED' || status === 'APPROVED' || status === 'REJECTED';
}

export interface TriageContext {
  clinics: ClinicDoctorMaster[];
  reps: BusinessExecutive[];
  camps: CampTag[];
  repBaselines: RepBaseline[];
  zoneBaselines: ZoneBaseline[];
}

export function runDeterministicTriage(
  rawVisits: FieldVisit[],
  ctx: TriageContext
): FieldVisit[] {
  const clinicById = new Map(ctx.clinics.map((c) => [c.id, c]));
  const repById = new Map(ctx.reps.map((r) => [r.id, r]));
  const campById = new Map(ctx.camps.map((c) => [c.camp_id, c]));
  const repBaselineMap = new Map(
    ctx.repBaselines.map((b) => [`${b.rep_id}::${b.doctor_category}`, b])
  );
  const zoneBaselineMap = new Map(
    ctx.zoneBaselines.map((b) => [`${b.zone}::${b.doctor_category}`, b])
  );

  const eligibleVisits = rawVisits.filter((v) => isTriageEligible(v.status));

  // Helper to resolve effective camp tag (explicit camp_tag_id OR remembered camp location on same date)
  const resolveEffectiveCamp = (v: FieldVisit): CampTag | null => {
    if (v.camp_tag_id && campById.has(v.camp_tag_id)) {
      return campById.get(v.camp_tag_id)!;
    }
    // Check if an approved camp exists for that date & GPS within 150m
    for (const camp of ctx.camps) {
      if (camp.date === v.date && haversineMeters(v.arrival_gps, camp.location_gps) <= 150) {
        return camp;
      }
    }
    return null;
  };

  // Precompute Rule 3 GPS clusters per date (excluding camp-tagged calls - Modifier 11)
  // Modifier 12: group by clinic_entity_id (or parent_hospital_id if part of same hospital)
  const gpsClusters = new Map<string, FieldVisit[]>();
  for (const v of eligibleVisits) {
    if (resolveEffectiveCamp(v)) continue; // Modifier 11 exempt
    const key = gpsClusterKey(v.date, v.arrival_gps);
    const list = gpsClusters.get(key) ?? [];
    list.push(v);
    gpsClusters.set(key, list);
  }

  // Precompute Rule 4 & Rule 5 sequential call order per rep per date
  const repDayCalls = new Map<string, FieldVisit[]>();
  for (const v of eligibleVisits) {
    const key = `${v.rep_id}::${v.date}`;
    const list = repDayCalls.get(key) ?? [];
    list.push(v);
    repDayCalls.set(key, list);
  }
  repDayCalls.forEach((list) => {
    list.sort((a, b) => a.arrival_ts - b.arrival_ts || a.departure_ts - b.departure_ts);
  });

  // Precompute Rule 9: Rep-level 7-day duration clustering (computed weekly / trailing 7 days)
  // For each (rep_id, date), inspect non-camp calls in [date - 6 days, date]
  const repClusteringCache = new Map<string, { flagged: boolean; meanSec: number; stddevSec: number; count: number }>();
  const checkRepDurationClustering = (repId: string, date: string) => {
    const cacheKey = `${repId}::${date}`;
    if (repClusteringCache.has(cacheKey)) return repClusteringCache.get(cacheKey)!;

    const windowStart = addDays(date, -6);
    const windowDurations = eligibleVisits
      .filter(
        (v) =>
          v.rep_id === repId &&
          v.date >= windowStart &&
          v.date <= date &&
          !resolveEffectiveCamp(v)
      )
      .map((v) => Math.max(0, (v.departure_ts - v.arrival_ts) / 1000));

    if (windowDurations.length < 5) {
      const res = { flagged: false, meanSec: 0, stddevSec: 0, count: windowDurations.length };
      repClusteringCache.set(cacheKey, res);
      return res;
    }

    const meanSec = windowDurations.reduce((acc, x) => acc + x, 0) / windowDurations.length;
    const variance =
      windowDurations.reduce((acc, x) => acc + Math.pow(x - meanSec, 2), 0) /
      windowDurations.length;
    const stddevSec = Math.sqrt(variance);

    // PRD Rule 9: Variance below threshold (stddev < 18s) AND mean within 20% of 2-min floor (120s -> <= 144s)
    const flagged = stddevSec < 18 && meanSec >= 100 && meanSec <= 144;
    const res = { flagged, meanSec, stddevSec, count: windowDurations.length };
    repClusteringCache.set(cacheKey, res);
    return res;
  };

  return rawVisits.map((visit) => {
    if (!isTriageEligible(visit.status)) {
      return {
        ...visit,
        risk_bucket: 'clean',
        flag_reasons: [],
        flag_details: [],
      };
    }

    const clinic = clinicById.get(visit.clinic_id);
    const rep = repById.get(visit.rep_id);
    const effectiveCamp = resolveEffectiveCamp(visit);
    const isCamp = Boolean(effectiveCamp);
    const flagDetails: FlagDetail[] = [];

    // Rule 1: Missing proof (Hard -> Suspicious)
    if (!visit.arrival_photo || !visit.exit_photo) {
      const missingWhich =
        !visit.arrival_photo && !visit.exit_photo
          ? 'arrival & exit photos'
          : !visit.arrival_photo
          ? 'arrival photo'
          : 'exit photo';
      flagDetails.push({
        ruleNumber: 1,
        ruleName: 'Missing proof',
        type: 'Hard',
        reason: `Rule 1 · Missing ${missingWhich}`,
      });
    }

    // Rule 2: Geofence deviation (Hard -> Suspicious)
    let geofenceDistM = 0;
    if (clinic) {
      geofenceDistM = Math.round(haversineMeters(visit.arrival_gps, clinic.registered_gps));
      if (geofenceDistM > 300) {
        flagDetails.push({
          ruleNumber: 2,
          ruleName: 'Geofence deviation',
          type: 'Hard',
          reason: `Rule 2 · Arrival GPS ${geofenceDistM}m from clinic (limit 300m)`,
        });
      }
    }

    // Rule 3: Duplicate clinic-entity GPS (Hard -> Suspicious, or Soft Review cluster >= 4 calls)
    // Modifier 11: Suppressed if camp-tagged
    // Modifier 12: Groups by clinic.entity_id / parent_hospital_id, never raw lat/long
    let unplannedClusterKey: string | null = null;
    if (!isCamp) {
      const clusterKey = gpsClusterKey(visit.date, visit.arrival_gps);
      const clusterVisits = gpsClusters.get(clusterKey) ?? [];
      const distinctEntities = new Set(
        clusterVisits.map((cv) => {
          const c = clinicById.get(cv.clinic_id);
          return c?.parent_hospital_id || cv.clinic_entity_id;
        })
      );

      if (distinctEntities.size >= 2) {
        if (clusterVisits.length >= 4) {
          // PRD Page 4 & Scenario 16: Unplanned camp cluster (>3-4 duplicate-GPS calls with no camp tag) -> Review with "Confirm as camp"
          unplannedClusterKey = clusterKey;
          flagDetails.push({
            ruleNumber: 3,
            ruleName: 'Unplanned camp GPS cluster',
            type: 'Soft',
            reason: `Rule 3 · ${clusterVisits.length} calls share GPS across ${distinctEntities.size} entities without camp tag`,
            modifierApplied: 'Candidate for Modifier 11 (Confirm as camp)',
          });
        } else {
          // Scenario 4: 2-3 unrelated clinic entities at same GPS -> Hard flag
          flagDetails.push({
            ruleNumber: 3,
            ruleName: 'Duplicate clinic-entity GPS',
            type: 'Hard',
            reason: `Rule 3 · Same GPS reused across ${distinctEntities.size} unrelated clinic entities`,
            modifierApplied: 'Modifier 12 (Entity-grouped)',
          });
        }
      }
    }

    // Rule 4 & Rule 5: Sequential travel speed & timestamp overlap per rep per day
    const daySequence = repDayCalls.get(`${visit.rep_id}::${visit.date}`) ?? [];
    const idxInDay = daySequence.findIndex((c) => c.visit_id === visit.visit_id);
    let impliedSpeedKmh: number | null = null;

    if (idxInDay > 0) {
      const prev = daySequence[idxInDay - 1];
      const gapMs = visit.arrival_ts - prev.departure_ts;

      // Rule 5: Time-sequence overlap (Hard -> Suspicious), suppressed by Modifier 11
      if (gapMs < 0 && !isCamp && !resolveEffectiveCamp(prev)) {
        const overlapMin = Math.max(1, Math.round(Math.abs(gapMs) / 60000));
        flagDetails.push({
          ruleNumber: 5,
          ruleName: 'Time-sequence overlap',
          type: 'Hard',
          reason: `Rule 5 · Arrived ${formatTime(visit.arrival_ts)} before prior call departed ${formatTime(prev.departure_ts)} (-${overlapMin}m)`,
        });
      } else if (gapMs > 0) {
        // Rule 4: Travel infeasibility (Hard -> Suspicious)
        const distMeters = haversineMeters(prev.arrival_gps, visit.arrival_gps);
        const hours = gapMs / 3600000;
        const speed = distMeters / 1000 / hours;
        impliedSpeedKmh = Math.round(speed);
        if (speed > 80 && distMeters > 500) {
          flagDetails.push({
            ruleNumber: 4,
            ruleName: 'Travel infeasibility',
            type: 'Hard',
            reason: `Rule 4 · Implied travel speed ${impliedSpeedKmh} km/h from prior call (limit 80 km/h)`,
          });
        }
      }
    }

    // Rule 6: Visit duration out of range (Soft -> Review)
    // Modifier 11: Camp-tagged calls use 30s floor instead of 120s
    const durationSec = Math.max(0, Math.round((visit.departure_ts - visit.arrival_ts) / 1000));
    const minFloorSec = isCamp ? 30 : 120;
    const maxCeilSec = 5400; // 90 min
    if (durationSec < minFloorSec || durationSec > maxCeilSec) {
      const label =
        durationSec < minFloorSec
          ? `Duration ${formatDuration(durationSec)}, below ${formatDuration(minFloorSec)} floor`
          : `Duration ${formatDuration(durationSec)}, above 90:00 ceiling`;
      flagDetails.push({
        ruleNumber: 6,
        ruleName: 'Visit duration out of range',
        type: 'Soft',
        reason: `Rule 6 · ${label}`,
        modifierApplied: isCamp ? 'Modifier 11 (Camp 30s floor)' : undefined,
      });
    }

    // Rule 7: POB anomaly (Soft -> Review)
    // Modifier 10: New-rep baseline fallback if visit_count < 10 for doctor category
    const repBaseline = repBaselineMap.get(`${visit.rep_id}::${visit.doctor_category}`);
    const useZoneFallback = !repBaseline || repBaseline.visit_count < 10;
    const zoneKey = `${rep?.zone || visit.zone}::${visit.doctor_category}`;
    const zoneBaseline = zoneBaselineMap.get(zoneKey);
    const activeBaseline = useZoneFallback ? zoneBaseline : repBaseline;

    if (visit.pob_amount === 0 && visit.samples_delivered > 0) {
      flagDetails.push({
        ruleNumber: 7,
        ruleName: 'POB anomaly',
        type: 'Soft',
        reason: `Rule 7 · POB ₹0 while ${visit.samples_delivered} samples marked delivered`,
      });
    } else if (activeBaseline) {
      const upperThreshold = activeBaseline.trailing_mean + 2 * activeBaseline.trailing_stddev;
      if (visit.pob_amount > upperThreshold) {
        flagDetails.push({
          ruleNumber: 7,
          ruleName: 'POB anomaly',
          type: 'Soft',
          reason: `Rule 7 · POB ₹${visit.pob_amount.toLocaleString('en-IN')} exceeds ${
            useZoneFallback ? 'zone' : 'rep'
          } upper bound ₹${Math.round(upperThreshold).toLocaleString('en-IN')}`,
          modifierApplied: useZoneFallback ? 'Modifier 10 (Zone fallback)' : undefined,
        });
      }
    }

    // Rule 8: Call-note duplication (Soft -> Review)
    // Matches exact or near-duplicate from same rep within trailing 7 days
    const window7Start = addDays(visit.date, -7);
    const currentHash = computeNoteHash(visit.call_notes);
    const dupMatch = eligibleVisits.find(
      (other) =>
        other.visit_id !== visit.visit_id &&
        other.rep_id === visit.rep_id &&
        other.date >= window7Start &&
        other.date <= visit.date &&
        other.arrival_ts <= visit.arrival_ts &&
        (computeNoteHash(other.call_notes) === currentHash ||
          noteSimilarity(other.call_notes, visit.call_notes) >= 0.85)
    );
    // Also allow symmetric detection if both were submitted on the same day or earlier match
    const anyOtherDup =
      dupMatch ||
      eligibleVisits.find(
        (other) =>
          other.visit_id !== visit.visit_id &&
          other.rep_id === visit.rep_id &&
          other.date >= window7Start &&
          other.date < visit.date &&
          (computeNoteHash(other.call_notes) === currentHash ||
            noteSimilarity(other.call_notes, visit.call_notes) >= 0.85)
      );

    if (anyOtherDup) {
      flagDetails.push({
        ruleNumber: 8,
        ruleName: 'Call-note duplication',
        type: 'Soft',
        reason: `Rule 8 · Note text matches call on ${anyOtherDup.date} (${anyOtherDup.doctor_name})`,
      });
    }

    // Rule 9: Rep-level duration clustering (Soft -> Review)
    if (!isCamp) {
      const clustering = checkRepDurationClustering(visit.rep_id, visit.date);
      if (clustering.flagged) {
        flagDetails.push({
          ruleNumber: 9,
          ruleName: 'Rep-level duration clustering',
          type: 'Soft',
          reason: `Rule 9 · 7-day mean ${formatDuration(clustering.meanSec)} (σ=${Math.round(
            clustering.stddevSec
          )}s) clustered near 2:00 floor`,
        });
      }
    }

    const hasHard = flagDetails.some((f) => f.type === 'Hard');
    const hasSoft = flagDetails.some((f) => f.type === 'Soft');
    const riskBucket: RiskBucket = hasHard ? 'suspicious' : hasSoft ? 'review' : 'clean';

    return {
      ...visit,
      camp_tag_id: effectiveCamp ? effectiveCamp.camp_id : visit.camp_tag_id,
      risk_bucket: riskBucket,
      flag_reasons: flagDetails.map((f) => f.reason),
      flag_details: flagDetails,
      unplanned_camp_cluster_key: unplannedClusterKey,
      geofence_distance_m: geofenceDistM,
      implied_speed_kmh: impliedSpeedKmh,
      used_zone_fallback: useZoneFallback,
    };
  });
}
