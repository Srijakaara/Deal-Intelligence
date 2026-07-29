import { Link } from 'react-router-dom';
import {
  Radar,
  FileText,
  ShieldCheck,
  Users2,
  Layers,
  Landmark,
  Database,
  Building2,
  FolderOpen,
  FileSpreadsheet,
  Network,
  Cpu,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

const PILLARS = [
  {
    icon: Radar,
    label: 'Pillar 1',
    title: 'Opportunity Signalling',
    description: 'AI scanning of filings, news, transcripts, and alt-data signals potential M&A / capital-raise events.',
    bullets: ['Filings + transcript scanning', 'News + market-signal ingestion', 'Alt-data corroboration', 'Confidence-scored proposals'],
  },
  {
    icon: FileText,
    label: 'Pillar 2',
    title: 'Pitch + Model Automation',
    description: 'Agentic preparation of pitch decks and financial models from company-specific templates.',
    bullets: ['Template-driven deck generation', 'Financial-model automation', 'Retrieval-grounded content', 'One-click override with reason code'],
  },
  {
    icon: ShieldCheck,
    label: 'Pillar 3',
    title: 'Diligence Copilot',
    description: 'AI-accelerated data-room diligence with red-flag detection and summarisation.',
    bullets: ['Data-room document summarisation', 'Red-flag detection', 'Severity-scored clause review', 'Confirm / dismiss workflow'],
  },
  {
    icon: Users2,
    label: 'Pillar 4',
    title: 'Relationship Memory',
    description: 'Every meeting, every pitch, every deal — captured to make the next interaction smarter.',
    bullets: ['Engagement-isolated memory', 'Historical deal-outcome recall', 'Relationship-timeline tracking', 'Weekly learning-signal capture'],
  },
];

const DATA_RESOURCES = [
  { icon: Database, name: 'Bloomberg + Refinitiv', description: 'Market data terminal & cross-asset analytics' },
  { icon: Landmark, name: 'Capitaline', description: 'Indian corporate & financial database' },
  { icon: Building2, name: 'Salesforce CRM', description: 'Relationship & deal-pipeline records' },
  { icon: FolderOpen, name: 'Data-Room Platforms', description: 'Diligence document repositories' },
  { icon: FileSpreadsheet, name: 'Excel + PowerPoint Pipelines', description: 'Pitch-deck & financial-model automation' },
  { icon: Network, name: 'Compounding Memory', description: 'pgvector + OpenSearch + Neo4j rule & lineage graph' },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-[var(--surface-sunken)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface-raised)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-600 text-white">
              <Radar className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-[var(--ink)]">Deal Intelligence</span>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-600 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-700 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Hero */}
        <section className="flex flex-col items-center py-16 text-center sm:py-24">
          <span className="inline-flex items-center gap-2 rounded-full bg-navy-100 px-4 py-1.5 text-xs font-semibold text-navy-700 dark:bg-navy-800 dark:text-navy-100">
            <Cpu className="h-3.5 w-3.5" />
            Intelligent Deal Origination &amp; Advisory — POC
          </span>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight text-[var(--ink)] sm:text-5xl">
            Faster deal signal, <span className="text-navy-600 dark:text-navy-300">human-governed</span> origination decisions.
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            Opportunity Signalling, Pitch + Model Automation, Diligence Copilot, and Relationship Memory —
            working together so every deal across Meridian Securities' 40-50 annual mandates moves from
            signal to pitch to close faster, while every decision stays explainable and auditable.
          </p>
          <div className="mt-8 flex items-center gap-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-navy-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 transition-colors"
            >
              Sign In to Explore
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#pillars" className="text-sm font-medium text-navy-600 hover:underline dark:text-navy-300">
              See the four pillars
            </a>
          </div>
        </section>

        {/* Pillars */}
        <section id="pillars" className="border-t border-[var(--border)] py-16 sm:py-20">
          <div className="flex flex-col items-center text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-navy-100 px-4 py-1.5 text-xs font-semibold text-navy-700 dark:bg-navy-800 dark:text-navy-100">
              <Layers className="h-3.5 w-3.5" />4 Capability Pillars
            </span>
            <h2 className="mt-5 text-2xl font-bold text-[var(--ink)] sm:text-3xl">
              AI that serves every dimension of deal origination
            </h2>
            <p className="mt-3 max-w-xl text-sm text-[var(--ink-muted)]">
              Four integrated AI systems, each with its own model, each compounding value with every deal.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((p) => (
              <div key={p.title} className="rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-5">
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-100 text-navy-700 dark:bg-navy-800 dark:text-navy-100">
                    <p.icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                    {p.label}
                  </span>
                </div>
                <div className="mt-4 text-base font-bold text-[var(--ink)]">{p.title}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">{p.description}</p>
                <ul className="mt-4 space-y-1.5">
                  {p.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-1.5 text-xs text-[var(--ink)]">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 flex-none text-success" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Data resources */}
        <section className="border-t border-[var(--border)] py-16 sm:py-20">
          <div className="flex flex-col items-center text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-navy-100 px-4 py-1.5 text-xs font-semibold text-navy-700 dark:bg-navy-800 dark:text-navy-100">
              <Database className="h-3.5 w-3.5" />
              Data Resources
            </span>
            <h2 className="mt-5 text-2xl font-bold text-[var(--ink)] sm:text-3xl">Data Resources</h2>
            <p className="mt-3 max-w-xl text-sm text-[var(--ink-muted)]">
              The systems and data sources we use to power this platform.
            </p>
          </div>

          <div className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {DATA_RESOURCES.map((d) => (
                <div key={d.name} className="flex items-start gap-3 rounded-xl bg-[var(--surface-sunken)] p-4">
                  <div className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-navy-100 text-navy-700 dark:bg-navy-800 dark:text-navy-100">
                    <d.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--ink)]">{d.name}</div>
                    <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{d.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-[var(--border)] py-16 sm:py-20">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-600 text-white">
              <Cpu className="h-5 w-5" />
            </div>
            <h2 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">Ready to see it live?</h2>
            <p className="max-w-xl text-sm text-[var(--ink-muted)]">
              Sign in as any of the demo personas and explore the full platform — Operational User,
              Domain Lead, Business Executive, Auditor, or Administrator. All mock data, zero setup.
            </p>
            <Link
              to="/login"
              className="mt-2 inline-flex items-center gap-2 rounded-lg bg-navy-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 transition-colors"
            >
              Sign In to Explore
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] bg-[var(--surface-raised)] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 text-center sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-navy-600 text-white">
              <Radar className="h-3.5 w-3.5" />
            </div>
            <span className="text-sm font-bold text-[var(--ink)]">Deal Intelligence</span>
          </div>
          <p className="text-xs text-[var(--ink-muted)]">
            Intelligent Deal Origination &amp; Advisory · Meridian Securities (Synthetic) · Prototype
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Kaara AI Use Case Build Factory · Hypothesis HYP-CM-002 · Confidential POC environment
          </p>
        </div>
      </footer>
    </div>
  );
}
