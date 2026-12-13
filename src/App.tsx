import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Download, HardHat, Menu, Moon, Play, Sun, X } from 'lucide-react'
import { Link, NavLink, Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import episodes from './content/episodes.json'
import crew from './content/crew.json'
import { steps } from './content/steps'
import { Tracker } from './tracker/Tracker'
import { Home } from './Home'
import { setTracker, usePersistenceFailed, useTracker } from './tracker/storage'

const navigation = [['/', 'Home'], ['/episodes', 'Episodes'], ['/tracker', 'Tracker'], ['/crew', 'The Crew']]
const premiere = episodes[0]

export function App() {
  const { theme } = useTracker()
  const failed = usePersistenceFailed()
  const [menu, setMenu] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const { pathname, search } = useLocation()
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => {
    const label = pathname.startsWith('/tracker/') ? 'Tracker' : navigation.find(([path]) => path === pathname)?.[1]
    document.title = label && label !== 'Home'
      ? label + " | Life's Hard. Get a Helmet."
      : "Life's Hard. Get a Helmet. | The Helmet-On Money System"
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonical) canonical.href = 'https://www.lifeshardgetahelmet.com' + pathname
    window.scrollTo(0, 0)
    if (!search) return
    const params = new URLSearchParams(search)
    const target = params.get('episode') ? 'episode-' + params.get('episode') : ''
    if (target) document.getElementById(target)?.scrollIntoView()
  }, [pathname, search])

  const links = navigation.map(([path, label]) => <NavLink key={path} end={path !== '/tracker'} to={path} onClick={() => setMenu(false)}>{label}</NavLink>)
  return <>
    <a href="#main" className="skip">Skip to content</a>
    <header className="site-header" onKeyDown={event => {
      if (event.key === 'Escape' && menu) { setMenu(false); menuButton.current?.focus() }
    }}>
      <div className="wrap header-inner">
        <Link className="brand" to="/" onClick={() => setMenu(false)}><HardHat aria-hidden="true" /> <span>Life’s Hard.<br />Get a Helmet.</span></Link>
        <nav className="desktop-nav" aria-label="Main navigation">{links}</nav>
        <div className="flex items-center gap-2">
          <button className="icon-button" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setTracker(state => ({ ...state, theme: theme === 'dark' ? 'light' : 'dark' }))}>{theme === 'dark' ? <Sun /> : <Moon />}</button>
          <button ref={menuButton} className="icon-button mobile-toggle" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="mobile-nav" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        </div>
      </div>
      {menu && <nav id="mobile-nav" className="mobile-nav wrap" aria-label="Mobile navigation">{links}</nav>}
    </header>
    <main id="main" tabIndex={-1}>
      {failed && <p className="wrap notice" role="alert">Browser storage is unavailable. Changes will last until you close or reload this page.</p>}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/episodes" element={<Episodes />} />
        <Route path="/tracker" element={<Tracker />} />
        <Route path="/tracker/step/:stepNumber" element={<Tracker />} />
        <Route path="/crew" element={<Crew />} />
        <Route path="*" element={<div className="wrap page"><h1>Page missing</h1><Link to="/">Back home</Link></div>} />
      </Routes>
    </main>
    <footer><div className="wrap footer-inner"><Link className="brand" to="/"><HardHat aria-hidden="true" /><span>Life’s Hard. Get a Helmet.</span></Link><p>The Helmet-On Money System</p><Link to="/tracker">Open the tracker <ArrowUpRight size={16} /></Link></div></footer>
  </>
}

type Episode = typeof premiere

async function downloadHandout(episode: Episode) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF()
  const clean = (text: string) => text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"')
  let y = 22
  const write = (value: string, size = 12, bold = false) => {
    pdf.setFont('helvetica', bold ? 'bold' : 'normal')
    pdf.setFontSize(size)
    const lines: string[] = pdf.splitTextToSize(clean(value), 170)
    pdf.text(lines, 20, y)
    y += lines.length * size * 0.44 + 6
  }
  write('The Helmet-On Money System', 12, true)
  write('Episode ' + episode.id + ' | ' + episode.title, 22, true)
  write('Quarter ' + episode.quarter + ' / ' + episode.step + ' / ' + (episode.guest === '[Assign]' ? 'Guest to be announced' : 'With ' + episode.guest))
  write('Core principle', 14, true)
  write(episode.principle)
  write('This week’s activity', 14, true)
  write(episode.quest)
  for (const prompt of ['What number, habit or decision will you look at?', 'What is one action you can take this week?', 'When will you check back, and what will count as progress?']) {
    write(prompt, 12, true)
    for (let i = 0; i < 2; i++) { pdf.setDrawColor(175); pdf.line(20, y, 190, y); y += 10 }
    y += 4
  }
  pdf.save('helmet-on-episode-' + episode.id + '-handout.pdf')
}

