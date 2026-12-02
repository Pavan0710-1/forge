import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Calendar, Check, Clock, Dumbbell, Plus } from 'lucide-react';
import { brand, classTypes, faqs, images, programmes, trainers } from './content.mjs';
import { Button, Link, Kicker, Modal, PageIntro } from './ui.jsx';
import { siteUrl } from './paths.js';

export function Programmes() {
  return <>
    <PageIntro eyebrow="Training programmes" title="FIND YOUR" accent="WORK."><p>Build your foundation under the bar, move through the arena or find your rhythm in a group.</p></PageIntro>
    <section className="wrap section editorial-programmes">{programmes.map((item, index) => <article key={item.id} className="editorial-programme">
      <Link href={'/' + item.id} className="editorial-photo photo-link" aria-label={item.name} data-reveal><img src={siteUrl(item.image)} alt="" loading={index > 0 ? 'lazy' : 'eager'} /></Link>
      <div><Kicker>{item.code} / Training discipline</Kicker><h2>{item.name}<em>.</em></h2><p>{item.summary}</p><Link className="text-link" href={'/' + item.id}>Explore {item.name.toLowerCase()} <ArrowUpRight size={17} /></Link></div>
    </article>)}
    <div className="inline-cta"><p>Find a sample schedule for the kit you have.</p><Button href="/planner">Open training planner <ArrowRight size={18} /></Button></div></section>
  </>;
}

export function Programme({ id }) {
  const item = programmes.find(programme => programme.id === id);
  const strength = id === 'strength';
  return <>
    <PageIntro eyebrow={strength ? 'The strength floor' : 'The functional arena'} title={strength ? 'OWN THE' : 'MOVE WITH'} accent={strength ? 'BAR.' : 'INTENT.'} image={item.image} className={'discipline-' + id}><p>{item.summary}</p><Button href="/planner">Build your week <ArrowUpRight size={17} /></Button></PageIntro>
    <section className={'wrap section detail-layout detail-' + id}>
      <div><Kicker>{item.name}</Kicker><h2>{strength ? 'EVERY REP COUNTS.' : 'TRAIN THE WHOLE SYSTEM.'}</h2><p>{strength ? 'Start with the patterns you can repeat well. Controlled reps and manageable loads make it easier to develop reliable lifting technique.' : 'Alternate deliberate strength work with scalable bouts of conditioning. Use effort and recovery as the dials, then find a pace you can repeat.'}</p></div>
      <ol className="number-list">{item.sessions.map((session, index) => <li key={session}><span className="meta">0{index + 1}</span><strong>{session}</strong></li>)}</ol>
      <Link className="text-link" href={'/facilities?zone=' + id}>Explore the training zone <ArrowUpRight size={17} /></Link>
    </section>
  </>;
}

export function Trainers() {
  return <>
    <PageIntro eyebrow="Personal trainers" title="THE WORK" accent="CREW."><p>Three fictional coaching profiles, each with a different approach to training.</p></PageIntro>
    <section className="wrap section trainers-grid">{trainers.map(person => <article className="trainer" id={person.id} key={person.id}>
      <div className="trainer-image" data-reveal><img src={siteUrl(person.image)} alt={'Fictional trainer ' + person.name} width="768" height="512" loading="lazy" /></div>
      <Kicker>{person.focus}</Kicker><h2>{person.name}</h2><p>{person.bio}</p><Link className="text-link" href="/timetable">See sample classes <ArrowUpRight size={17} /></Link>
    </article>)}</section>
  </>;
}

export function Classes() {
  return <>
    <PageIntro eyebrow="Group fitness" title="BETTER" accent="TOGETHER." image={images.classes}><p>Find a coached session, from your first lift to your next conditioning block.</p><Button href="/timetable">View class timetable <ArrowUpRight size={17} /></Button></PageIntro>
    <section className="wrap section classes-layout"><div><Kicker>The class roster</Kicker><h2>CHOOSE YOUR PACE.</h2></div>
      <div className="class-list">{Object.values(classTypes).map(item => <article key={item.title}><div><h3>{item.title}</h3><span className="meta"><Clock size={15} />{item.duration} min · {item.level}</span></div><p>{item.description}</p></article>)}</div>
    </section>
  </>;
}

export function About() {
  return <>
    <PageIntro eyebrow="About FORGE" title="A PLACE TO" accent="DO THE WORK." image={images.hero}><p>FORGE imagines a performance gym built around movement, good coaching and a sense of purpose.</p></PageIntro>
    <section className="wrap section about-story"><h2>BUILT AS A<br /><em>DEMONSTRATION.</em></h2><div><p>{brand.disclosure}</p><p>The project explores how a fitness business could connect its campaign, physical space and everyday decisions through an interactive website.</p><p>The gym, coaches, schedules and prices are fictional. Programme, membership and booking tools operate entirely in your browser.</p><Link className="text-link" href={brand.agencyUrl}>Visit PAVANP <ArrowUpRight size={17} /></Link></div></section>
  </>;
}

const trialOptions = [
  { id: 'tour', title: 'Explore the floor', detail: 'A sample gym walk-through and equipment orientation.', icon: Dumbbell },
  { id: 'class', title: 'Try a group session', detail: 'A sample introduction to coached group training.', icon: Calendar },
];

export function Trial() {
  const [choice, setChoice] = useState('tour');
  const [submitted, setSubmitted] = useState(false);
  const selected = trialOptions.find(item => item.id === choice);
  return <section className="trial-page">
    <div className="trial-photo"><img src={siteUrl(images.functional)} alt="Athlete using battle ropes in an industrial gym" width="768" height="512" /></div>
    <div className="trial-content"><Kicker>Free trial demonstration</Kicker><h1 className="display">FIRST<br />SESSION<em>.</em></h1><p>Choose a sample introduction. No personal details, appointments or payments are involved.</p>
      <form onSubmit={event => { event.preventDefault(); setSubmitted(true); }}>
        <fieldset className="plain-fieldset trial-options"><legend>Choose a trial experience</legend>{trialOptions.map(item => <label className="trial-option" key={item.id}><input type="radio" name="trial" checked={choice === item.id} onChange={() => setChoice(item.id)} /><item.icon size={21} /><span><strong>{item.title}</strong><small>{item.detail}</small></span></label>)}</fieldset>
        <Button type="submit">Preview my free trial <ArrowRight size={18} /></Button>
      </form>
    </div>
    {submitted && <Modal title="Trial preview complete" onClose={() => setSubmitted(false)}><p role="status"><Check size={18} /> You selected {selected.title.toLowerCase()}. No appointment was created.</p><Button onClick={() => setSubmitted(false)}>Done</Button></Modal>}
  </section>;
}

export function FAQ() {
  return <>
    <PageIntro eyebrow="Frequently asked questions" title="GOOD TO" accent="KNOW."><p>How the FORGE experience works and what its demo tools do.</p></PageIntro>
    <section className="wrap section faq-layout"><div><Kicker>Need more information?</Kicker><Link className="text-link" href="/contact">Go to contact <ArrowUpRight size={17} /></Link></div><div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<Plus size={21} /></summary><p>{answer}</p></details>)}</div></section>
  </>;
}

export function Contact() {
  return <section className="contact-page"><div className="wrap">
    <Kicker>Contact the creator</Kicker><h1 className="display">LET’S TALK<br /><em>DESIGN.</em></h1>
    <div className="contact-bottom"><p>{brand.disclosure} For website design enquiries, get in touch through PAVANP.</p><Button href={brand.agencyUrl} variant="dark">Visit PAVANP <ArrowUpRight size={20} /></Button></div>
  </div></section>;
}
