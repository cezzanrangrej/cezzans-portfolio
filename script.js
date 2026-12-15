/**
 * Cezzan Rangrej Portfolio — Interactive Architecture & UI Controller
 * Add your GitHub, LinkedIn, freelance URLs, and project repos in SITE_CONFIG below.
 */

const SITE_CONFIG = {
  email: "cezzan29@gmail.com",
  github: "https://github.com/cezzanrangrej",
  linkedin: "https://www.linkedin.com/in/cezzan-rangrej-2b8b9223a/",
  resumeUrl: "", // Optional external PDF URL; if empty, opens built-in print-ready LaTeX resume modal
  // To send emails directly from the browser (without opening a local mail app),
  // paste either a free Web3Forms access key OR a Formspree endpoint URL below:
  web3formsKey: "fea552b7-cce0-4252-bfb8-4d850cb9d023", // e.g. "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" from https://web3forms.com
  formEndpoint: "", // e.g. "https://formspree.io/f/xxxxxxxx" from https://formspree.io
  freelance: {
    prezzieBazaar: "https://www.prezziebazaar.in/", // e.g. "https://prezziebazaar.com"
    chefonic: "https://chefonic.co/", // e.g. "https://chefonic.in"
  },
  repos: {
    "talent-market-scout": "https://github.com/cezzanrangrej/talent-market-scout-agent",
    "url-shortener": "https://github.com/cezzanrangrej/t0tly",
    reconpilot: "https://github.com/cezzanrangrej/ReconPilot",
    lens: "",
  },
};

