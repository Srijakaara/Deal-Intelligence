import type {
  Decision,
  AuditEvent,
  PlatformUser,
  AutonomyRow,
  ReleaseGate,
  RedFlag,
  TimelineEntry,
  Pillar,
  Segment,
  ValueBand,
} from '../types';

// Deterministic PRNG so the seed data is stable across reloads
let seed = 42;
function rand() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}
function randInt(min: number, max: number) {
  return Math.floor(rand() * (max - min + 1)) + min;
}
function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

const companies = [
  'Aravalli Industries', 'Bhavani Textiles', 'Coral Bay Logistics', 'Deccan Pharma',
  'Everest Foods', 'Falcon Steel', 'Ganga Retail', 'Harbor Fintech', 'Indus Motors',
  'Jaipur Gems', 'Konkan Shipping', 'Lakeview Realty', 'Malabar Spices', 'Nilgiri Tea Co',
  'Orion Semiconductors', 'Prakash Energy', 'Quartz Data Systems', 'Ranthambore Hospitality',
  'Sundaram Agro', 'Trident Healthcare', 'Udaipur Ceramics', 'Vindhya Cements',
  'Whitefield Software', 'Yamuna Power', 'Zenith Apparel', 'Aster Diagnostics',
  'Brightpath Logistics', 'Coastal Renewables', 'Delta Composites', 'Emberline Media',
];

const bankers = ['R. Sharma', 'A. Iyer', 'K. Nair', 'S. Chatterjee', 'M. Reddy', 'P. Desai'];

const pillars: Pillar[] = ['signals', 'pitch', 'diligence', 'relationship'];
const segments: Segment[] = ['Retail', 'HNI', 'Corporate', 'Institutional'];
const valueBands: ValueBand[] = ['Low', 'Medium', 'High'];
const eventTypes = ['M&A', 'Capital Raise', 'Debt Refinancing', 'IPO Signal'];
const sources = ['Regulatory Filing', 'News Wire', 'Earnings Transcript', 'Alt-Data Feed'];
const templates = ['Sector Standard v3', 'Cross-Border M&A v2', 'Growth Equity v4', 'Restructuring v1'];

const modelVersions: Record<Pillar, string> = {
  signals: 'signal-detect-v2.3.1',
  pitch: 'pitch-gen-v1.8.0',
  diligence: 'diligence-nlp-v3.1.0',
  relationship: 'relationship-graph-v1.4.2',
};

function rationaleFor(pillar: Pillar, company: string, confidence: number): string {
  switch (pillar) {
    case 'signals':
      return `${company} shows a ${confidence}% pattern match against historical pre-transaction signatures — filing cadence, transcript language shift, and counterparty network changes align with prior deal-precursor cases in this sector.`;
    case 'pitch':
      return `Pitch content was generated using ${company}'s sector template, grounded in the latest comparable-transaction set and the firm's internal valuation methodology. Confidence reflects data completeness and comp-set freshness.`;
    case 'diligence':
      return `Document set for ${company} was parsed and cross-referenced against standard risk clause libraries; flagged items reflect deviation from market-standard terms or missing disclosures.`;
    default:
      return `Relationship graph for ${company} was updated from recent interaction cadence, deal-stage movement, and cross-referenced signal history, strengthening the entity's compounding profile.`;
  }
}

function reasonCodeFor(status: string): string | undefined {
  if (status === 'rejected') return pick(['Insufficient evidence', 'Data quality concern', 'Out of mandate', 'Duplicate of existing case']);
  if (status === 'edited') return pick(['Corrected valuation assumption', 'Updated comp set', 'Adjusted confidence band', 'Refined rationale wording']);
  return undefined;
}

