import type { ReactNode } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarCheck, Crosshair, HardHat, ListChecks, Play, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { steps } from './content/steps'
import { nextUnlockedStep, trackerStepPath } from './tracker/progression'
import { useTracker } from './tracker/storage'
import './home.css'

const mechanics = [
  { name: 'Micro-Quests', icon: ListChecks, text: 'Turn each lesson into one move you can finish this week. Cancel a charge, compare a bill, or make a transfer.' },
  { name: 'Debt Boss Fights', icon: Crosshair, text: 'List your non-mortgage debts, keep paying the minimums, and aim extra money at the smallest balance first.' },
  { name: 'Shield Recharge', icon: ShieldCheck, text: 'When a real emergency hits, use your Crash Pad. Pause extra debt payments and rebuild the buffer before restarting.' },
  { name: 'Consistency Streaks', icon: CalendarCheck, text: 'Log one 20-minute money check-in each month. Seeing what changed makes it easier to decide what comes next.' },
]

const route = trackerStepPath(1)

function OverviewVideo({ children }: { children?: ReactNode }) {
  return <figure className="overview-figure" aria-labelledby={children ? undefined : "overview-video-title"}>
    <div className="overview-frame">
      {children ?? <div className="overview-poster">
        <div className="overview-portraits" aria-hidden="true">
          <img src="/crew/rae.png" alt="" fetchPriority="high" />
          <img src="/crew/casey.png" alt="" fetchPriority="high" />
        </div>
        <div className="overview-caption">
          <Play size={22} aria-hidden="true" />
          <div><strong id="overview-video-title">Landing Video Coming Soon</strong><p>A walkthrough of how the 52-week curriculum, 6-Step Ladder, and tracker work together.</p></div>
        </div>
      </div>}
    </div>
    {children && <figcaption>The Helmet-On Money System overview</figcaption>}
  </figure>
}

