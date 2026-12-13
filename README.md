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

## First live test on Cloudflare Pages

### Push to GitHub

1. Create an empty GitHub repository in your account or organization. Skip the README, license, and `.gitignore` options since this project already has its files locally.
2. From the Website repository root, build and inspect what will go into the first commit.

   ```sh
   npm install
   npm run build
   git status --short
   git add .
   git diff --cached --stat
   git ls-files -- public/_redirects
   git commit -m "Prepare first Cloudflare Pages test"
   ```

   The file listing should include `public/_redirects`. The ignore rules exclude `node_modules/`, `dist/`, `.env*`, `.DS_Store`, and `Thumbs.db`. Cloudflare builds its own `dist/` from the source.
3. For the first push, run `git remote -v`. If there is no `origin`, add the GitHub URL below, replacing `OWNER/REPO` with the repository you just created. If `origin` already exists, verify it points to that repository before pushing.

   ```sh
   git remote add origin https://github.com/OWNER/REPO.git
   git branch -M main
   git push -u origin main
   ```

### Connect the repository to Pages

1. Open **Workers & Pages** in Cloudflare. Choose **Create application**, select **Pages**, and choose **Import an existing Git repository**.
2. Connect GitHub, authorize access to the repository, select it, and set the production branch to `main`.
3. Configure the build as follows and select **Save and Deploy**.

   | Setting | Value |
   | --- | --- |
   | Root directory | `/` (default, leave blank if the dashboard uses a blank field for the default) |
   | Build command | `npm run build` |
   | Build output directory | `dist` |

4. Open the **`<project-name>.pages.dev`** URL shown after a successful deployment. Test the home page and a direct visit or refresh at `/tracker/step/3`. Vite copies [`public/_redirects`](public/_redirects) into the build for client-side routes. Browser data saved on localhost belongs to that browser origin, so use fresh test entries on the Pages URL.
5. Use the `pages.dev` URL for the first round of testing. Namecheap nameservers and the `lifeshardgetahelmet.com` custom domain are a later step, after the live test.

[Cloudflare Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)
