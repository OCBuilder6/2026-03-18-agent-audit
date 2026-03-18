"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AgentModel {
  id: string;
  name: string;
  inputPer1M: number;
  outputPer1M: number;
  provider: string;
}

interface AgentConfig {
  name: string;
  model: string;
  callsPerDay: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  color: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const MODELS: AgentModel[] = [
  { id: "claude-sonnet-4", name: "Claude Sonnet 4", inputPer1M: 3.0, outputPer1M: 15.0, provider: "Anthropic" },
  { id: "gpt-4o", name: "GPT-4o", inputPer1M: 2.5, outputPer1M: 10.0, provider: "OpenAI" },
  { id: "gemini-2-pro", name: "Gemini 2 Pro", inputPer1M: 1.25, outputPer1M: 5.0, provider: "Google" },
  { id: "claude-haiku-4", name: "Claude Haiku 4", inputPer1M: 0.8, outputPer1M: 4.0, provider: "Anthropic" },
  { id: "gpt-4o-mini", name: "GPT-4o mini", inputPer1M: 0.15, outputPer1M: 0.6, provider: "OpenAI" },
  { id: "llama-3-70b", name: "Llama 3 70B", inputPer1M: 0.59, outputPer1M: 0.79, provider: "Meta (hosted)" },
];

const AGENT_COLORS = [
  "bg-blue-500",
  "bg-violet-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-rose-500",
];

const DEFAULT_AGENTS: AgentConfig[] = [
  { name: "Support Triage", model: "gpt-4o-mini", callsPerDay: 850, avgInputTokens: 1200, avgOutputTokens: 400, color: "bg-blue-500" },
  { name: "Code Review", model: "claude-sonnet-4", callsPerDay: 120, avgInputTokens: 3500, avgOutputTokens: 1200, color: "bg-violet-500" },
  { name: "Invoice Parser", model: "claude-haiku-4", callsPerDay: 400, avgInputTokens: 800, avgOutputTokens: 200, color: "bg-emerald-500" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calcDailyCost(agent: AgentConfig): number {
  const model = MODELS.find((m) => m.id === agent.model);
  if (!model) return 0;
  const inputCost = (agent.callsPerDay * agent.avgInputTokens * model.inputPer1M) / 1_000_000;
  const outputCost = (agent.callsPerDay * agent.avgOutputTokens * model.outputPer1M) / 1_000_000;
  return inputCost + outputCost;
}

function formatMoney(n: number): string {
  if (n >= 1000) return `$${(n / 1000).toFixed(1)}k`;
  if (n >= 100) return `$${n.toFixed(0)}`;
  return `$${n.toFixed(2)}`;
}

function AnimatedNumber({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(0);

  useEffect(() => {
    const start = ref.current;
    const end = value;
    const duration = 600;
    const startTime = Date.now();

    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(start + (end - start) * eased);
      if (progress < 1) requestAnimationFrame(tick);
      else ref.current = end;
    };

    requestAnimationFrame(tick);
  }, [value]);

  return (
    <span>
      {prefix}
      {display >= 1000
        ? `${(display / 1000).toFixed(1)}k`
        : display >= 100
        ? display.toFixed(0)
        : display.toFixed(2)}
      {suffix}
    </span>
  );
}

// ─── Components ───────────────────────────────────────────────────────────────

function Nav() {
  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h2l1.5-4 3 8 1.5-4H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="font-semibold text-slate-900 text-sm tracking-tight">AgentAudit</span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm text-slate-600">
          <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
          <a href="#calculator" className="hover:text-slate-900 transition-colors">Cost Calculator</a>
          <a href="#pricing" className="hover:text-slate-900 transition-colors">Pricing</a>
        </div>
        <div className="flex items-center gap-3">
          <a href="#pricing" className="hidden md:block text-sm text-slate-600 hover:text-slate-900 transition-colors">Sign in</a>
          <a href="#pricing" className="bg-blue-600 text-white text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-blue-700 transition-colors">
            Start free trial
          </a>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section className="pt-32 pb-20 px-6 text-center max-w-4xl mx-auto">
      <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-full mb-8">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse inline-block"></span>
        Monitoring 12,400+ agents in production today
      </div>
      <h1 className="text-5xl md:text-6xl font-bold text-slate-900 leading-tight tracking-tight mb-6">
        Your AI agents are running.<br />
        <span className="text-blue-600">Do you know what they&apos;re doing?</span>
      </h1>
      <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
        AgentAudit gives engineering teams full observability over every AI agent in production — costs, errors, latency, and decisions. In real time.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <a href="#calculator" className="bg-blue-600 text-white font-semibold px-7 py-3.5 rounded-xl hover:bg-blue-700 transition-colors text-base">
          Calculate your agent costs →
        </a>
        <a href="#features" className="bg-slate-100 text-slate-700 font-semibold px-7 py-3.5 rounded-xl hover:bg-slate-200 transition-colors text-base">
          See how it works
        </a>
      </div>

      {/* Live stats bar */}
      <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-px bg-slate-100 rounded-2xl overflow-hidden border border-slate-100">
        {[
          { label: "Agents monitored", value: "12,400+", icon: "🤖" },
          { label: "Monthly spend tracked", value: "$2.8M", icon: "💰" },
          { label: "Errors caught this week", value: "48,200", icon: "🛡️" },
          { label: "Avg cost reduction", value: "34%", icon: "📉" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white px-6 py-5 text-center">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-xl font-bold text-slate-900">{stat.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
          <path d="M3 10a7 7 0 1 0 14 0A7 7 0 0 0 3 10Z" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M10 7v3l2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      ),
      title: "Real-time trace logs",
      description: "Every tool call, decision branch, and API request your agents make is logged with full context. Debug in seconds, not hours.",
      highlight: "< 50ms ingestion latency",
    },
    {
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
          <path d="M4 14l4-4 3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
      title: "Spend attribution",
      description: "Break down AI API costs by agent, model, user, or feature. Set budgets with automatic kill switches before costs spiral.",
      highlight: "Supports all major LLM providers",
    },
    {
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
          <path d="M10 3l1.5 4.5H16l-3.75 2.7 1.5 4.5L10 12l-3.75 2.7 1.5-4.5L4 7.5h4.5L10 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        </svg>
      ),
      title: "Anomaly detection",
      description: "ML-based alerts surface runaway loops, prompt injection attempts, hallucination spikes, and unusual output patterns automatically.",
      highlight: "98.6% true positive rate",
    },
    {
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
          <rect x="3" y="5" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M7 9h6M7 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      ),
      title: "Compliance audit trail",
      description: "Immutable, tamper-proof logs of every agent action. Supports SOC 2, HIPAA, and EU AI Act documentation requirements.",
      highlight: "Audit-ready exports in one click",
    },
    {
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
          <path d="M10 2a8 8 0 1 0 0 16A8 8 0 0 0 10 2Z" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M10 6v4l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      ),
      title: "Latency profiling",
      description: "Identify slow tool calls, model latency outliers, and cascading delays across multi-agent pipelines. P50/P95/P99 breakdown per step.",
      highlight: "Works with LangChain, CrewAI, Autogen",
    },
    {
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
          <path d="M5 10h10M5 6h10M5 14h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      ),
      title: "One-line SDK",
      description: "Add observability to any agent in under 5 minutes. Supports Python, TypeScript, and REST. No infrastructure changes required.",
      highlight: "npm install @agentaudit/sdk",
    },
  ];

  return (
    <section id="features" className="py-20 px-6 bg-slate-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Full observability, zero guesswork
          </h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto">
            Everything you need to understand, control, and optimize your AI agents — in one place.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="bg-white rounded-2xl p-6 border border-slate-100 hover:border-blue-100 hover:shadow-sm transition-all">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-3">{f.description}</p>
              <span className="inline-block bg-slate-50 text-slate-600 text-xs font-medium px-2.5 py-1 rounded-md border border-slate-100">
                {f.highlight}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Install the SDK",
      desc: "One line of code instruments your existing agent framework. Works with LangChain, AutoGen, CrewAI, and raw API calls.",
      code: "pip install agentaudit\n# or\nnpm install @agentaudit/sdk",
    },
    {
      step: "02",
      title: "Connect your agents",
      desc: "Wrap your agent with the AgentAudit context manager. All traces, costs, and decisions flow to your dashboard automatically.",
      code: 'from agentaudit import trace\n\n@trace(name="support-agent")\ndef run_agent(message):\n    return agent.run(message)',
    },
    {
      step: "03",
      title: "Set budgets & alerts",
      desc: "Define per-agent spend limits, error rate thresholds, and latency SLOs. Get Slack or PagerDuty alerts when agents misbehave.",
      code: '{\n  "daily_budget": "$50",\n  "error_rate_alert": "5%",\n  "latency_p95_ms": 3000\n}',
    },
    {
      step: "04",
      title: "Optimize continuously",
      desc: "Use AI-powered recommendations to rightsize models, batch calls, and cache common patterns. Most teams save 30–50% in the first month.",
      code: '✓ Switch invoice-parser to Haiku 4\n  → Save $180/month (-68%)\n✓ Cache 23% of support queries\n  → Save $340/month',
    },
  ];