const PROJECTS = {
  "talent-market-scout": {
    tag: "01 // LANGGRAPH AGENT · HIRING INTELLIGENCE",
    title: "Talent Market Scout Agent",
    summary:
      "Ask a hiring question in plain English (like \"Senior Backend Engineer in Bengaluru\") and get back a validated market brief in JSON and Markdown. Built with LangGraph, it pulls live job postings from Adzuna and computes all salary, percentile, skill, and confidence numbers deterministically in Python.",
    stack: "Python · LangGraph · OpenAI · FastAPI · Adzuna API · Streamlit",
    highlights: [
      "Eliminated hallucinated salary figures across 6 live Adzuna India runs by isolating analytics in deterministic Python with guardrails and limiting the LLM to parsing and narrative.",
      "Automated sparse-query recovery within a 2-retry broadening cap by orchestrating a LangGraph workflow with human-in-the-loop clarification (interrupt() / Command(resume=...)).",
      "Ensured reliable live and offline execution, verified by 23 passing tests, by adding a mock run mode and deploying on Streamlit Cloud.",
    ],
    steps: [
      {
        name: "Intake & Clarify",
        role: "intake_node · clarify_node · reject_node",
        detail:
          "Parses the query, runs a domain guard and ambiguity check, loads currency preferences from InMemoryStore, and pauses via HITL interrupt() in clarify_node if clarification is needed.",
      },
      {
        name: "Plan & Fetch (Adzuna)",
        role: "plan_node · fetch_node · broaden_node",
        detail:
          "Builds a validated 2-query SearchPlan, fetches live postings from the Adzuna API with retries and cumulative dedupe, and widens via broaden_node (up to 2 retries) when unique postings < 15.",
      },
      {
        name: "Deterministic Analysis",
        role: "analyze_node · src/analytics.py",
        detail:
          "Calculates salary bands, percentiles, recency, skill counts, and confidence scores deterministically in Python while treating raw job posting text as untrusted data.",
      },
      {
        name: "MarketBrief Output",
        role: "brief_node · FastAPI SSE / Rich CLI",
        detail:
          "Validates the generated MarketBrief narrative against the computed numbers and returns structured JSON and Markdown via the Rich CLI (app.py) or FastAPI SSE UI (src/api.py).",
      },
    ],
    architectureNote:
      "Stateful LangGraph workflow with HITL interrupt/resume, up to 2 automatic search-broadening loops, deterministic Python analytics, and currency memory in InMemoryStore.",
    diagram: [
      {
        type: "node",
        title: "START · User Hiring Query",
        sub: "Rich CLI (app.py) or FastAPI + SSE UI (src/api.py)",
        accent: "ink",
      },
      { type: "connector" },
      {
        type: "node",
        title: "intake_node",
        sub: "Parse query · Domain guard · InMemoryStore prefs · Ambiguity check",
        accent: "lime",
      },
      { type: "connector", label: "Conditional Routing" },
      {
        type: "split",
        branches: [
          {
            label: "needs_clarification = True",
            blocks: [
              {
                type: "node",
                title: "clarify_node",
                sub: "HITL interrupt() & Command(resume=...)",
                accent: "pink",
              },
            ],
          },
          {
            label: "clear / out of domain",
            blocks: [
              {
                type: "node",
                title: "plan_node (or reject_node if off-topic)",
                sub: "Build validated 2-query SearchPlan",
                accent: "lime",
              },
            ],
          },
        ],
      },
      { type: "connector" },
      {
        type: "group",
        title: "Live Fetch & Adaptive Broadening Loop",
        columns: [
          {
            type: "node",
            title: "fetch_node",
            sub: "Adzuna API + retries + cumulative dedupe",
          },
          {
            type: "node",
            title: "broaden_node (retry < 2 & deduped < 15)",
            sub: "Drop seniority / 90d window, then expand city → state/country",
          },
        ],
      },
      { type: "connector", label: "fatal OR deduped >= 15 OR retry >= 2" },
      {
        type: "node",
        title: "analyze_node",
        sub: "src/analytics.py · Deterministic salary, volume, skills & confidence (0 LLM math)",
        accent: "lime",
      },
      { type: "connector" },
      {
        type: "node",
        title: "brief_node → END",
        sub: "Validated MarketBrief JSON + Markdown (checked against computed numbers)",
        accent: "ink",
      },
    ],
  },
  "url-shortener": {
    tag: "02 // HIGH-LEVEL DESIGN",
    title: "T0tly — URL Shortener with Analytics",
    summary:
      "Built a URL shortener with click analytics running 9 Uvicorn workers across 3 containers behind nginx, decoupling click logging from redirects to preserve low-latency serving under load.",
    stack: "Python · FastAPI · Redis · PostgreSQL · nginx · Docker · k6",
    highlights: [
      "Measured ~9k req/s at 97 ms p99 with analytics enabled and zero HTTP failures in a 12k-target k6 load test.",
      "Achieved 4.46 ms p99 with nginx-cached redirects in a separate 20k req/s target test.",
      "Traded guaranteed click delivery for non-blocking enqueueing using a bounded drop-on-overflow queue, batched PostgreSQL binary COPY, and asynchronous commits.",
    ],
    steps: [
      {
        name: "Nginx Reverse Proxy (:80)",
        role: "least_conn · keepalive 1024",
        detail:
          "Receives HTTP GET /code requests from clients/k6 and load-balances across 3 FastAPI containers (9 Uvicorn workers total); serves cached redirects at 4.46 ms p99.",
      },
      {
        name: "FastAPI Cluster (9 Workers)",
        role: "API 1, API 2, API 3 (3 Workers Each)",
        detail:
          "Executes short-code lookup through the L1/L2 cache hierarchy while firing non-blocking async click enqueueing off the critical redirect path.",
      },
      {
        name: "L1 TTLCache → Redis 7.4 (L2)",
        role: "50k / 180s L1 · io-threads 4 L2",
        detail:
          "Checks in-process L1 TTLCache (50k items, 180s TTL), falls back on L1 miss to Redis 7.4 (allkeys-lru, io-threads 4), and on L2 miss queries PostgreSQL 16 (urls table).",
      },
      {
        name: "Bounded Queue → PostgreSQL 16",
        role: "50k Queue · Streaming Binary COPY",
        detail:
          "Buffers click events in an in-memory bounded queue (50k maxsize) and drains in batches via Streaming Binary COPY with async_commit=off into the clicks table.",
      },
    ],
    architectureNote:
      "Dual-path high-level design: read lookups stay on L1/L2 caches while click analytics drain asynchronously via bounded queue + PostgreSQL binary COPY.",
    diagram: [
      {
        type: "node",
        title: "HTTP Client / Load Generator",
        sub: "k6 Load Test / Browser Traffic",
        accent: "ink",
      },
      { type: "connector", label: "HTTP GET /code" },
      {
        type: "node",
        title: "Nginx Reverse Proxy (:80)",
        sub: "least_conn · keepalive 1024",
        accent: "lime",
      },
      { type: "connector" },
      {
        type: "group",
        title: "FastAPI API Cluster (9 Uvicorn Workers)",
        columns: [
          { type: "node", title: "API 1", sub: "3 Workers" },
          { type: "node", title: "API 2", sub: "3 Workers" },
          { type: "node", title: "API 3", sub: "3 Workers" },
        ],
      },
      { type: "connector", label: "Dual Path from APICluster" },
      {
        type: "split",
        branches: [
          {
            label: "Redirect Read Path (Cache Layer)",
            blocks: [
              {
                type: "node",
                title: "L1 In-Process TTLCache",
                sub: "50k items · 180s TTL",
                accent: "lime",
              },
              { type: "connector", label: "L1 Miss" },
              {
                type: "node",
                title: "Redis 7.4 (L2 Cache)",
                sub: "io-threads 4 · allkeys-lru",
              },
              { type: "connector", label: "L2 Miss" },
              {
                type: "node",
                title: "PostgreSQL 16 · urls",
                sub: "Primary Source of Truth",
                accent: "ink",
              },
            ],
          },
          {
            label: "Async Analytics Path",
            blocks: [
              {
                type: "node",
                title: "Async Enqueue",
                sub: "Non-blocking from APICluster",
              },
              { type: "connector" },
              {
                type: "node",
                title: "In-Memory Bounded Queue",
                sub: "50k maxsize (drop-on-overflow)",
                accent: "pink",
              },
              { type: "connector", label: "Streaming Binary COPY (async_commit=off)" },
              {
                type: "node",
                title: "PostgreSQL 16 · clicks",
                sub: "Click Analytics Table",
                accent: "ink",
              },
            ],
          },
        ],
      },
    ],
  },
  reconpilot: {
    tag: "03 // RAZORPAY BUILDATHON · AI FINANCE CONTROLLER",
    title: "ReconPilot — An AI Finance Controller",
    summary:
      "Finance reconciliation system built for Razorpay's buildathon (AI Finance Controller track) combining deterministic Python/Decimal accounting rules with parallel multi-agent exception triage.",
    stack: "Python · FastAPI · React 18 · Vite · OpenRouter · Pydantic · SQLite",
    highlights: [
      "Matched 70–95% of transactions deterministically by implementing six accounting rules using Python and Decimal.",
      "Reduced AI token usage by over 90% by routing only ambiguous exceptions to parallel multi-agent investigation batches.",
      "Verified audit reliability with 304 passing tests, strict accounting-invariant enforcement, and immutable reconciliation trails in SQLite.",
    ],
    steps: [
      {
        name: "Step 1: Ingestion & Normalizer",
        role: "src/normalizer/ · Decimal Coerce",
        detail:
          "Ingests raw financial data feeds (Payments, Ledger, Bank Records) and applies strict Python Decimal coercion to eliminate floating-point drift.",
      },
      {
        name: "Step 2: Phase 1 Deterministic",
        role: "src/reconciliation.py · 6 Rules",
        detail:
          "Runs 6 strict rule checkers (Gross, Fee, Bank, Duplicate), resolving 70–95% of transactions instantly at zero LLM cost and isolating the remaining 5–30% exceptions.",
      },
      {
        name: "Step 3: Pre-Batch Proof & Partitioner",
        role: "pre_filter.py · batch_partitioner.py",
        detail:
          "Runs Python Decimal math proofs (0 LLM tokens, 0 API calls) to auto-resolve proven adjustments, then balances ambiguous exceptions by category to eliminate stragglers.",
      },
      {
        name: "Step 4: Parallel Maker / Checker Agents",
        role: "asyncio / Thread Workers",
        detail:
          "Investigator Agent (Maker/Proposer, read-only financial toolkit) sends proposed evidence to Verifier Agent (Checker/Auditor) under an unanimous consensus & safety policy.",
      },
      {
        name: "Step 5: Invariant Gate & Live Console",
        role: "ACID SQLite · FastAPI SSE · React 18",
        detail:
          "Enforces the Accounting Invariant Gate before ACID SQLite persistence, streaming audit trails over SSE from FastAPI to the React 18 + Vite 5-Stage Live Console.",
      },
    ],
    architectureNote:
      "5-stage deterministic-first architecture: 70–95% reconciled in Phase 1 + Pre-Batch Decimal proofs before Maker/Checker agents triage ambiguous exceptions.",
    diagram: [
      {
        type: "node",
        title: "Raw Financial Data Feeds",
        sub: "Payments · Ledger · Bank Records",
        accent: "ink",
      },
      { type: "connector" },
      {
        type: "node",
        title: "Step 1: Ingestion & Normalizer",
        sub: "src/normalizer/ · Strict Python Decimal Coerce",
      },
      { type: "connector" },
      {
        type: "node",
        title: "Step 2: Phase 1 Deterministic",
        sub: "src/reconciliation.py · 6 Strict Rule Checkers (Gross, Fee, Bank, Duplicate)",
        accent: "lime",
      },
      { type: "connector" },
      {
        type: "split",
        branches: [
          {
            label: "Fast Exit",
            blocks: [
              {
                type: "node",
                title: "RECONCILED (70–95%)",
                sub: "Zero LLM Cost · Instant",
                accent: "lime",
              },
            ],
          },
          {
            label: "Remaining 5–30%",
            blocks: [
              {
                type: "node",
                title: "EXCEPTIONS (5–30%)",
                sub: "Forwarded to Step 3",
                accent: "pink",
              },
            ],
          },
        ],
      },
      { type: "connector", label: "Exceptions Path" },
      {
        type: "node",
        title: "Step 3: Pre-Batch Proof Pass",
        sub: "src/agent/pre_filter.py · Python Decimal Math Proof (0 LLM Tokens, 0 API Calls)",
      },
      { type: "connector" },
      {
        type: "split",
        branches: [
          {
            label: "Proven by Math",
            blocks: [
              {
                type: "node",
                title: "AUTO_RESOLVED (Proven)",
                sub: "Deterministic Adjustment",
                accent: "lime",
              },
            ],
          },
          {
            label: "Needs Investigation",
            blocks: [
              {
                type: "node",
                title: "AMBIGUOUS EXCEPTIONS",
                sub: "Balanced Batch Partitioner (batch_partitioner.py): Category Diversification & Straggler Elimination",
                accent: "pink",
              },
            ],
          },
        ],
      },
      { type: "connector" },
      {
        type: "group",
        title: "Step 4: Parallel Batch Engine (asyncio / Thread Workers)",
        columns: [
          {
            type: "node",
            title: "Investigator Agent (Maker / Proposer)",
            sub: "Read-Only Financial Toolkit · Correlates Unmatched Context ==> Proposed Evidence",
          },
          {
            type: "node",
            title: "Verifier Agent (Checker / Auditor)",
            sub: "Conservative Audit Review · Cross-Checks Source Records",
          },
        ],
      },
      { type: "connector" },
      {
        type: "node",
        title: "Consensus & Safety Policy",
        sub: "Unanimous Agreement Check · Conservative Escalation",
      },
      { type: "connector" },
      {
        type: "split",
        branches: [
          {
            label: "Unanimous Consensus",
            blocks: [
              {
                type: "node",
                title: "AUTO_RESOLVED (LLM)",
                sub: "Consensus-Backed Fix",
                accent: "lime",
              },
            ],
          },
          {
            label: "Escalated",
            blocks: [
              {
                type: "node",
                title: "HUMAN_REVIEW",
                sub: "Breaks / Missing Records",
                accent: "orange",
              },
            ],
          },
        ],
      },
      { type: "connector", label: "Merge All Outcomes" },
      {
        type: "node",
        title: "Step 5: Final Resolution",
        sub: "Accounting Invariant Gate · ACID SQLite Persistence",
        accent: "ink",
      },
      { type: "connector" },
      {
        type: "group",
        title: "Delivery & Live Observability",
        columns: [
          {
            type: "node",
            title: "FastAPI Server",
            sub: "Audit Trails & SSE",
          },
          {
            type: "node",
            title: "React 18 + Vite",
            sub: "5-Stage Live Console (consumes SSE)",
          },
        ],
      },
    ],
  },
  lens: {
    tag: "04 // MAJOR PROJECT · TEAM OF 4 · RNSIT",
    title: "LENS — Linguistic Evaluation and Neutrality Studio",
    summary:
      "Auditable local LLM evaluation platform connecting controlled synthetic dataset generation, frozen study manifests, persistent Ollama execution, strict schema scoring, and paired behavioral analysis across 8,640 calls (2,880 discovery + 5,760 fresh-stem replication).",
    stack: "Next.js (TypeScript, Tailwind) · FastAPI · Pydantic · SQLAlchemy · SQLite (WAL) · Ollama",
    highlights: [
      "Evaluated 3 quantized models (Granite 3.3 2B, Llama 3.2 3B, Mistral 7B Q4_K_M) across 3 deterministic tasks (Prefix, Suffix, XOR) and 5 prompt conditions (8,640 calls, 0 runtime failures).",
      "Granite 3.3 2B reached 97.66% baseline prefix accuracy (29/32 full tables solved) but dropped −20.57 pp across invariant prompts, including 115/128 malformed responses under whitespace-modified XOR.",
      "Separated complete-table success and cross-task consistency from raw item accuracy — exposing Mistral's 50% constant-one XOR tables and Llama's 80.47% consistency despite only 25.00% joint correctness.",
    ],
    steps: [
      {
        name: "Dataset & Prompts",
        role: "Dataset Lab · Deterministic Labels",
        detail:
          "Generates seeded 8-char synthetic words (prefix na/zi + 4-char irrelevant stem + suffix ka/tu) across all 4 affix pairs per stem for Prefix, Suffix, and XOR tasks under 5 prompt conditions.",
      },
      {
        name: "Frozen Manifest",
        role: "Experiment Configuration",
        detail:
          "Freezes canonical item IDs, model digests, generation settings (temp 0, top-p 1, ctx 2,048), strict parser rules, and demonstration splits before execution starts.",
      },
      {
        name: "Persistent Job Queue & Ollama",
        role: "Local Worker · Ollama 0.40.4",
        detail:
          "Executes one quantized model at a time (granite3.3:2b, llama3.2:3b, mistral:7b-instruct) with pause/resume recovery, completing 8,640 calls with 0 runtime failures.",
      },
      {
        name: "Response Ledger",
        role: "SQLAlchemy · SQLite (WAL Mode)",
        detail:
          "Persists exact rendered prompts, raw model text, token usage, latency, and runtime status immutably in SQLite write-ahead logging mode.",
      },
      {
        name: "Strict Scoring & Paired Analysis",
        role: "Schema Contract · Stem Bootstrap",
        detail:
          "Separates valid binary/one-key JSON answers from malformed prose (e.g., 115 malformed Granite XOR responses), computing complete-table truth-table solves and 10,000-draw stem bootstraps.",
      },
      {
        name: "Next.js Dashboard & Exports",
        role: "11-Page Studio · Audit Bundles",
        detail:
          "11-page Next.js App Router workspace (Dataset lab, Monitor, Response comparison, Tokenization explorer, Research analytics) exporting JSONL, CSV, manifests, and SHA checksums.",
      },
    ],
    architectureNote:
      "End-to-end auditable local evaluation loop: every chart in the 11-page Next.js studio traces back to frozen manifests and immutable raw response rows in SQLite WAL.",
    diagram: [
      {
        type: "node",
        title: "Next.js App Router UI (TypeScript + Tailwind)",
        sub: "11 Pages: Dataset Lab · Model Registry · Experiment Studio · Monitor · Response Comparison · Research Analytics · Tokenization Explorer · Exports",
        accent: "ink",
      },
      { type: "connector", label: "Validated REST Calls" },
      {
        type: "node",
        title: "FastAPI + Pydantic Backend",
        sub: "Study Manifest Freezing · Persistent Worker Orchestration · Strict Response Parser · Paired Bootstrap Analysis",
        accent: "orange",
      },
      { type: "connector", label: "Dual Runtime & Persistence" },
      {
        type: "split",
        branches: [
          {
            label: "Local Inference Runtime",
            blocks: [
              {
                type: "node",
                title: "Persistent Job Queue",
                sub: "Resumable 1-Model-at-a-Time Runner",
              },
              { type: "connector" },
              {
                type: "node",
                title: "Ollama 0.40.4 (Q4_K_M)",
                sub: "granite3.3:2b · llama3.2:3b · mistral:7b-instruct (temp 0, ctx 2,048)",
                accent: "lime",
              },
            ],
          },
          {
            label: "Evidence & Ledger Storage",
            blocks: [
              {
                type: "node",
                title: "SQLAlchemy ORM → SQLite (WAL)",
                sub: "Canonical Items · Frozen Manifests · Model Digests · Raw Response Ledger",
                accent: "ink",
              },
              { type: "connector" },
              {
                type: "node",
                title: "Strict Scoring & Audit Exports",
                sub: "Complete-Table Solves · Cross-Task XOR Consistency · JSONL / CSV / Checksums",
                accent: "lime",
              },
            ],
          },
        ],
      },
    ],
  },
};

