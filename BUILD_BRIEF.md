# Build Brief: FIS Sunset Strategy Dashboard

You are building a data-persistence dashboard in THIS repo (currently empty except README). Follow this spec exactly.

## Goal
A web app where a user edits a table of 25 capabilities inline. Every edit saves to a Neon Postgres database so values persist across sessions and reloads. A "Download Excel" button exports the current data as an .xlsx file that matches the original FIS Sunset Strategy format exactly, including the two-row header (grey instruction notes above bold column labels).

## Stack (use exactly this)
- Next.js 14 App Router, TypeScript, Tailwind (run `create-next-app` non-interactively into current dir)
- Neon Postgres via the `@neondatabase/serverless` driver (connection string is in env var `DATABASE_URL`, already set in Vercel)
- `exceljs` for the Excel export
- Deploy target is Vercel; keep everything in App Router (`app/` dir) with API route handlers under `app/api/`

## Database
One table `capabilities` with columns matching the fields in the seed data below (all text columns except an integer primary key `id` and an integer `sort_order`). On first run, seed it from the JSON if empty. Add a `/api/seed` route or seed-on-boot logic.

## Columns (order matters for both UI and Excel export)
1. capability (read-only in UI)
2. type (read-only)
3. description (editable)
4. legacyExists (editable, Yes/No/TBD/N/A)
5. legacyReplaced (editable)
6. numClients (editable)
7. revenue (editable)
8. implWeeks (editable)
9. platformSpend (editable)
10. resources (editable)
11. commentary (editable)