  return (
    <section className="py-20 px-6 max-w-6xl mx-auto">
      <div className="text-center mb-14">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
          Up and running in 5 minutes
        </h2>
        <p className="text-slate-500 text-lg max-w-xl mx-auto">
          No infrastructure to manage. No complex integrations. Just plug in and see what your agents are doing.
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {steps.map((s) => (
          <div key={s.step} className="flex gap-5">
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-blue-600 text-white text-sm font-bold flex items-center justify-center">
              {s.step}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900 mb-1.5">{s.title}</h3>
              <p className="text-sm text-slate-500 mb-3 leading-relaxed">{s.desc}</p>
              <pre className="bg-slate-900 text-slate-200 text-xs p-3 rounded-xl overflow-x-auto font-mono leading-relaxed">
                {s.code}
              </pre>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Cost Calculator (Working Feature) ────────────────────────────────────────

function CostCalculator() {
  const [agents, setAgents] = useState<AgentConfig[]>(DEFAULT_AGENTS);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);

  const totalDaily = agents.reduce((sum, a) => sum + calcDailyCost(a), 0);
  const totalMonthly = totalDaily * 30;
  const totalAnnual = totalMonthly * 12;

  // Optimized suggestion: find the cheapest model with similar capability tier
  function getOptimizedCost(): number {
    return agents.reduce((sum, a) => {
      const current = MODELS.find((m) => m.id === a.model);
      if (!current) return sum + calcDailyCost(a);
      // Suggest downgrading to next cheaper model in same provider or haiku/mini
      const cheaper = MODELS.filter((m) => m.inputPer1M < current.inputPer1M);
      if (cheaper.length === 0) return sum + calcDailyCost(a);
      const best = cheaper.sort((a, b) => b.inputPer1M - a.inputPer1M)[0];
      const optimized: AgentConfig = { ...a, model: best.id };
      return sum + calcDailyCost(optimized);
    }, 0);
  }

  const optimizedDaily = getOptimizedCost();
  const savings = totalDaily - optimizedDaily;
  const savingsPct = totalDaily > 0 ? (savings / totalDaily) * 100 : 0;

  function addAgent() {
    if (agents.length >= 8) return;
    setAgents([
      ...agents,
      {
        name: `Agent ${agents.length + 1}`,
        model: "gpt-4o-mini",
        callsPerDay: 100,
        avgInputTokens: 1000,
        avgOutputTokens: 300,
        color: AGENT_COLORS[agents.length % AGENT_COLORS.length],
      },
    ]);
    setEditingIdx(agents.length);
  }

  function removeAgent(idx: number) {
    setAgents(agents.filter((_, i) => i !== idx));
    setEditingIdx(null);
  }

  function updateAgent(idx: number, patch: Partial<AgentConfig>) {
    setAgents(agents.map((a, i) => (i === idx ? { ...a, ...patch } : a)));
  }

  const maxCost = Math.max(...agents.map(calcDailyCost), 0.01);

  return (
    <section id="calculator" className="py-20 px-6 bg-slate-50">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            What are your agents actually costing?
          </h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto">
            Enter your agent configuration below. See your real AI spend — and how much you could save.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Agent list */}
          <div className="lg:col-span-3 space-y-3">
            {agents.map((agent, idx) => {
              const cost = calcDailyCost(agent);
              const pct = (cost / maxCost) * 100;
              const model = MODELS.find((m) => m.id === agent.model);
              const isEditing = editingIdx === idx;

              return (
                <div
                  key={idx}
                  className={`bg-white rounded-2xl border transition-all ${
                    isEditing ? "border-blue-200 shadow-sm" : "border-slate-100 hover:border-slate-200"
                  }`}
                >
                  <div
                    className="p-4 cursor-pointer"
                    onClick={() => setEditingIdx(isEditing ? null : idx)}
                  >
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${agent.color} flex-shrink-0`}></span>
                        <span className="font-medium text-slate-900 text-sm">{agent.name}</span>
                        <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md">
                          {model?.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-sm font-semibold text-slate-900">
                            {formatMoney(cost)}<span className="text-slate-400 font-normal">/day</span>
                          </div>
                          <div className="text-xs text-slate-400">{formatMoney(cost * 30)}/mo</div>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); removeAgent(idx); }}
                          className="text-slate-300 hover:text-rose-400 transition-colors ml-1"
                        >
                          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                            <path d="M4 8h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${agent.color} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                    <div className="mt-1.5 flex justify-between text-xs text-slate-400">
                      <span>{agent.callsPerDay.toLocaleString()} calls/day</span>
                      <span>~{((agent.avgInputTokens + agent.avgOutputTokens) / 1000).toFixed(1)}k tokens avg</span>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="px-4 pb-4 border-t border-slate-50 pt-3 grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-slate-500 block mb-1">Agent name</label>
                        <input
                          className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          value={agent.name}
                          onChange={(e) => updateAgent(idx, { name: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-500 block mb-1">Model</label>
                        <select
                          className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                          value={agent.model}
                          onChange={(e) => updateAgent(idx, { model: e.target.value })}
                        >
                          {MODELS.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.provider})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-500 block mb-1">Calls per day</label>
                        <input
                          type="number"
                          className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={agent.callsPerDay}
                          min={1}
                          onChange={(e) => updateAgent(idx, { callsPerDay: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-500 block mb-1">Avg input tokens</label>
                        <input
                          type="number"
                          className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={agent.avgInputTokens}
                          min={100}
                          onChange={(e) => updateAgent(idx, { avgInputTokens: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-500 block mb-1">Avg output tokens</label>
                        <input
                          type="number"
                          className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={agent.avgOutputTokens}
                          min={50}
                          onChange={(e) => updateAgent(idx, { avgOutputTokens: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                      <div className="flex items-end">
                        <div className="bg-blue-50 rounded-lg px-3 py-1.5 w-full text-center">
                          <div className="text-xs text-blue-600 font-medium">Monthly cost</div>
                          <div className="text-base font-bold text-blue-700">{formatMoney(cost * 30)}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <button
              onClick={addAgent}
              disabled={agents.length >= 8}
              className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 text-sm font-medium hover:border-blue-300 hover:text-blue-500 transition-colors disabled:opacity-40"
            >
              + Add another agent
            </button>
          </div>

          {/* Summary panel */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-100 p-5">
              <div className="text-sm font-medium text-slate-500 mb-4">Current spend estimate</div>
              <div className="space-y-3">
                {[
                  { label: "Daily", value: formatMoney(totalDaily) },
                  { label: "Monthly", value: formatMoney(totalMonthly) },
                  { label: "Annual", value: formatMoney(totalAnnual) },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-center">
                    <span className="text-slate-500 text-sm">{row.label}</span>
                    <span className="font-semibold text-slate-900">{row.value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-50">
                <div className="text-sm font-medium text-slate-500 mb-1">Model breakdown</div>
                {MODELS.filter((m) => agents.some((a) => a.model === m.id)).map((model) => {
                  const modelAgents = agents.filter((a) => a.model === model.id);
                  const modelCost = modelAgents.reduce((s, a) => s + calcDailyCost(a), 0);
                  const pct = totalDaily > 0 ? (modelCost / totalDaily) * 100 : 0;
                  return (
                    <div key={model.id} className="flex items-center gap-2 mt-2">
                      <div className="text-xs text-slate-500 w-24 truncate">{model.name}</div>
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full">
                        <div className="h-full bg-blue-400 rounded-full" style={{ width: `${pct}%` }}></div>
                      </div>
                      <div className="text-xs font-medium text-slate-700 w-14 text-right">{pct.toFixed(0)}%</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {savingsPct > 0 && (
              <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-5">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-emerald-600" viewBox="0 0 16 16" fill="none">
                      <path d="M3 10l3-3 2 2 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-emerald-900 mb-0.5">
                      Save up to {formatMoney(savings * 30)}/month
                    </div>
                    <div className="text-xs text-emerald-700">
                      AgentAudit detects {savingsPct.toFixed(0)}% cost reduction opportunity via model optimization and smart caching.
                    </div>
                  </div>
                </div>
              </div>
            )}

            <a
              href="#pricing"
              className="block w-full bg-blue-600 text-white text-center font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors text-sm"
            >
              Start monitoring these agents →
            </a>
            <p className="text-center text-xs text-slate-400">No credit card required · 14-day free trial</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const plans = [
    {
      name: "Starter",
      price: "$199",
      period: "/month",
      description: "For growing engineering teams deploying their first agents.",
      features: [
        "Up to 10 agents",
        "30-day trace history",
        "Cost tracking & alerts",
        "Slack notifications",
        "Basic anomaly detection",
        "Python + TypeScript SDK",
      ],
      cta: "Start free trial",
      highlight: false,
    },
    {
      name: "Scale",
      price: "$599",
      period: "/month",
      description: "For teams running agents in production at scale.",
      features: [
        "Unlimited agents",
        "90-day trace history",
        "Advanced anomaly detection",
        "Budget kill switches",
        "PagerDuty + Datadog integrations",
        "AI optimization recommendations",
        "SOC 2 audit exports",
        "Priority support",
      ],
      cta: "Start free trial",
      highlight: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "",
      description: "For regulated industries and large engineering orgs.",
      features: [
        "Everything in Scale",
        "1-year trace retention",
        "On-prem / VPC deployment",
        "HIPAA + EU AI Act support",
        "Custom SLAs",
        "Dedicated solutions engineer",
        "SAML SSO",
        "Custom integrations",
      ],
      cta: "Contact sales",
      highlight: false,
    },
  ];

  return (
    <section id="pricing" className="py-20 px-6 max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Simple, predictable pricing</h2>
        <p className="text-slate-500 text-lg max-w-xl mx-auto">
          Most teams recoup the cost of AgentAudit within the first week by catching runaway agents.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-2xl p-7 border flex flex-col ${
              plan.highlight
                ? "bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-100"
                : "bg-white border-slate-100"
            }`}
          >
            {plan.highlight && (
              <div className="text-xs font-semibold bg-white/20 text-white px-2.5 py-1 rounded-full inline-block self-start mb-4">
                Most popular
              </div>
            )}
            <div className={`text-sm font-medium mb-1 ${plan.highlight ? "text-blue-100" : "text-slate-500"}`}>
              {plan.name}
            </div>
            <div className="flex items-baseline gap-1 mb-2">
              <span className={`text-4xl font-bold ${plan.highlight ? "text-white" : "text-slate-900"}`}>
                {plan.price}
              </span>
              <span className={`text-sm ${plan.highlight ? "text-blue-200" : "text-slate-400"}`}>{plan.period}</span>
            </div>
            <p className={`text-sm mb-6 ${plan.highlight ? "text-blue-100" : "text-slate-500"}`}>{plan.description}</p>
            <ul className="space-y-2.5 flex-1 mb-7">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm">
                  <svg className={`w-4 h-4 flex-shrink-0 ${plan.highlight ? "text-blue-200" : "text-blue-500"}`} viewBox="0 0 16 16" fill="none">
                    <path d="M3 8l3.5 3.5L13 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span className={plan.highlight ? "text-blue-50" : "text-slate-600"}>{f}</span>
                </li>
              ))}
            </ul>
            <a
              href="#"
              className={`text-center py-3 rounded-xl font-semibold text-sm transition-colors ${
                plan.highlight
                  ? "bg-white text-blue-600 hover:bg-blue-50"
                  : plan.name === "Enterprise"
                  ? "border border-slate-200 text-slate-700 hover:bg-slate-50"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              {plan.cta}
            </a>
          </div>
        ))}
      </div>
      <p className="text-center text-sm text-slate-400 mt-6">
        All plans include a 14-day free trial. No credit card required. Cancel anytime.
      </p>
    </section>
  );
}

function Testimonials() {
  const quotes = [
    {
      quote: "We were spending $4,200/month on a support agent we thought cost $800. AgentAudit found a recursive tool-call loop on day one.",
      name: "Sarah Chen",
      role: "Head of AI, Clearpath Logistics",
      initials: "SC",
      color: "bg-blue-100 text-blue-700",
    },
    {
      quote: "Our compliance team requires an audit trail for every AI decision. AgentAudit made that a non-issue. We passed our SOC 2 review in hours.",
      name: "Marcus Webb",
      role: "CTO, Finlane Health",
      initials: "MW",
      color: "bg-violet-100 text-violet-700",
    },
    {
      quote: "We reduced our monthly LLM bill from $11k to $6.8k in the first week using the model optimization recommendations. Wild.",
      name: "Priya Nair",
      role: "Staff Engineer, Relay Commerce",
      initials: "PN",
      color: "bg-emerald-100 text-emerald-700",
    },
  ];

  return (
    <section className="py-20 px-6 bg-slate-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Trusted by AI engineering teams</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {quotes.map((q) => (
            <div key={q.name} className="bg-white rounded-2xl p-6 border border-slate-100">
              <div className="flex mb-3">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 text-amber-400" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M8 1l1.8 3.6L14 5.4l-3 2.9.7 4.1L8 10.4l-3.7 2 .7-4.1-3-2.9 4.2-.8L8 1Z"/>
                  </svg>
                ))}
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-4">&ldquo;{q.quote}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${q.color}`}>
                  {q.initials}
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-900">{q.name}</div>
                  <div className="text-xs text-slate-400">{q.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="py-20 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <div className="bg-blue-600 rounded-3xl px-8 py-14 text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Your agents are running 24/7.<br />Shouldn&apos;t you be watching?
          </h2>
          <p className="text-blue-100 text-lg mb-8 max-w-lg mx-auto">
            Start your free trial today. Connect your first agent in under 5 minutes. No infrastructure changes required.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="#pricing"
              className="bg-white text-blue-600 font-semibold px-7 py-3.5 rounded-xl hover:bg-blue-50 transition-colors"
            >
              Start 14-day free trial
            </a>
            <a
              href="#calculator"
              className="border border-blue-400 text-white font-semibold px-7 py-3.5 rounded-xl hover:bg-blue-700 transition-colors"
            >
              Calculate your savings
            </a>
          </div>
          <p className="text-blue-200 text-sm mt-5">No credit card required · Cancel anytime · GDPR compliant</p>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-100 py-10 px-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h2l1.5-4 3 8 1.5-4H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="font-semibold text-slate-900 text-sm">AgentAudit</span>
        </div>
        <div className="flex items-center gap-6 text-sm text-slate-500">
          <a href="#" className="hover:text-slate-900 transition-colors">Privacy</a>
          <a href="#" className="hover:text-slate-900 transition-colors">Terms</a>
          <a href="#" className="hover:text-slate-900 transition-colors">Docs</a>
          <a href="#" className="hover:text-slate-900 transition-colors">Status</a>
        </div>
        <p className="text-xs text-slate-400">© 2026 AgentAudit, Inc. All rights reserved.</p>
      </div>
    </footer>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <Nav />
      <Hero />
      <Features />
      <HowItWorks />
      <CostCalculator />
      <Testimonials />
      <Pricing />
      <CTA />
      <Footer />
    </main>
  );
}