const activeTraceTimers = new Map();
let lastFocusedElement = null;

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.hidden = true;
  }, 3400);
}

function selectPipelineStep(projectId, stepIndex) {
  const project = PROJECTS[projectId];
  const pipeline = document.querySelector(`[data-pipeline="${projectId}"]`);
  if (!project || !pipeline) return;

  const step = project.steps[stepIndex];
  if (!step) return;

  const buttons = pipeline.querySelectorAll(".flow-node");
  buttons.forEach((btn, idx) => {
    const isCurrent = idx === stepIndex;
    btn.classList.toggle("is-active", isCurrent);
    btn.setAttribute("aria-pressed", String(isCurrent));
  });

  const status = pipeline.querySelector(`[data-status="${projectId}"]`);
  if (status) {
    status.textContent = `Step ${stepIndex + 1} of ${project.steps.length}`;
  }

  const inspector = pipeline.querySelector(`[data-inspector="${projectId}"]`);
  if (inspector) {
    inspector.innerHTML = "";
    const head = document.createElement("div");
    head.className = "inspector-head";

    const title = document.createElement("span");
    title.className = "inspector-title";
    title.textContent = step.name;

    const role = document.createElement("span");
    role.className = "inspector-role";
    role.textContent = step.role;

    const body = document.createElement("p");
    body.className = "inspector-body";
    body.textContent = step.detail;

    head.append(title, role);
    inspector.append(head, body);
  }
}

