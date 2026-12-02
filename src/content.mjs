export const brand = {
  name: 'FORGE',
  agency: 'PAVANP',
  agencyUrl: 'https://pavanp.me',
  tagline: ['BUILT', 'DIFFERENT'],
  campaignSummary: ['Serious training. Purpose-built spaces.', 'A stronger way to show up.'],
  disclosure: 'FORGE is a fictional fitness concept and interactive demonstration designed by PAVANP.',
  currency: 'AUD',
};

export const images = {
  hero: '/media/hero.webp',
  heroMobile: '/media/hero-mobile.webp',
  strength: '/media/strength.webp',
  functional: '/media/functional.webp',
  cardio: '/media/cardio.webp',
  recovery: '/media/recovery.webp',
  classes: '/media/classes.webp',
  trainerA: '/media/trainer-a.webp',
  trainerB: '/media/trainer-b.webp',
  trainerC: '/media/trainer-c.webp',
};

export const zones = [
  { id: 'strength', name: 'Strength floor', category: 'Lift heavy', image: images.strength, description: 'A dedicated floor for barbell training with open racks, platforms and room to build confidence under load.', hotspots: [['Power racks', 39, 44, 'Adjustable safeties and unrack heights support squats and presses.'], ['Plate storage', 73, 67, 'Bumper plates pair with the lifting platforms for controlled barbell work.']] },
  { id: 'functional', name: 'Functional arena', category: 'Move freely', image: images.functional, description: 'An open turf and conditioning space for carries, intervals and changes of direction.', hotspots: [['Battle ropes', 54, 66, 'Use short work intervals and controlled waves to practise rhythm.'], ['Open training lane', 78, 48, 'Clear floor space for carries, sled patterns and warm-ups.']] },
  { id: 'cardio', name: 'Cardio deck', category: 'Find your pace', image: images.cardio, description: 'Machines for easy aerobic work, structured intervals and low-impact conditioning.', hotspots: [['Air bikes', 42, 57, 'Fan resistance responds to your effort, making it easy to adjust intensity.'], ['Cardio lanes', 72, 57, 'Leave a clear path between machines and start at an easy pace.']] },
  { id: 'classes', name: 'Group studio', category: 'Train together', image: images.classes, description: 'An instructor-led space with room for circuit training, mobility and coached sessions.', hotspots: [['Training floor', 53, 67, 'Movable stations make room for small-group circuits.'], ['Coach station', 75, 45, 'The coach demos progressions and offers lower-impact alternatives.']] },
  { id: 'recovery', name: 'Recovery suite', category: 'Reset', image: images.recovery, description: 'A quiet space to finish a session, unwind and reset before the next effort.', hotspots: [['Cold plunge', 54, 61, 'Illustrative supervised amenity. Participation is always optional.'], ['Reset area', 77, 45, 'Space for easy mobility and downshifting after training.']] },
];

export const programmes = [
  { id: 'strength', name: 'Strength training', code: 'STR', image: images.strength, summary: 'Own the fundamentals. Build skill and confidence under the bar.', sessions: ['Squat, hinge and press fundamentals', 'Progressive full-body sessions', 'Technique work and rest between efforts'] },
  { id: 'functional', name: 'Functional fitness', code: 'FNC', image: images.functional, summary: 'Move with intent. Train strength, coordination and conditioning together.', sessions: ['Carries and sled patterns', 'Scalable conditioning intervals', 'Movement practice across multiple planes'] },
  { id: 'classes', name: 'Group classes', code: 'GRP', image: images.classes, summary: 'Bring the effort. Find a coached session that fits your pace.', sessions: ['Strength Lab for barbell practice', 'Engine Room for conditioning', 'Reset Flow for mobility'] },
];

export const trainers = [
  { id: 'maya', name: 'Maya Chen', focus: 'Strength & technique', image: images.trainerA, bio: 'Maya’s sample sessions emphasise a clear setup, controlled reps and repeatable technique.' },
  { id: 'jax', name: 'Jax Rivera', focus: 'Conditioning & movement', image: images.trainerB, bio: 'Jax builds sample sessions around scalable intervals, carries and accessible progressions.' },
  { id: 'nia', name: 'Nia Okafor', focus: 'Mobility & group training', image: images.trainerC, bio: 'Nia’s sample sessions focus on comfortable ranges of motion and deliberate transitions.' },
];

