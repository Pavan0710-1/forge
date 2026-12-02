import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Box, Menu, X } from 'lucide-react';
import { brand, images, programmes, trainers, zones, classTypes, membership } from './content.mjs';
import { Facilities, Memberships, Planner, Timetable } from './tools.jsx';
import { Programmes, Programme, Trainers, Classes, About, Trial, FAQ, Contact } from './pages.jsx';
import { Equipment } from './equipment-view.jsx';
import { Button, Link, Kicker } from './ui.jsx';
import { siteUrl } from './paths.js';
import { useMagnet, useMotion } from './motion.js';

const mainNav = [['/programmes', 'Training'], ['/facilities', 'Facilities'], ['/memberships', 'Memberships'], ['/timetable', 'Timetable']];

function Logo() {
  return <Link className="logo" href="/" aria-label="FORGE home"><img src={siteUrl('/forge.svg')} alt="" width="34" height="34" />FORGE<span>.</span></Link>;
}

function Header({ path }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  useEffect(() => {
    function close(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    if (open) window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);
  return <header className="site-header">
    <Link className="skip" href="#main">Skip to content</Link>
    <div className="nav-shell">
      <Logo />
      <button ref={toggle} type="button" className="menu-toggle icon-button" aria-expanded={open} aria-controls="site-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav id="site-nav" className={open ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
        {mainNav.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>)}
        <Link className="mobile-link" href="/trainers">Trainers</Link>
        <Link className="mobile-link" href="/planner">Training planner</Link>
        <Link className="mobile-link" href="/free-trial">Free trial</Link>
      </nav>
      <Button href="/free-trial" className="nav-trial">Free trial <ArrowUpRight size={15} /></Button>

    </div>
  </header>;
}

function Home() {
  const [live, setLive] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  return <>
    <section className={'hero' + (live && !sceneFailed ? ' hero-live' : '')} aria-labelledby="headline">
      <picture className="hero-picture">
        <source media="(max-width: 680px)" srcSet={siteUrl(images.heroMobile)} />
        <img className="hero-image" src={siteUrl(images.hero)} fetchPriority="high" alt="" width="1536" height="1024" />
      </picture>
      <div className="hero-shade" aria-hidden="true" />
      {live && <Equipment onFailure={() => setSceneFailed(true)} />}
      <div className="wrap hero-wrap">
        <div className="hero-content">
          <Kicker>The performance collective</Kicker>
          <h1 id="headline"><span>{brand.tagline[0]}</span><span>{brand.tagline[1]}<span className="hero-dot">.</span></span></h1>
          <p className="hero-description">{brand.campaignSummary[0]}<br />{brand.campaignSummary[1]}</p>
          <div className="hero-actions">
            <Button href="/free-trial">Start free trial <ArrowUpRight size={19} /></Button>
            <Button href="/facilities" variant="outline">Explore the gym <ArrowRight size={18} /></Button>
          </div>
        </div>
        <aside className="hero-index" aria-label="Campaign view"><span>FICTIONAL FITNESS CONCEPT</span><span>DESIGNED BY PAVANP</span></aside>
        <div className="hero-bottom">
          <Link className="scroll-link" href="#facility-intro"><ArrowDown size={16} /> Scroll to explore</Link>
          {sceneFailed && live && <p role="status" className="scene-status">3D is unavailable on this device. The campaign image is active.</p>}
          <button className="scene-toggle" type="button" aria-pressed={live} onClick={() => { setSceneFailed(false); setLive(!live); }}>
            <Box size={17} /> {live ? 'Back to campaign' : 'Explore in 3D'}
          </button>
        </div>
      </div>
    </section>
    <div className="discipline-strip">
      <div className="wrap strip-inner">{['Strength', 'Conditioning', 'Coaching', 'Recovery'].map(item => <span key={item}><b aria-hidden="true">✦</b>{item}</span>)}</div>
    </div>
    <section id="facility-intro" className="section wrap intro-section">
      <div className="section-heading">
        <div><Kicker>The facilities</Kicker><h2>THE FORGE<br /><em>FLOOR.</em></h2></div>
        <div className="intro-aside"><p>Iron, turf and space to do the work. Explore five training zones built around how you want to move.</p><Link className="text-link" href="/facilities">Enter the gym <ArrowUpRight size={17} /></Link></div>
      </div>
      <Link className="feature-photo photo-link" data-reveal href="/facilities">
        <img src={siteUrl(images.strength)} alt="A fully loaded barbell in a dark power rack" loading="lazy" width="768" height="512" />
        <div><p className="meta">Gym explorer</p><h3>STRENGTH FLOOR</h3></div><span className="photo-arrow"><ArrowUpRight /></span>
      </Link>
      <div className="concept-stats" aria-label="Illustrative FORGE offering">
        <p className="meta">Illustrative gym offering</p>
        <dl>{[[zones.length, 'Training zones'], [Object.keys(classTypes).length, 'Class formats'], [membership.plans.length, 'Membership types']].map(([value, label]) => <div key={label}><dt>{label}<span className="sr-only">, {value}</span></dt><dd data-stat={value} aria-hidden="true">{value}</dd></div>)}</dl>
      </div>
    </section>
    <section className="section section-surface">
      <div className="wrap">
        <div className="section-heading">
          <div><Kicker>Training programmes</Kicker><h2>FIND YOUR <em>WORK.</em></h2></div>
          <Link href="/planner" className="text-link">Build a training plan <ArrowUpRight size={17} /></Link>
        </div>
        <div className="program-rows">
          {programmes.map((item, i) => <Link href={'/' + item.id} className="program-row" key={item.id}><span className="meta">0{i + 1} / {item.code}</span><strong>{item.name}</strong><span>{item.summary}</span><ArrowUpRight /></Link>)}
        </div>
      </div>
    </section>
    <section className="split-section wrap section">
      <div className="split-image" data-reveal><img src={siteUrl(trainers[0].image)} alt="Fictional strength coach Maya Chen" loading="lazy" /></div>
      <div className="split-copy"><Kicker>Personal training</Kicker><h2>GOOD COACHES.<br /><em>BETTER SESSIONS.</em></h2><p>Find the coaching style that suits the way you train, from your first lift to your next challenge.</p><Button href="/trainers" variant="outline">Meet the coaches <ArrowUpRight size={18} /></Button></div>
    </section>
    <section className="section member-band"><div className="wrap section-heading"><div><Kicker>Membership</Kicker><h2>MAKE IT <em>YOURS.</em></h2><p>Start with the floor. Add classes, coaching or recovery on your terms.</p></div><Button href="/memberships">Compare memberships <ArrowUpRight size={18} /></Button></div></section>
    <JoinBanner />
  </>;
}

export function JoinBanner() {
  return <section className="join-banner"><div className="wrap"><h2>STEP INSIDE<span>.</span></h2><div><p>Get a feel for your first FORGE session.</p><Button href="/free-trial" variant="dark">Start free trial <ArrowUpRight size={18} /></Button></div></div></section>;
}

function Footer() {
  return <footer className="footer"><div className="wrap">
    <div className="footer-grid"><div><Logo /><p>{brand.disclosure}</p><Link href={brand.agencyUrl} className="text-link">Design by {brand.agency} <ArrowUpRight size={15} /></Link></div>
    <nav aria-label="Explore FORGE"><h3>Explore</h3>{[['/programmes', 'Training programmes'], ['/strength', 'Strength training'], ['/functional', 'Functional fitness'], ['/facilities', 'Facilities'], ['/trainers', 'Personal trainers'], ['/classes', 'Group classes']].map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
    <nav aria-label="Plan a visit"><h3>Plan a visit</h3>{[['/memberships', 'Memberships'], ['/timetable', 'Class timetable'], ['/planner', 'Training planner'], ['/free-trial', 'Free trial']].map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
    <nav aria-label="About FORGE"><h3>Information</h3>{[['/about', 'About FORGE'], ['/faq', 'FAQ'], ['/contact', 'Contact']].map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav></div>
    <div className="footer-base meta"><span>FORGE / Fitness concept</span><span>Independent portfolio project · PAVANP</span></div>
  </div></footer>;
}

const pages = {
  '/': Home, '/programmes': Programmes, '/facilities': Facilities, '/memberships': Memberships,
  '/trainers': Trainers, '/classes': Classes, '/timetable': Timetable, '/strength': () => <Programme id="strength" />,
  '/functional': () => <Programme id="functional" />, '/about': About, '/free-trial': Trial, '/faq': FAQ,
  '/contact': Contact, '/planner': Planner,
};

function NotFound() {
  return <section className="wrap section"><Kicker>404</Kicker><h1 className="display">PAGE NOT FOUND<span>.</span></h1><Button href="/">Back to home <ArrowRight size={18} /></Button></section>;
}

export function App({ path }) {
  const Page = pages[path] || NotFound;
  useMotion();
  useMagnet();
  return <><Header path={path} /><main id="main" tabIndex={-1}><Page /></main><Footer /></>;
}