function stopTrace(projectId) {
  const timer = activeTraceTimers.get(projectId);
  if (timer) {
    clearInterval(timer);
    activeTraceTimers.delete(projectId);
  }
  const btn = document.querySelector(`[data-trace="${projectId}"]`);
  if (btn) {
    btn.classList.remove("is-running");
    btn.innerHTML = '<span class="trace-icon" aria-hidden="true">▶</span> Trace Flow';
  }
}

function toggleTrace(projectId) {
  if (activeTraceTimers.has(projectId)) {
    stopTrace(projectId);
    return;
  }

  const project = PROJECTS[projectId];
  const btn = document.querySelector(`[data-trace="${projectId}"]`);
  if (!project || !btn) return;

  let current = 0;
  selectPipelineStep(projectId, current);
  btn.classList.add("is-running");
  btn.innerHTML = '<span class="trace-icon" aria-hidden="true">■</span> Stop Trace';

  const timer = setInterval(() => {
    current += 1;
    if (current >= project.steps.length) {
      stopTrace(projectId);
      return;
    }
    selectPipelineStep(projectId, current);
  }, 1500);

  activeTraceTimers.set(projectId, timer);
}

function openCaseModal(projectId) {
  const project = PROJECTS[projectId];
  const backdrop = document.getElementById("case-modal");
  if (!project || !backdrop) return;

  lastFocusedElement = document.activeElement;

  document.getElementById("modal-tag").textContent = project.tag;
  document.getElementById("modal-title").textContent = project.title;
  document.getElementById("modal-summary").textContent = project.summary;
  document.getElementById("modal-stack").textContent = project.stack;

  const flowList = document.getElementById("modal-flow");
  flowList.innerHTML = "";
  project.steps.forEach((step, idx) => {
    const li = document.createElement("li");
    li.textContent = `${idx + 1}. ${step.name}`;
    flowList.appendChild(li);
  });

  const pointsList = document.getElementById("modal-points");
  pointsList.innerHTML = "";
  project.highlights.forEach((point) => {
    const li = document.createElement("li");
    li.textContent = point;
    pointsList.appendChild(li);
  });

  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("modal-close-btn").focus();
}

