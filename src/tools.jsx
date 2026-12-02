import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Calendar, Check, ChevronLeft, ChevronRight, Clock, MapPin, Plus, X } from 'lucide-react';
import { brand, classTypes, days, membership, schedule, trainers, zones } from './content.mjs';
import { makeTrainingPlan, quoteMembership } from './logic.mjs';
import { Button, Link, Kicker, Modal, PageIntro } from './ui.jsx';
import { siteUrl } from './paths.js';

export function Facilities() {
  const [activeId, setActiveId] = useState(zones[0].id);
  const [activeSpot, setSpot] = useState(null);
  useEffect(() => {
    const requested = new URLSearchParams(location.search).get('zone');
    if (zones.some(item => item.id === requested)) setActiveId(requested);
  }, []);
  const zone = zones.find(item => item.id === activeId);
  function choose(id) {
    setActiveId(id);
    setSpot(null);
    const url = new URL(location.href);
    url.searchParams.set('zone', id);
    history.replaceState(null, '', url);
  }
  return <>
    <PageIntro eyebrow="The facilities" title="THE FORGE" accent="FLOOR."><p>Five training zones. Select a space, then open a hotspot to get closer.</p></PageIntro>
    <section className="wrap section explorer" aria-label="Gym explorer">
      <div className="zone-switch" aria-label="Training zones">{zones.map((item, index) => <button type="button" key={item.id} aria-pressed={item.id === activeId} onClick={() => choose(item.id)}><span className="meta">0{index + 1}</span>{item.name}</button>)}</div>
      <div key={zone.id} className="zone-visual">
        <img src={siteUrl(zone.image)} alt={zone.name + ' concept photograph'} width="768" height="512" />
        {zone.hotspots.map(([name, x, y], index) => <button className="hotspot" type="button" key={name} aria-label={name} aria-expanded={activeSpot === index} onClick={() => setSpot(activeSpot === index ? null : index)} style={{ left: x + '%', top: y + '%' }}>{activeSpot === index ? <X size={18} /> : <Plus size={18} />}</button>)}
      </div>
      <div className="zone-info">
        <div><Kicker>{zone.category}</Kicker><h2>{zone.name}<em>.</em></h2><p>{zone.description}</p></div>
        <div className="equipment-note" aria-live="polite">
          {activeSpot === null ? <p><MapPin size={18} /> Select a hotspot to see equipment details.</p> : <><strong>{zone.hotspots[activeSpot][0]}</strong><p>{zone.hotspots[activeSpot][3]}</p></>}
        </div>
      </div>
    </section>
  </>;
}

const aud = new Intl.NumberFormat('en-AU', { style: 'currency', currency: brand.currency });