function Episodes() {
  const [params, setParams] = useSearchParams()
  const quarter = params.get('quarter') ?? ''
  const step = params.get('filter') ?? ''
  const [downloadError, setDownloadError] = useState<number>()
  const [downloading, setDownloading] = useState<number>()
  const filtered = episodes.filter(episode => (!quarter || String(episode.quarter) === quarter) && (!step || episode.step === step))
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params)
    next.delete('episode')
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { preventScrollReset: true })
  }
  return <div className="wrap page">
    <h1>Episodes & handouts</h1><p className="lede">52 weeks of money conversations, with something to try after each episode.</p>
    <div className="filters" data-ui>
      <label>Quarter<select value={quarter} onChange={event => filter('quarter', event.target.value)}><option value="">All quarters</option>{[1, 2, 3, 4].map(q => <option key={q} value={q}>Q{q}</option>)}</select></label>
      <label>Step or topic<select value={step} onChange={event => filter('filter', event.target.value)}><option value="">All steps and topics</option>{[...steps.map(step => 'Step ' + step.number), 'Core Math', 'Psychology', 'Defense'].map(value => <option key={value}>{value}</option>)}</select></label>
      <p aria-live="polite">{filtered.length} {filtered.length === 1 ? 'episode' : 'episodes'}</p>
    </div>
    <div className="episode-grid">
      {filtered.map(episode => <article className="episode-card" key={episode.id} id={'episode-' + episode.id}>
        <div className="video-placeholder"><Play aria-hidden="true" size={27} /><span>Video coming soon</span></div>
        <div className="episode-body">
          <p className="episode-meta">Episode {episode.id} · Q{episode.quarter} · {episode.step} · {episode.status}</p>
          <h2>{episode.title}</h2><p>{episode.principle}</p>
          <p className="guest"><strong>Featured guest</strong> {episode.guest === '[Assign]' ? 'To be announced' : episode.guest}</p>
          <p className="quest-badge"><strong>Weekly Quest</strong><br />{episode.quest}</p>
          <button className="button secondary" disabled={downloading !== undefined} onClick={async () => {
            setDownloading(episode.id)
            setDownloadError(undefined)
            try { await downloadHandout(episode) }
            catch { setDownloadError(episode.id) }
            finally { setDownloading(undefined) }
          }}><Download size={17} />{downloading === episode.id ? 'Preparing PDF…' : 'Companion handout (PDF)'}</button>
          {downloadError === episode.id && <p role="alert">The PDF couldn’t download. Please try again.</p>}
        </div>
      </article>)}
    </div>
    {!filtered.length && <p>No episodes match those filters. <button className="text-link" onClick={() => setParams({})}>Clear filters</button></p>}
  </div>
}

function Crew() {
  return <div className="wrap page">
    <h1>Meet the crew</h1><p className="lede">Rae and Casey host. Eight friends rotate through the mic with money decisions of their own.</p>
    {[['The hosts', crew.slice(0, 2)], ['The rotating friends', crew.slice(2)]].map(([title, people]) => <section className="crew-section" key={title as string}>
      <h2>{title as string}</h2><div className={'crew-grid ' + (title === 'The hosts' ? 'hosts' : '')}>
        {(people as typeof crew).map(person => <article key={person.name} className="crew-card">
          <div className="portrait">{person.avatar ? <img src={person.avatar} alt={person.name} loading="lazy" /> : <span aria-hidden="true">{person.name[0]}</span>}</div>
          <div className="crew-copy"><h3>{person.name}</h3><p><strong>{person.role}</strong></p><p>{person.money}</p></div>
        </article>)}
      </div>
    </section>)}
  </div>
}