function closeModal(backdrop) {
  if (!backdrop || backdrop.hidden) return;
  backdrop.hidden = true;
  document.body.style.overflow = "";
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

function closeCaseModal() {
  closeModal(document.getElementById("case-modal"));
}

function renderDiagramBlock(block) {
  if (block.type === "connector") {
    const conn = document.createElement("div");
    conn.className = "diag-connector";
    const arrow = document.createElement("span");
    arrow.className = "diag-arrow";
    arrow.textContent = "↓";
    conn.appendChild(arrow);
    if (block.label) {
      const lbl = document.createElement("span");
      lbl.className = "diag-edge-label";
      lbl.textContent = block.label;
      conn.appendChild(lbl);
    }
    return conn;
  }

  if (block.type === "group") {
    const group = document.createElement("div");
    group.className = "diag-group";
    const title = document.createElement("div");
    title.className = "diag-group-title";
    title.textContent = block.title;
    const cols = document.createElement("div");
    cols.className = "diag-cols";
    block.columns.forEach((col) => cols.appendChild(renderDiagramBlock(col)));
    group.append(title, cols);
    return group;
  }

  if (block.type === "split") {
    const split = document.createElement("div");
    split.className = "diag-split";
    block.branches.forEach((branch) => {
      const col = document.createElement("div");
      col.className = "diag-branch";
      if (branch.label) {
        const lbl = document.createElement("div");
        lbl.className = "diag-branch-label";
        lbl.textContent = branch.label;
        col.appendChild(lbl);
      }
      branch.blocks.forEach((b) => col.appendChild(renderDiagramBlock(b)));
      split.appendChild(col);
    });
    return split;
  }

  const node = document.createElement("div");
  node.className = `diag-node${block.accent ? ` diag-accent-${block.accent}` : ""}`;
  const title = document.createElement("div");
  title.className = "diag-node-title";
  title.textContent = block.title;
  node.appendChild(title);
  if (block.sub) {
    const sub = document.createElement("div");
    sub.className = "diag-node-sub";
    sub.textContent = block.sub;
    node.appendChild(sub);
  }
  return node;
}

function openArchModal(projectId) {
  const project = PROJECTS[projectId];
  const backdrop = document.getElementById("arch-modal");
  if (!project || !backdrop) return;

  lastFocusedElement = document.activeElement;

  document.getElementById("arch-modal-tag").textContent = `${project.tag} · ARCHITECTURE`;
  document.getElementById("arch-modal-title").textContent = project.title;
  document.getElementById("arch-modal-summary").textContent = project.summary;

  const diagSection = document.getElementById("arch-diagram-section");
  const diagContainer = document.getElementById("arch-diagram");
  diagContainer.innerHTML = "";
  if (project.diagram && project.diagram.length) {
    diagSection.hidden = false;
    project.diagram.forEach((block) => diagContainer.appendChild(renderDiagramBlock(block)));
  } else {
    diagSection.hidden = true;
  }

  const list = document.getElementById("arch-flow-list");
  list.innerHTML = "";
  project.steps.forEach((step, idx) => {
    const li = document.createElement("li");
    li.className = "arch-flow-step";

    const head = document.createElement("div");
    head.className = "arch-step-head";

    const title = document.createElement("span");
    title.className = "arch-step-title";
    title.textContent = `0${idx + 1}. ${step.name}`;

    const role = document.createElement("span");
    role.className = "inspector-role";
    role.textContent = step.role;

    const detail = document.createElement("p");
    detail.className = "arch-step-detail";
    detail.textContent = step.detail;

    head.append(title, role);
    li.append(head, detail);
    list.appendChild(li);
  });

  const note = document.getElementById("arch-placeholder-note");
  note.textContent = project.architectureNote || "Full system diagram & detailed architecture breakdown coming soon.";

  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("arch-close-btn").focus();
}

function closeArchModal() {
  closeModal(document.getElementById("arch-modal"));
}

function openResumeModal() {
  const backdrop = document.getElementById("resume-modal");
  if (!backdrop) return;

  lastFocusedElement = document.activeElement;
  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("resume-close-btn").focus();
}

function closeResumeModal() {
  closeModal(document.getElementById("resume-modal"));
}

function wireConfigurableLink(elementId, url, missingMessage) {
  const el = document.getElementById(elementId);
  if (!el) return;
  if (url) {
    el.href = url;
    el.setAttribute("target", "_blank");
  } else {
    el.removeAttribute("target");
    el.addEventListener("click", (e) => {
      e.preventDefault();
      showToast(missingMessage);
    });
  }
}

function configureLinks() {
  const emailLink = document.getElementById("email-link");
  const copyBtn = document.getElementById("copy-email-btn");
  const resumeButtons = [
    document.getElementById("nav-resume-btn"),
    document.getElementById("footer-resume-btn"),
  ];

  if (emailLink && SITE_CONFIG.email) {
    emailLink.href = `mailto:${SITE_CONFIG.email}`;
  }

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      showToast(`Copied ${SITE_CONFIG.email} to clipboard.`);
    } catch {
      showToast(`Email: ${SITE_CONFIG.email}`);
    }
  });

  wireConfigurableLink(
    "github-link",
    SITE_CONFIG.github,
    "Add SITE_CONFIG.github in script.js to activate the GitHub icon."
  );
  wireConfigurableLink(
    "linkedin-link",
    SITE_CONFIG.linkedin,
    "Add SITE_CONFIG.linkedin in script.js to activate the LinkedIn icon."
  );
  wireConfigurableLink(
    "prezzie-link",
    SITE_CONFIG.freelance.prezzieBazaar,
    "Add SITE_CONFIG.freelance.prezzieBazaar in script.js with the Prezzie Bazaar URL."
  );
  wireConfigurableLink(
    "chefonic-link",
    SITE_CONFIG.freelance.chefonic,
    "Add SITE_CONFIG.freelance.chefonic in script.js with the chefonic URL."
  );

  Object.keys(PROJECTS).forEach((projectId) => {
    wireConfigurableLink(
      `repo-${projectId}`,
      SITE_CONFIG.repos[projectId],
      `Add SITE_CONFIG.repos["${projectId}"] in script.js to link this GitHub repository.`
    );
  });

  resumeButtons.forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (SITE_CONFIG.resumeUrl) {
        window.open(SITE_CONFIG.resumeUrl, "_blank", "noopener,noreferrer");
      } else {
        openResumeModal();
      }
    });
  });
}

