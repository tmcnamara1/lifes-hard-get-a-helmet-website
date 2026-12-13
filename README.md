# Life’s Hard. Get a Helmet.

This is the companion website for **The Helmet-On Money System**. It combines a 52-week podcast curriculum with a six-step money tracker. The tracker is working in the browser today. The repository includes the Cloudflare D1 schema for a future authenticated version.

## What’s built

- **Home** introduces the system, links to the six-step ladder, and features the planned premiere and its weekly Quest.
- **Episodes & Handouts** has 52 curriculum entries with quarter and step filters, featured guests, Quests, and downloadable PDF handouts. Video slots are placeholders.
- **Tracker** gives each step its own page at `/tracker/step/1` through `/tracker/step/6`. On desktop, entry fields sit beside their explanations. On phones, explanations appear above the fields. Locked steps display their usual tools and guidance, including the shield, payoff board, and visualizer. A banner names the preceding milestone and controls stay disabled until that milestone is met and confirmed. Later changes to balances do not revoke completed milestones.
- **Meet the Crew** introduces Rae, Casey, and the eight rotating friends with Show Bible bios and character art. The site also includes a mobile navigation drawer and a dark mode toggle.

## The six-step tracker

| Step | What users do |
| --- | --- |
| 1 · The Reality Audit | Answer a budget interview. Record take-home pay, itemize the four walls of housing, utilities, groceries, and essential transportation, plan fun spending and set-asides, and list non-mortgage debts. Save a monthly plan and compare it with actuals. |
| 2 · The $2,000 Crash Pad | Add cash accounts by nickname. Watch the 20-block shield fill toward $2,000 and use Active or Recharge Mode as the emergency fund changes. |
| 3 · Debt Demolition | Track balances and payoff estimates on the Debt Boss Board. The snowball targets the smallest active balance first. Use the Leak Assassin Log to see how much cutting or downgrading recurring expenses can free up. |
| 4 · Full Armor | Track high-yield savings and compare it with three to six months of essential expenses from Step 1. |
| 5 · The Compounding Engine | Record the percentage of income set to invest automatically. The milestone is 15%. Use the compounding visualizer to compare illustrative loan interest with investment growth. |
| 6 · The Freedom Zone | Set a cash goal, a monthly savings amount, and a recurring check-in day. Log a monthly snapshot and track the consistency streak. |

### Step 1 and the monthly routine

- **Enter pay as it arrives.** Use weekly, bi-weekly, or monthly take-home pay. The planning estimate uses 52 weeks ÷ 12 months, or about 4.33 weeks per month. It multiplies weekly pay by 4.33 and bi-weekly pay by 4.33 ÷ 2, and uses monthly pay as entered. Enter exact deposits in the monthly audit. Extra-paycheck months can help fund shorter months.
- **Give every dollar a job.** Planning inputs, monthly estimates, and budget totals round to whole dollars, including existing working budgets. Historical audits and actual deposits keep their recorded precision. The checkbox and completion button stay disabled until remaining unassigned dollars equal **$0**. The tracker shows how much extra to allocate or how much to cut if the budget is over-assigned.
- **Save the plan, then check what happened.** Keep the month’s budget as a baseline. Enter actual spending and savings transfers by category. The audit flags spending categories that went over budget and savings targets that were missed. Previously saved months can be opened later to finish or update their audit.
- **Review by hand each month.** Recheck saved figures against statements and pay records, then type in any changes. The manual review helps users remember their numbers and notice changes. Review status starts fresh each calendar month. Completing a step and reviewing it this month are separate actions.

## Privacy, monthly history, and deployment status

Tracker data is saved in this browser’s `localStorage` under an opaque local ID. Account, debt, and expense entry uses a catalog of generic nicknames. There are no fields for real names, email addresses, or banking identifiers. Tracker entries stay in the browser and do not sync to other devices.

Monthly plans and audits are stored separately by month. Each audit records planned and actual income, category spending and savings, and balance snapshots when available. The tracker displays a monthly history table. That data can support future charts. Chart views, Clerk authentication, and live D1 storage are pending. The [D1 schema](db/schema.sql) includes category-level budget and audit tables, monthly reviews, and check-ins. The [tracker repository](src/services/trackerRepository.ts) is the integration point for an authenticated Pages Functions adapter.

## Run locally

Use Node.js 22.12 or newer in the 22 series, or Node.js 24 or newer. From the Website repository root:

```sh
npm install
npm run dev
npm run build
```

Vite prints the development URL. To test the production build locally, run `npm run preview` after building. The project uses React, TypeScript, Vite, Tailwind CSS, and Lucide icons. The [content snapshots](src/content/) let this repository build without the separate Channel folder.

## Cloudflare Pages test deployment

- **Test site** [lifes-hard-get-a-helmet.pages.dev](https://lifes-hard-get-a-helmet.pages.dev)
- **Source** [tmcnamara1/lifes-hard-get-a-helmet-website](https://github.com/tmcnamara1/lifes-hard-get-a-helmet-website)
- **Automatic updates** Cloudflare Pages is linked directly to this GitHub repository. A push to `main` triggers a production build on the test URL. Preview builds for other branches are disabled. The project uses Cloudflare’s Git connection, so no GitHub Actions workflow or repository API secrets are needed.

### Publish an update

From the Website repository root, run `npm ci` and `npm run build`. Review and commit your changes, then run `git push origin main`. Check the new build under **Workers & Pages → lifes-hard-get-a-helmet → Deployments**. After it succeeds, open the test URL and refresh a direct route such as `/tracker/step/3`.

| Pages build setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | `/` |
| Build command | `npm run build` |
| Build output directory | `dist` |

Vite copies [`public/_redirects`](public/_redirects) into the build so direct visits work with client-side routing. The Pages URL has its own browser storage, so use fresh test entries there. Namecheap nameservers and the `lifeshardgetahelmet.com` custom domain are reserved for after testing.

[Cloudflare Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)
