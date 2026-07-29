export type Role = 'operational' | 'auditor' | 'executive' | 'admin';

export type Pillar = 'signals' | 'pitch' | 'diligence' | 'relationship';

export type DecisionStatus = 'pending' | 'approved' | 'edited' | 'rejected';

export type DecisionState = 'auto' | 'hitl' | 'exception';

export type ValueBand = 'Low' | 'Medium' | 'High';

export type Segment = 'Retail' | 'HNI' | 'Corporate' | 'Institutional';

export interface Decision {
  id: string;
  title: string;
  company: string;
  pillar: Pillar;
  status: DecisionStatus;
  state: DecisionState;
  confidence: number; // 0-100
  segment: Segment;
  valueBand: ValueBand;
  rationale: string;
  createdAt: string; // ISO
  resolvedAt?: string;
  modelVersion: string;
  assignedTo: string;
  reasonCode?: string;
  // pillar-specific extras
  eventType?: string; // signals
  source?: string; // signals
  template?: string; // pitch
  dataRoom?: string; // diligence
  docsProcessed?: number;
  docsTotal?: number;
  redFlagsOpen?: number;
  relationshipOwner?: string; // relationship
  lastInteraction?: string;
  memorySignalCount?: number;
}

export interface AuditEvent {
  id: string;
  decisionId: string;
  actor: string;
  action: string;
  timestamp: string;
  detail: string;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  lastLogin: string;
  status: 'active' | 'suspended';
}

export interface AutonomyRow {
  id: string;
  segment: Segment;
  valueBand: ValueBand;
  threshold: number;
  enabled: boolean;
  locked: boolean;
}

export interface ReleaseGate {
  id: string;
  pillar: Pillar;
  modelName: string;
  version: string;
  modelCard: 'pass' | 'warning';
  biasReport: 'pass' | 'warning';
  rollbackPlan: 'pass' | 'warning';
  biasDisparity: number;
  status: 'approved' | 'pending';
}

export interface RedFlag {
  id: string;
  dataRoom: string;
  clause: string;
  severity: 'High' | 'Medium' | 'Low';
  sourceDoc: string;
  confidence: number;
  status: 'open' | 'confirmed' | 'dismissed';
}

export interface TimelineEntry {
  id: string;
  entity: string;
  type: 'meeting' | 'pitch' | 'deal-event' | 'signal';
  date: string;
  detail: string;
  linkDecisionId?: string;
}