## Excel export format (match the original exactly)
The original sheet has data starting after a two-row header block. Reproduce:
- Row 1: title "Sunset Strategy" (merged, bold, large)
- Row 3 = grey INSTRUCTION NOTES sitting ABOVE each column, italic, light-grey fill (#D9D9D9). Use these exact strings above their columns:
  - above Description: "Please validate/add a one-line description of the capability"
  - above Legacy App Exists: "Is there an older app which will get replaced due to this"
  - above Legacy App Replaced: "What is the name of the Legacy app to be replaced"
  - above Number of Clients: "Number of clients the legacy app has"
  - above Revenue: "The Annual Revenue generated through the legacy product"
  - above Client Impl. Duration: "Number of weeks it would take an average client to implement change on their end"
  - above Platform Spend: "Cost attributed to technology cost including any software licensing costs"
  - above Resources: "Cost attributed to the resources maintaining it"
  - above Total (col 11): "Cost of running the Products" (this spans Platform Spend + Resources conceptually; place over Total)
  - above Expected Start Date cols: "To be completed after roadmap"
  - above Commentary: "Please add any comments and revert to a few existing comments here"
- Row 4 = bold column headers, navy fill #1D1F48, white text:
  Capabilities | Type | Description | Legacy App Exists? (Yes/No) | Legacy App Replaced | Number of Clients on Legacy Product | Revenue | Client Impl. Duration (Weeks) | Platfrom Spend | Resources | Total | Expected Start Date | Expected Start Date | Commentary
  (Note: keep the original's spelling "Platfrom Spend" to match exactly.)
- Row 5 onward = the 25 data rows in current DB order.
- Include the two "Expected Start Date" columns (empty, to be completed after roadmap) and a "Total" column between Resources and Expected Start Date.
- Set sensible column widths and wrap text on long cells. Freeze the header rows.
- Filename: `FIS_Sunset_Strategy_export.xlsx`, served from an API route `/api/export` that streams the buffer with the correct content-type.

## UI
- Single page at `/`. Title bar: "FIS Sunset Strategy". A "Download Excel" button top-right.
- Editable grid: capability + type shown as read-only left columns; the rest are editable inputs/selects.
- Save on blur (onBlur) via PATCH to `/api/capabilities/[id]`. Show a small "Saved" indicator.
- Rows where legacyExists is "No" should visually grey the N/A cells but stay editable.
- Keep styling clean and presentable: FIS navy (#1D1F48) headers, white background, readable. This is shown to a manager.

## Seed data (25 rows, JSON)
```json
[
  {
    "capability": "Event Streaming",
    "type": "R1",
    "description": "Real-time event/API-based data distribution replacing legacy batch file interfaces (CIF, TXL)",
    "legacyExists": "Yes",
    "legacyReplaced": "TIPs",
    "numClients": "41",
    "revenue": "TBD",
    "implWeeks": "17",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Adv. Authentication",
    "type": "R1",
    "description": "Enhanced cardholder/transaction authentication (3DS, step-up, risk-based auth) to reduce fraud and improve approval rates",
    "legacyExists": "TBD",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Originations",
    "type": "R1",
    "description": "TBD",
    "legacyExists": "Yes",
    "legacyReplaced": "TS2 ACE/TS2 ADM",
    "numClients": "118",
    "revenue": "TBD",
    "implWeeks": "18",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "NextGen Analytics",
    "type": "R1",
    "description": "TBD",
    "legacyExists": "Yes",
    "legacyReplaced": "TA",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": "Why is TA not on the sunset list?"
  },
  {
    "capability": "Auths. & Txn Defense",
    "type": "R1",
    "description": "TBD",
    "legacyExists": "TBD",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Cloud Essential APIs",
    "type": "R1",
    "description": "Cloud-native, API-first core services exposing issuer-platform functions for configuration and integration",
    "legacyExists": "Yes",
    "legacyReplaced": "TS2 Essential APIs",
    "numClients": "59",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Digital Engagement",
    "type": "R1",
    "description": "Cardholder-facing digital servicing and engagement (controls, alerts, self-service) driving activation and usage",
    "legacyExists": "TBD",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": "Is this DE Web?"
  },
  {
    "capability": "Digital Document System",
    "type": "R1",
    "description": "Digital generation, storage, and delivery of statements, mailers, and correspondence",
    "legacyExists": "TBD",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "TSYS Customer Service",
    "type": "R1",
    "description": "Agent/servicing workstation for client and cardholder support operations (likely the green-screen-to-modern-UI servicing layer)",
    "legacyExists": "TBD",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Content Manager",
    "type": "R1",
    "description": "Enterprise content/document management for storing and retrieving customer and account documents",
    "legacyExists": "TBD",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Modern UI\n(Eliminate Green Screens)",
    "type": "Planned Release",
    "description": "Legacy green screens replaced with a modern, intuitive interface that streamlines back-office servicing, back-office and workflows.",
    "legacyExists": "Yes",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Modernized Digital Interfaces & Reporting\n(Modern Reporting)",
    "type": "Planned Release",
    "description": "Fixed-format legacy reports replaced by dynamic, self-service dashboards and data extracts tailored to each module.",
    "legacyExists": "Yes",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Modernized APIs",
    "type": "Planned Release",
    "description": "TBD",
    "legacyExists": "Yes",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Modernized Clearing and Settlement\n(FCS Revamp)",
    "type": "Planned Release",
    "description": "A reimagined clearing and settlement experience supporting real-time processing and modern industry messaging standards with full backward compatibility.",
    "legacyExists": "Yes",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Batch Interfaces",
    "type": "Planned Release",
    "description": "TBD",
    "legacyExists": "Yes",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Next Gen Analytics",
    "type": "Planned Release",
    "description": "A modern data and analytics platform providing ad-hoc, self-service access to deeper portfolio insights - replacing legacy analytics tools.",
    "legacyExists": "Yes",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Correspondence Enablement",
    "type": "Planned Release",
    "description": "A modern, self-service environment for managing and delivering client correspondence with greater speed and flexibility.",
    "legacyExists": "Yes",
    "legacyReplaced": "Correspondence",
    "numClients": "61",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Transaction Defense",
    "type": "Planned Release",
    "description": "A decoupled fraud defense solution that accelerates time to market and drives broader adoption across the portfolio.",
    "legacyExists": "Yes",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Statement Enblement",
    "type": "Planned Release",
    "description": "A self-service platform for managing and delivering statements, mailers, and correspondence using modern, flexible capabilities.",
    "legacyExists": "Yes",
    "legacyReplaced": "Statement",
    "numClients": "58",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Inserts\n(Mailers)",
    "type": "Planned Release",
    "description": "Modernized tools for managing and delivering targeted card inserts and mailers with greater control and efficiency.",
    "legacyExists": "Yes",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Digital Admin Self-Service",
    "type": "Planned Release",
    "description": "A modern guided UI for configuring platform (to include TS2) options directly - reducing reliance on manual processes and back-end staff support.",
    "legacyExists": "Yes",
    "legacyReplaced": "TBD",
    "numClients": "TBD",
    "revenue": "TBD",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Benchmarking",
    "type": "Planned Release",
    "description": "Portfolio KPIs measured against industry peers using real network benchmarking data to surface performance gaps and opportunities.",
    "legacyExists": "No",
    "legacyReplaced": "N/A",
    "numClients": "N/A",
    "revenue": "N/A",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "AI-Enabled Portfolio Guidance",
    "type": "Planned Release",
    "description": "AI-driven processing and product recommendations informed by benchmarking data and configurations to improve authorization rates, fee revenue, and fraud detection.",
    "legacyExists": "No",
    "legacyReplaced": "N/A",
    "numClients": "N/A",
    "revenue": "N/A",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Customer 360",
    "type": "Planned Release",
    "description": "A unified, AI-powered view of each cardholder drawing on enriched data to surface spend behavior, risk, and growth opportunities within the FIS Data and Analytics platform",
    "legacyExists": "No",
    "legacyReplaced": "N/A",
    "numClients": "N/A",
    "revenue": "N/A",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  },
  {
    "capability": "Next Best Action AI Recommendation Engine",
    "type": "Planned Release",
    "description": "AI-generated next best actions scored from consumer risk, churn, and value data to grow spend, reduce attrition, and support new product strategies.",
    "legacyExists": "No",
    "legacyReplaced": "N/A",
    "numClients": "N/A",
    "revenue": "N/A",
    "implWeeks": "TBD",
    "platformSpend": "TBD",
    "resources": "TBD",
    "commentary": ""
  }
]
```

## After building
- Ensure `npm run build` passes.
- Do NOT commit any secrets. `DATABASE_URL` comes from Vercel env only.
- Tell me the exact commands to commit and push.