export const classTypes = {
  strength: { title: 'Strength Lab', trainer: 'maya', level: 'All levels', duration: 50, description: 'A coached full-body lifting session with scalable sets and time to practise technique.' },
  conditioning: { title: 'Engine Room', trainer: 'jax', level: 'All levels', duration: 45, description: 'An interval session using bikes, carries and bodyweight drills. Choose a sustainable pace.' },
  mobility: { title: 'Reset Flow', trainer: 'nia', level: 'All levels', duration: 35, description: 'Low-intensity, guided movement through comfortable ranges of motion.' },
  functional: { title: 'Forge Circuit', trainer: 'jax', level: 'Intermediate', duration: 45, description: 'Rotate through functional strength and conditioning stations with built-in recovery.' },
};

export const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const schedule = [
  [0, '06:00', 'strength', 7], [0, '17:30', 'conditioning', 4], [1, '07:00', 'mobility', 10],
  [1, '18:00', 'functional', 3], [2, '06:00', 'conditioning', 6], [2, '17:30', 'strength', 0],
  [3, '07:00', 'strength', 8], [3, '18:00', 'mobility', 9], [4, '06:00', 'functional', 5],
  [4, '17:00', 'conditioning', 4], [5, '08:00', 'strength', 2], [5, '10:00', 'mobility', 12],
  [6, '09:00', 'functional', 6], [6, '10:30', 'mobility', 8],
].map(([day, time, type, spots]) => ({ id: day + '-' + time, day, time, type, spots, ...classTypes[type] }));

export const membership = {
  plans: [
    { id: 'essential', name: 'Essential', base: 24, description: 'Gym floor and cardio access.' },
    { id: 'performance', name: 'Performance', base: 37, description: 'Gym access, plus group classes.' },
    { id: 'all-access', name: 'All Access', base: 52, description: 'Gym, group classes and the recovery suite.' },
  ],
  frequencies: [{ id: 'flex', name: 'Up to 2 visits / week', price: -5 }, { id: 'unlimited', name: 'Unlimited visits', price: 0 }],
  durations: [{ id: 'monthly', name: 'Month to month', discount: 0 }, { id: 'half-year', name: '6 months', discount: 0.05 }, { id: 'year', name: '12 months', discount: 0.1 }],
  addOns: { classes: { name: 'Group classes', price: 9 }, coaching: { name: 'One PT session per week', price: 45 }, recovery: { name: 'Recovery suite', price: 13 } },
};

export const faqs = [
  ['Is FORGE a real gym?', 'FORGE is a fictional demonstration by PAVANP. The facilities, trainers, memberships and schedules are illustrative.'],
  ['Will a class booking reserve a place?', 'No. The booking flow runs in your browser and does not contact a gym, create an appointment or store personal details.'],
  ['Are memberships and trials paid?', 'Displayed prices are sample Australian dollars. The website does not take payment or activate memberships.'],
  ['How does the training planner work?', 'The planner selects sample movements from a built-in catalogue based on your goal, experience, days and equipment. It offers general exercise education.'],
  ['Can I get a site like this for my business?', 'Visit PAVANP for website design enquiries. FORGE demonstrates a standalone build with editable content and open-source tooling.'],
];

export const routes = {
  '/': ['Home', 'Interactive fitness concept and training experience.'],
  '/programmes': ['Training programmes', 'Explore strength, functional fitness and group training.'],
  '/facilities': ['Facilities', 'Explore the training zones in the FORGE gym.'],
  '/memberships': ['Memberships', 'Configure an illustrative FORGE membership in AUD.'],
  '/trainers': ['Personal trainers', 'Meet the fictional coaching team.'],
  '/classes': ['Group classes', 'Discover coached strength, conditioning and mobility classes.'],
  '/timetable': ['Class timetable', 'Browse the sample schedule and try a demo booking.'],
  '/strength': ['Strength training', 'Discover the FORGE strength programme.'],
  '/functional': ['Functional fitness', 'Explore movement and conditioning at FORGE.'],
  '/about': ['About', 'Meet the fictional training concept designed by PAVANP.'],
  '/free-trial': ['Free trial', 'Preview the FORGE introductory experience.'],
  '/faq': ['FAQ', 'Answers about the FORGE demonstration.'],
  '/contact': ['Contact', 'Get in touch with the creator of FORGE.'],
  '/planner': ['Training planner', 'Generate an illustrative weekly training schedule.'],
};