export function generateDecisions(): Decision[] {
  const decisions: Decision[] = [];
  let counter = 1;

  for (const pillar of pillars) {
    const count = pillar === 'signals' ? 22 : pillar === 'pitch' ? 16 : pillar === 'diligence' ? 14 : 18;
    for (let i = 0; i < count; i++) {
      const company = pick(companies);
      const forceAutoApproved = i === 0;
      const confidence = forceAutoApproved ? randInt(90, 99) : randInt(52, 99);
      const segment = pick(segments);
      const valueBand = pick(valueBands);
      const age = randInt(0, 45);
      const isPending = forceAutoApproved || pillar === 'relationship' ? false : rand() < 0.32;
      const status = forceAutoApproved ? 'approved' : isPending ? 'pending' : pick(['approved', 'approved', 'edited', 'rejected'] as const);
      const state = confidence >= 90 && !isPending ? 'auto' : confidence < 65 ? 'exception' : 'hitl';

      const d: Decision = {
        id: `${pillar.slice(0, 3).toUpperCase()}-${String(counter).padStart(4, '0')}`,
        title: pillar === 'signals' ? `${pick(eventTypes)} Signal` :
               pillar === 'pitch' ? `Pitch Deck & Model` :
               pillar === 'diligence' ? `Diligence Review` : `Relationship Update`,
        company,
        pillar,
        status,
        state,
        confidence,
        segment,
        valueBand,
        rationale: rationaleFor(pillar, company, confidence),
        createdAt: daysAgo(age),
        resolvedAt: isPending ? undefined : daysAgo(Math.max(0, age - randInt(0, 3))),
        modelVersion: modelVersions[pillar],
        assignedTo: pick(bankers),
        reasonCode: isPending ? undefined : reasonCodeFor(status),
      };

      if (pillar === 'signals') {
        d.eventType = pick(eventTypes);
        d.source = pick(sources);
      } else if (pillar === 'pitch') {
        d.template = pick(templates);
      } else if (pillar === 'diligence') {
        d.dataRoom = `${company} Data Room`;
        d.docsTotal = randInt(40, 220);
        d.docsProcessed = Math.round(d.docsTotal * (isPending ? rand() * 0.8 + 0.1 : 1));
        d.redFlagsOpen = randInt(0, 9);
      } else {
        d.relationshipOwner = pick(bankers);
        d.lastInteraction = daysAgo(randInt(0, 20));
        d.memorySignalCount = randInt(1, 22);
      }

      decisions.push(d);
      counter++;
    }
  }
  return decisions;
}