export function Home() {
  const currentStep = nextUnlockedStep(useTracker())
  return <div className="landing">
    <section className="landing-hero" aria-labelledby="landing-title">
      <div className="wrap landing-hero-grid">
        <div className="landing-hero-copy">
          <h1 id="landing-title">Life Is Harder. Get a Helmet and Take Back Your Money.</h1>
          <p className="landing-brand">The Helmet-On Money System</p>
          <p className="landing-hero-description">A 52-week financial literacy system, 6-step ladder, and interactive tracker built for real paychecks, real bills, and real progress without guilt or burnout.</p>
          <div className="actions">
            <Link className="button landing-cta" to={route}>Start Winning Today <ArrowRight size={18} /></Link>
            <a className="button landing-outline" href="#how-it-works">See How It Works <ArrowDown size={17} /></a>
          </div>
        </div>
        <div className="landing-hero-media">
          <OverviewVideo />
          <Link className="landing-progress" to="/tracker" data-ui>
            <span><strong>Your Step Ladder</strong><small>Step {currentStep} of {steps.length}</small></span>
            <progress value={currentStep} max={steps.length} aria-label="Current ladder step" />
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>

    <section className="wrap landing-section system-section" id="how-it-works" tabIndex={-1} aria-labelledby="system-title">
      <div className="landing-intro">
        <h2 id="system-title">How the system works</h2>
        <div>
          <p>Follow a 52-week curriculum with a companion handout for each week. The 6-Step Ladder tells you what to tackle next, and a whole-dollar tracker puts the lesson to work on your own paycheck.</p>
          <Link className="text-link" to="/episodes">Explore episodes and handouts <ArrowUpRight size={17} /></Link>
        </div>
      </div>
      <dl className="landing-rules">
        <div><dt>Smart Survival</dt><dd>Protect housing, utilities, groceries, and essential transportation first. Give the rest of your paycheck clear jobs, including some room for fun.</dd></div>
        <div><dt>Sprints, Not Burnout</dt><dd>Pick one target for a 30-day push, like putting the next $300 into your Crash Pad. Set a stop date and build a routine you can keep up on an ordinary week.</dd></div>
      </dl>
      <section className="landing-mechanics" aria-labelledby="mechanics-title">
        <h3 id="mechanics-title">Keep moving between paydays</h3>
        <dl>{mechanics.map(({ name, icon: Icon, text }) => <div key={name}>
          <dt><Icon size={20} aria-hidden="true" />{name}</dt><dd>{text}</dd>
        </div>)}</dl>
      </section>
    </section>

    <section className="landing-audience" aria-labelledby="audience-title">
      <div className="wrap landing-intro landing-audience-grid">
        <h2 id="audience-title">For anyone tired of guessing</h2>
        <div>
          <p>Rent went up. So did groceries and what it costs to keep your car on the road. Opening your checking app feels like bad news. The little charges pile up, then a Buy Now, Pay Later payment and the credit card bill hit in the same week.</p>
          <p>Maybe you’ve caught yourself thinking, “Everything is rigged, so why bother?” That feeling makes sense. The bills still need a plan. You can start with the numbers you have and make a few decisions that put you back in control of the next paycheck.</p>
          <p>If money advice has ever left you feeling ashamed, start here. Pick one thing you want to change and give it a number you can work toward.</p>
        </div>
      </div>
    </section>

    <section className="wrap landing-section" aria-labelledby="start-title">
      <div className="landing-intro">
        <h2 id="start-title">Your first three moves</h2>
        <p>Start with the next paycheck. The rest of the ladder builds from there.</p>
      </div>
      <ol className="landing-moves">
        <li><div><h3>Define your target and baseline</h3><p>Run a quick Reality Audit. Name your biggest money stressor and write down one 12-month goal. Make building a $2,000 Crash Pad part of the plan. Map your income and essentials, fund your Set-Asides before Planned Fun, and give every remaining dollar a job until the unassigned balance is $0.</p><Link className="text-link" to={route}>Open the Reality Audit <ArrowUpRight size={17} /></Link></div></li>
        <li><div><h3>Climb the ladder week by week</h3><p>Follow the 52-week curriculum and its matching handouts. Start with the Reality Audit and $2,000 Crash Pad, then work through debt payoff, a larger reserve, investing, and long-term goals.</p></div></li>
        <li><div><h3>Play sprints, recharge, and keep your streak</h3><p>Run 30-day cash sprints, finish Micro-Quests, and take down Debt Bosses. Recharge the Shield when an emergency uses your buffer, then log a monthly check-in to keep your Consistency Streak going.</p></div></li>
      </ol>
      <section className="landing-ladder" aria-labelledby="ladder-title">
        <h3 id="ladder-title">The 6-Step Ladder</h3>
        <ol>{steps.map(step => <li key={step.number}><Link to={trackerStepPath(step.number)}>
          <span>Step {step.number}</span><strong>{step.title}</strong><ArrowUpRight size={18} aria-hidden="true" />
        </Link></li>)}</ol>
      </section>
    </section>

    <section className="wrap landing-section landing-expect" aria-labelledby="expect-title">
      <div className="landing-intro">
        <h2 id="expect-title">What to expect</h2>
        <div>
          <p>Expect clear weekly lessons, printable or digital handouts, and a tracker you update by hand. Skip the get-rich-quick hype, shame lectures, and confusing penny math. Financial examples use whole dollars.</p>
          <p>Use nicknames like <strong>Main Checking</strong>, <strong>Blue Card</strong>, and <strong>Crash Pad</strong>. Keep personal details and account numbers out of the tracker. Your entries stay in this browser.</p>
        </div>
      </div>
      <div className="landing-close">
        <div><HardHat size={32} aria-hidden="true" /><h3>Start your Player 1 baseline today.</h3><p>Write down what comes in, what’s due, and what you owe. That’s your first win.</p></div>
        <Link className="button landing-cta" to={route}>Start Winning Today <ArrowRight size={18} /></Link>
      </div>
    </section>
  </div>
}