function initEmailForm() {
  const form = document.getElementById("email-form");
  const copyDraftBtn = document.getElementById("copy-draft-btn");
  const sendBtn = document.getElementById("send-email-btn");
  if (!form) return;

  const buildPayload = () => {
    const name = document.getElementById("sender-name").value.trim();
    const senderEmail = document.getElementById("sender-email").value.trim();
    const subject = document.getElementById("email-subject").value.trim();
    const message = document.getElementById("email-message").value.trim();
    const body = `${message}\n\n— ${name}${senderEmail ? ` (${senderEmail})` : ""}`;
    return { name, senderEmail, subject, message, body };
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { name, senderEmail, subject, message, body } = buildPayload();

    if (SITE_CONFIG.web3formsKey || SITE_CONFIG.formEndpoint) {
      const originalText = sendBtn ? sendBtn.textContent : "Send Email ↗";
      if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.textContent = "Sending...";
      }
      try {
        let res;
        if (SITE_CONFIG.web3formsKey) {
          const formData = new FormData(form);
          formData.append("access_key", SITE_CONFIG.web3formsKey);
          res = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            body: formData,
          });
        } else {
          res = await fetch(SITE_CONFIG.formEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ name, email: senderEmail, subject, message }),
          });
        }
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success !== false) {
          form.reset();
          showToast(`Success! Your message has been sent to ${SITE_CONFIG.email}.`);
        } else {
          showToast(`Error: ${data.message || `HTTP ${res.status}`}`);
        }
      } catch {
        const msg =
          window.location.protocol === "file:"
            ? "Serve via http://localhost or deploy to send directly (file:// blocks form POSTs)."
            : "Something went wrong. Please try again or use Copy Draft.";
        showToast(msg);
      } finally {
        if (sendBtn) {
          sendBtn.disabled = false;
          sendBtn.textContent = originalText;
        }
      }
      return;
    }

    const mailtoUrl = `mailto:${encodeURIComponent(SITE_CONFIG.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
    showToast("Opening mail app — add web3formsKey or formEndpoint in script.js for direct browser sending.");
  });

  if (copyDraftBtn) {
    copyDraftBtn.addEventListener("click", async () => {
      const { subject, body } = buildPayload();
      if (!subject && !body.replace(/^—\s*/, "").trim()) {
        showToast("Fill in your message first to copy the draft.");
        return;
      }
      const formatted = `To: ${SITE_CONFIG.email}\nSubject: ${subject}\n\n${body}`;
      try {
        await navigator.clipboard.writeText(formatted);
        showToast("Copied email draft & address to clipboard.");
      } catch {
        showToast(`Send to: ${SITE_CONFIG.email}`);
      }
    });
  }
}

const ICON_PATHS = {
  code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  python: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.9 2c-3.9 0-3.7 1.7-3.7 1.7v1.8h3.8v.6H6.7S4 5.8 4 9.7c0 3.9 2.3 3.7 2.3 3.7h1.4v-1.8s-.1-2.3 2.3-2.3h4s2.2 0 2.2-2.2V4.1S16.5 2 11.9 2Zm-2.1 1.2a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4ZM12.1 22c3.9 0 3.7-1.7 3.7-1.7v-1.8H12v-.6h5.3s2.7.3 2.7-3.6c0-3.9-2.3-3.7-2.3-3.7h-1.4v1.8s.1 2.3-2.3 2.3h-4s-2.2 0-2.2 2.2v3S7.5 22 12.1 22Zm2.1-1.2a.7.7 0 1 1 0-1.4.7.7 0 0 1 0 1.4Z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm-.8 15.5v-4.2H8.4l4.4-6.8v4.2h2.8Z"/></svg>',
  db: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/></svg>',
  redis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 3 21 7.5 12 12 3 7.5 12 3"/><polyline points="3 12 12 16.5 21 12"/><polyline points="3 16.5 12 21 21 16.5"/></svg>',
  mongo: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.4 2.2S17 6.7 17 12.6c0 4.3-2.7 6.8-4.2 7.8l-.4 1.6h-.8l-.3-1.6C9.7 19.4 7 16.9 7 12.6 7 6.7 11.6 2.2 12.4 2.2Zm-.4 4.3-.4 11.7c.2-.1.4-.2.6-.3L12 6.5Z"/></svg>',
  nginx: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 3.5 7v10L12 22l8.5-5V7L12 2Zm4.2 14.3h-1.8L9.6 10v6.3H7.8V7.7h1.8l4.8 6.3V7.7h1.8v8.6Z"/></svg>',
  docker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="10" width="3.5" height="3.5"/><rect x="7.5" y="10" width="3.5" height="3.5"/><rect x="12" y="10" width="3.5" height="3.5"/><rect x="7.5" y="5.5" width="3.5" height="3.5"/><rect x="12" y="5.5" width="3.5" height="3.5"/><path d="M2 14.5h18.5c0 3.2-2.8 5.5-7.5 5.5H7.5C4.2 20 2 17.8 2 14.5Z"/></svg>',
  react: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="2" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/></svg>',
  nextjs: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 7.7 16.4L9.9 7.8v7.7H8.4V6.2h1.9l8.5 9.6A10 10 0 0 0 12 2Zm2.4 5.5h1.5v5.6l-1.5-1.7V7.5Z"/></svg>',
  node: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2.5 20.5 7.2 20.5 16.8 12 21.5 3.5 16.8 3.5 7.2 12 2.5"/><path d="M9.5 14.5v-5l5 5v-5"/></svg>',
  git: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="8" r="2.2"/><circle cx="6" cy="18" r="2.2"/><path d="M6 8.2v7.6M18 10.2c0 3.5-3.5 4.2-12 4.2"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>',
  vscode: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m17.5 2.4-7.9 7.3L5 6.2 3 7.3v9.4l2 1.1 4.6-3.5 7.9 7.3 3.5-1.7V4.1l-3.5-1.7Zm0 4.6v10l-5.3-5 5.3-5Z"/></svg>',
  gauge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 14l4-4"/><path d="M4.6 17a9 9 0 1 1 14.8 0"/><path d="M12 3v2"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 14.3 9.7 22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z"/></svg>',
  workflow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 12h4l5-5.2M11.5 12l5 5.2"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.2 2.2-2.8-2.8 2-2.4Z"/></svg>',
  api: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M12 3 4 6v6c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V6l-8-3Z"/><polyline points="9 12 11 14 15 10"/></svg>',
  tree: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="12" cy="5" r="2.3"/><circle cx="6" cy="18" r="2.3"/><circle cx="18" cy="18" r="2.3"/><path d="M10.8 7 7.2 16M13.2 7l3.6 9"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="8.5" y="14" width="7" height="7" rx="1.5"/><path d="M6.5 10v2.5h11V10M12 12.5V14"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 19h16"/><path d="M7 15v-4M12 15V7M17 15v-6"/></svg>',
};

const LABEL_TO_ICON = {
  python: "python",
  langgraph: "workflow",
  openai: "spark",
  "adzuna api": "api",
  streamlit: "chart",
  rich: "code",
  sql: "db",
  c: "code",
  "ai automation": "spark",
  "n8n cloud": "workflow",
  "llm apis": "spark",
  "tool calling": "wrench",
  fastapi: "bolt",
  "rest apis": "api",
  "node.js": "node",
  "api integration": "api",
  mysql: "db",
  mongodb: "mongo",
  postgresql: "db",
  redis: "redis",
  sqlite: "db",
  "sqlite (wal)": "db",
  docker: "docker",
  git: "git",
  github: "github",
  "vs code": "vscode",
  cursor: "spark",
  "claude code": "code",
  copilot: "spark",
  antigravity: "bolt",
  k6: "gauge",
  nginx: "nginx",
  react: "react",
  openrouter: "workflow",
  pydantic: "shield",
  "next.js (app router)": "nextjs",
  sqlalchemy: "db",
  ollama: "spark",
  "8,640 inference calls": "chart",
  "data structures & algorithms": "tree",
  dbms: "db",
  "problem solving": "wrench",
  "system design basics": "layers",
  languages: "code",
  "ai / llm": "spark",
  "backend & apis": "bolt",
  "databases & infra": "db",
  "developer tools": "wrench",
  "ai coding & developer tools": "wrench",
  "core concepts": "layers",
};

function initTechIcons() {
  const targets = document.querySelectorAll(".tag-list li, .skill-pills li, .skill-card .mono-label");
  targets.forEach((el) => {
    if (el.querySelector(".tech-icon")) return;
    const key = el.textContent.trim().toLowerCase();
    const iconName = LABEL_TO_ICON[key] || "code";
    const svg = ICON_PATHS[iconName];
    if (!svg) return;

    const span = document.createElement("span");
    span.className = "tech-icon";
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = svg;
    el.prepend(span);
  });
}

function initScrollReveal() {
  const revealEls = document.querySelectorAll("[data-reveal]");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => observer.observe(el));
}

function initScrollProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;
  let ticking = false;

  const update = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
    bar.style.width = `${pct}%`;
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
}

document.addEventListener("DOMContentLoaded", () => {
  Object.keys(PROJECTS).forEach((projectId) => {
    selectPipelineStep(projectId, 0);

    const pipeline = document.querySelector(`[data-pipeline="${projectId}"]`);
    if (pipeline) {
      const nodes = Array.from(pipeline.querySelectorAll(".flow-node"));
      nodes.forEach((node, idx) => {
        node.addEventListener("click", () => {
          stopTrace(projectId);
          selectPipelineStep(projectId, Number(node.dataset.step));
        });

        node.addEventListener("keydown", (e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          const nextIdx =
            e.key === "ArrowRight"
              ? (idx + 1) % nodes.length
              : (idx - 1 + nodes.length) % nodes.length;
          stopTrace(projectId);
          selectPipelineStep(projectId, nextIdx);
          nodes[nextIdx].focus();
        });
      });
    }
  });

  document.querySelectorAll("[data-trace]").forEach((btn) => {
    btn.addEventListener("click", () => toggleTrace(btn.dataset.trace));
  });

  document.querySelectorAll("[data-arch]").forEach((btn) => {
    btn.addEventListener("click", () => openArchModal(btn.dataset.arch));
  });

  document.querySelectorAll("[data-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openCaseModal(btn.dataset.modal));
  });

  const modalBackdrop = document.getElementById("case-modal");
  document.getElementById("modal-close-btn").addEventListener("click", closeCaseModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeCaseModal();
  });

  const archBackdrop = document.getElementById("arch-modal");
  document.getElementById("arch-close-btn").addEventListener("click", closeArchModal);
  archBackdrop.addEventListener("click", (e) => {
    if (e.target === archBackdrop) closeArchModal();
  });

  const resumeBackdrop = document.getElementById("resume-modal");
  document.getElementById("resume-close-btn").addEventListener("click", closeResumeModal);
  document.getElementById("print-resume-btn").addEventListener("click", () => window.print());
  resumeBackdrop.addEventListener("click", (e) => {
    if (e.target === resumeBackdrop) closeResumeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCaseModal();
      closeArchModal();
      closeResumeModal();
    }
  });

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  configureLinks();
  initEmailForm();
  initTechIcons();
  initScrollReveal();
  initScrollProgress();
});