export function generateAuditLog(decisions: Decision[]): AuditEvent[] {
  const events: AuditEvent[] = [];
  let id = 1;
  for (const d of decisions) {
    events.push({
      id: `AUD-${String(id++).padStart(5, '0')}`,
      decisionId: d.id,
      actor: 'system',
      action: 'created',
      timestamp: d.createdAt,
      detail: `${d.pillar} case created for ${d.company} via ${d.modelVersion}`,
    });
    if (d.status !== 'pending') {
      events.push({
        id: `AUD-${String(id++).padStart(5, '0')}`,
        decisionId: d.id,
        actor: d.assignedTo,
        action: d.status,
        timestamp: d.resolvedAt || d.createdAt,
        detail: d.reasonCode ? `Marked ${d.status} — ${d.reasonCode}` : `Marked ${d.status}`,
      });
    }
  }
  return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function generatePlatformUsers(): PlatformUser[] {
  return [
    { id: 'U-001', name: 'Rohan Sharma', email: 'rohan.sharma@meridiansec.com', role: 'operational', lastLogin: daysAgo(0), status: 'active' },
    { id: 'U-002', name: 'Ananya Iyer', email: 'ananya.iyer@meridiansec.com', role: 'operational', lastLogin: daysAgo(1), status: 'active' },
    { id: 'U-003', name: 'Karthik Nair', email: 'karthik.nair@meridiansec.com', role: 'auditor', lastLogin: daysAgo(2), status: 'active' },
    { id: 'U-004', name: 'Sohini Chatterjee', email: 'sohini.chatterjee@meridiansec.com', role: 'executive', lastLogin: daysAgo(3), status: 'active' },
    { id: 'U-005', name: 'Manoj Reddy', email: 'manoj.reddy@meridiansec.com', role: 'admin', lastLogin: daysAgo(0), status: 'active' },
    { id: 'U-006', name: 'Priya Desai', email: 'priya.desai@meridiansec.com', role: 'operational', lastLogin: daysAgo(9), status: 'suspended' },
  ];
}

export function generateAutonomyRows(): AutonomyRow[] {
  const rows: AutonomyRow[] = [];
  let id = 1;
  for (const segment of segments) {
    for (const valueBand of valueBands) {
      const locked = valueBand === 'High' && segment !== 'Retail';
      rows.push({
        id: `AUT-${id++}`,
        segment,
        valueBand,
        threshold: valueBand === 'High' ? 95 : valueBand === 'Medium' ? 88 : 80,
        enabled: locked ? false : rand() > 0.3,
        locked,
      });
    }
  }
  return rows;
}

export function generateReleaseGates(): ReleaseGate[] {
  return pillars.map((pillar, i) => {
    const biasDisparity = randInt(1, 12);
    return {
      id: `GATE-${i + 1}`,
      pillar,
      modelName: modelVersions[pillar].split('-v')[0],
      version: modelVersions[pillar].split('-v')[1],
      modelCard: 'pass',
      biasReport: biasDisparity > 8 ? 'warning' : 'pass',
      rollbackPlan: 'pass',
      biasDisparity,
      status: biasDisparity > 8 ? 'pending' : 'approved',
    };
  });
}

export function generateRedFlags(decisions: Decision[]): RedFlag[] {
  const diligenceDecisions = decisions.filter((d) => d.pillar === 'diligence');
  const flags: RedFlag[] = [];
  let id = 1;
  const clauses = [
    'Change-of-control clause lacks standard carve-out',
    'Indemnification cap below market median',
    'Missing environmental liability disclosure',
    'Non-compete term exceeds jurisdiction limit',
    'Related-party transaction not fully disclosed',
    'IP assignment clause ambiguous on contractor work product',
    'Debt covenant breach not flagged in financials',
    'Pending litigation disclosure incomplete',
  ];
  for (const d of diligenceDecisions) {
    const n = d.redFlagsOpen ?? 0;
    for (let i = 0; i < n; i++) {
      flags.push({
        id: `RF-${String(id++).padStart(4, '0')}`,
        dataRoom: d.dataRoom || `${d.company} Data Room`,
        clause: pick(clauses),
        severity: pick(['High', 'Medium', 'Low']),
        sourceDoc: `${d.company.replace(/\s/g, '_')}_Doc_${randInt(1, 40)}.pdf`,
        confidence: randInt(70, 98),
        status: 'open',
      });
    }
  }
  return flags;
}

export function generateTimelines(decisions: Decision[]): TimelineEntry[] {
  const relDecisions = decisions.filter((d) => d.pillar === 'relationship');
  const entries: TimelineEntry[] = [];
  let id = 1;
  for (const d of relDecisions) {
    const n = randInt(3, 7);
    for (let i = 0; i < n; i++) {
      const type = pick(['meeting', 'pitch', 'deal-event', 'signal'] as const);
      entries.push({
        id: `TL-${String(id++).padStart(4, '0')}`,
        entity: d.company,
        type,
        date: daysAgo(randInt(0, 180)),
        detail:
          type === 'meeting' ? `Relationship review call with ${d.relationshipOwner}` :
          type === 'pitch' ? `Pitch deck shared for ${pick(['growth capital', 'M&A advisory', 'refinancing'])} mandate` :
          type === 'deal-event' ? `Deal stage moved to ${pick(['Term Sheet', 'Diligence', 'Closing', 'Mandate Signed'])}` :
          `New opportunity signal detected`,
      });
    }
  }
  return entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