export function Memberships() {
  const [planId, setPlan] = useState('performance');
  const [frequencyId, setFrequency] = useState('unlimited');
  const [durationId, setDuration] = useState('monthly');
  const [addOns, setAddOns] = useState([]);
  const [stage, setStage] = useState(null);
  const quote = quoteMembership({ planId, frequencyId, durationId, addOns });
  const plan = membership.plans.find(item => item.id === planId);
  return <>
    <PageIntro eyebrow="Membership configurator" title="TRAIN ON YOUR" accent="TERMS."><p>Choose where and how often you train. All prices are illustrative Australian dollars.</p></PageIntro>
    <section className="wrap section tool-section">
      <fieldset className="plain-fieldset"><legend>Compare membership types</legend><div className="plan-grid">
        {membership.plans.map(item => <label key={item.id} className={'plan-card' + (planId === item.id ? ' selected' : '')}>
          <input type="radio" name="membership" value={item.id} checked={planId === item.id} onChange={() => setPlan(item.id)} />
          <span className="plan-name">{item.name}</span><span>{item.description}</span><strong>{aud.format(item.base)} <small>/ week base</small></strong>
        </label>)}
      </div></fieldset>
      <div className="tool-grid">
        <div className="tool-panel"><h2>Configure your access</h2><div className="form-grid">
          <label>Training frequency<select value={frequencyId} onChange={event => setFrequency(event.target.value)}>{membership.frequencies.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label>Membership duration<select value={durationId} onChange={event => setDuration(event.target.value)}>{membership.durations.map(item => <option key={item.id} value={item.id}>{item.name}{item.discount > 0 ? ' · ' + (item.discount * 100) + '% off base' : ''}</option>)}</select></label>
        </div>
        <fieldset className="plain-fieldset add-ons"><legend>Access and coaching</legend>{Object.entries(membership.addOns).map(([key, item]) => {
          const included = quote.included.includes(key);
          return <label className="check-row" key={key}><input type="checkbox" checked={included || addOns.includes(key)} disabled={included} onChange={event => setAddOns(event.target.checked ? [...addOns, key] : addOns.filter(value => value !== key))} /><span>{item.name}</span><small>{included ? 'Included' : '+' + aud.format(item.price) + '/wk'}</small></label>;
        })}</fieldset></div>
        <aside className="quote-panel"><Kicker>Weekly estimate · AUD</Kicker><h2>{plan.name}</h2><output className="price" aria-live="polite">{aud.format(quote.weekly)}</output><ul>{['Gym floor and cardio', ...[...quote.included, ...quote.extras].map(key => membership.addOns[key].name)].map(item => <li key={item}><Check size={16} />{item}</li>)}</ul><Button onClick={() => setStage('review')}>Preview registration <ArrowRight size={18} /></Button></aside>
      </div>
    </section>
    {stage && <Modal title={stage === 'review' ? 'Review membership' : 'Demo complete'} onClose={() => setStage(null)}>
      {stage === 'review' ? <><p>{plan.name} · {aud.format(quote.weekly)} AUD per week. This registration does not collect details or start a membership.</p><Button onClick={() => setStage('done')}>Complete demo registration <ArrowRight size={18} /></Button></> : <><p role="status">You completed the registration preview. No membership or payment was created.</p><Button onClick={() => setStage(null)}>Back to memberships</Button></>}
    </Modal>}
  </>;
}

function toggle(list, value) {
  return list.includes(value) ? list.filter(item => item !== value) : [...list, value];
}

export function Planner() {
  const [goal, setGoal] = useState('strength');
  const [experience, setExperience] = useState('new');
  const [trainingDays, setDays] = useState(['Monday', 'Thursday']);
  const [equipment, setEquipment] = useState([]);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');
  function submit(event) {
    event.preventDefault();
    if (!trainingDays.length) { setError('Choose at least one training day.'); return; }
    setError('');
    setPlan(makeTrainingPlan({ goal, experience, trainingDays, equipment }));
  }
  return <>
    <PageIntro eyebrow="Training planner" title="BUILD YOUR" accent="WEEK."><p>Put together an illustrative schedule around your goals, kit and available time.</p></PageIntro>
    <section className="wrap section tool-grid planner-grid">
      <form onSubmit={submit} className="tool-panel"><h2>Training preferences</h2>
        <div className="form-grid">
          <label>Goal<select value={goal} onChange={event => setGoal(event.target.value)}><option value="strength">Build strength skills</option><option value="conditioning">Improve conditioning habits</option><option value="general">Move more often</option></select></label>
          <label>Experience<select value={experience} onChange={event => setExperience(event.target.value)}><option value="new">Getting started</option><option value="regular">I train regularly</option></select></label>
        </div>
        <fieldset className="plain-fieldset form-cluster"><legend>Training days</legend><div className="chip-wrap">{days.map(day => <label className="check-chip" key={day}><input type="checkbox" checked={trainingDays.includes(day)} onChange={() => { setDays(toggle(trainingDays, day)); setError(''); }} />{day.slice(0, 3)}</label>)}</div></fieldset>
        <fieldset className="plain-fieldset form-cluster"><legend>Available equipment</legend><div className="chip-wrap"><label className="check-chip"><input type="checkbox" checked disabled />Bodyweight</label>{['dumbbells', 'barbell'].map(item => <label className="check-chip" key={item}><input type="checkbox" checked={equipment.includes(item)} onChange={() => setEquipment(toggle(equipment, item))} />{item}</label>)}</div></fieldset>
        {error && <p className="error" role="alert">{error}</p>}
        <Button type="submit">Generate training plan <ArrowRight size={18} /></Button>
      </form>
      <div className="plan-output" aria-live="polite"><Kicker>Illustrative schedule</Kicker><h2>{plan ? 'Your training week' : 'Your plan goes here'}</h2>
        {!plan ? <p>Choose your days and equipment to see a sample week.</p> : plan.map(({ day, name, exercises }) => <article className="day-plan" key={day}><h3>{day}<span>{name}</span></h3>{exercises.map(exercise => <details key={exercise.name}><summary>{exercise.name}<Plus size={15} /></summary><p>{exercise.dose}. {exercise.cue}</p></details>)}</article>)}
        <p className="safety-note">This is general exercise education. Warm up, leave recovery time between demanding sessions and stop if a movement causes pain. Ask a qualified professional for individual guidance.</p>
      </div>
    </section>
  </>;
}

function plusDays(date, count) {
  const next = new Date(date);
  next.setDate(next.getDate() + count);
  return next;
}

function weekStart(offset) {
  const today = new Date();
  return plusDays(today, -((today.getDay() + 6) % 7) + offset * 7);
}

const shortDate = new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'short' });
const fullDate = new Intl.DateTimeFormat('en-AU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export function Timetable() {
  const [week, setWeek] = useState(0);
  const [filter, setFilter] = useState('all');
  const [booking, setBooking] = useState(null);
  const [count, setCount] = useState(1);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const monday = mounted ? weekStart(week) : null;
  const sunday = monday && plusDays(monday, 6);
  const weekLabel = monday
    ? shortDate.format(monday) + (monday.getFullYear() !== sunday.getFullYear() ? ' ' + monday.getFullYear() : '') + ' – ' + shortDate.format(sunday) + ' ' + sunday.getFullYear()
    : 'Sample week';
  function open(session) {
    setCount(1);
    setBooking({ session, date: plusDays(monday || weekStart(week), session.day), step: 'details' });
  }
  function go(step) { setBooking({ ...booking, step }); }
  const session = booking?.session;
  const trainer = trainers.find(person => person.id === session?.trainer);
  return <>
    <PageIntro eyebrow="Class timetable" title="FIND YOUR" accent="SESSION."><p>Browse a rotating sample week. Bookings are demonstrations and never reserve a real place.</p></PageIntro>
    <section className="wrap section timetable" aria-label="Weekly timetable">
      <div className="timetable-tools">
        <div className="week-control"><button type="button" className="icon-button" aria-label="Previous week" onClick={() => setWeek(week - 1)}><ChevronLeft /></button><strong aria-live="polite">{weekLabel}</strong><button type="button" className="icon-button" aria-label="Next week" onClick={() => setWeek(week + 1)}><ChevronRight /></button></div>
        <label>Filter by class<select value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All classes</option>{Object.entries(classTypes).map(([id, item]) => <option key={id} value={id}>{item.title}</option>)}</select></label>
      </div>
      <div className="week-grid">{days.map((day, index) => {
        const sessions = schedule.filter(item => item.day === index && (filter === 'all' || item.type === filter));
        return <section className="week-day" key={day}><h2>{day}<small>{monday ? shortDate.format(plusDays(monday, index)) : 'Sample schedule'}</small></h2>
          {sessions.length === 0 && <p className="empty-day">No matching sessions</p>}
          {sessions.map(item => <button type="button" className="session-card" key={item.id} onClick={() => open(item)}><span className="meta">{item.time} · {item.duration} min</span><strong>{item.title}</strong><span>{trainers.find(person => person.id === item.trainer).name}</span><span className={item.spots ? 'open-spots' : 'full-spots'}>{item.spots ? item.spots + ' sample spots' : 'Sample full'}</span></button>)}
        </section>;
      })}</div>
    </section>
    {booking && <Modal title={booking.step === 'done' ? 'Booking preview complete' : booking.step === 'review' ? 'Review demo booking' : session.title} onClose={() => setBooking(null)}>
      {booking.step === 'details' && <>
        <p>{session.description}</p><div className="session-meta"><span><Calendar size={18} />{fullDate.format(booking.date)}</span><span><Clock size={18} />{session.time} · {session.duration} min · {session.level}</span></div>
        <div className="coach-mini"><img src={siteUrl(trainer.image)} alt="" loading="lazy" /><div><strong>{trainer.name} · {trainer.focus}</strong><p>{trainer.bio}</p><Link href={'/trainers#' + trainer.id} className="text-link">View trainer profile <ArrowUpRight size={15} /></Link></div></div>
        <p>{session.spots ? session.spots + ' illustrative spots available.' : 'This sample session is full. Choose another class to try the booking flow.'}</p>
        {session.spots > 0 && <Button onClick={() => go('review')}>Continue to demo booking <ArrowRight size={18} /></Button>}
      </>}
      {booking.step === 'review' && <><p>{session.title} · {fullDate.format(booking.date)} at {session.time}</p><label className="modal-field">Demo places<select value={count} onChange={event => setCount(Number(event.target.value))}>{[1, 2, 3].filter(value => value <= session.spots).map(value => <option key={value} value={value}>{value}</option>)}</select></label><p>No personal information is collected and no appointment will be created.</p><div className="button-row"><Button variant="outline" onClick={() => go('details')}>Back</Button><Button onClick={() => go('done')}>Confirm demo booking <Check size={18} /></Button></div></>}
      {booking.step === 'done' && <><p role="status">Demo complete for {count} {count === 1 ? 'place' : 'places'} in {session.title}. No appointment was created.</p><Button onClick={() => setBooking(null)}>Back to timetable</Button></>}
    </Modal>}
  </>;
}
