import { days, membership } from './content.mjs';

export function quoteMembership({ planId, frequencyId, durationId, addOns }) {
  const plan = membership.plans.find(({ id }) => id === planId);
  const frequency = membership.frequencies.find(({ id }) => id === frequencyId);
  const duration = membership.durations.find(({ id }) => id === durationId);
  const included = planId === 'all-access' ? ['classes', 'recovery'] : planId === 'performance' ? ['classes'] : [];
  const extras = Object.keys(membership.addOns).filter(key => addOns.includes(key) && !included.includes(key));
  const baseCents = Math.round((plan.base + frequency.price) * 100 * (1 - duration.discount));
  const addOnCents = extras.reduce((sum, key) => sum + membership.addOns[key].price * 100, 0);
  return { weekly: (baseCents + addOnCents) / 100, included, extras };
}

const movement = (name, equipment, cue) => ({ name, equipment, cue });
const movements = {
  squat: [movement('Bodyweight squat', 'bodyweight', 'Sit between your hips and keep the whole foot grounded.'), movement('Goblet squat', 'dumbbells', 'Hold one dumbbell near the chest and descend under control.'), movement('Barbell squat', 'barbell', 'Use rack safeties and practise with a light load.')],
  hinge: [movement('Hip hinge drill', 'bodyweight', 'Send your hips back with soft knees and a steady torso.'), movement('Dumbbell Romanian deadlift', 'dumbbells', 'Keep the weights close and stop at a comfortable stretch.'), movement('Barbell Romanian deadlift', 'barbell', 'Start light, keep the bar close and control each rep.')],
  push: [movement('Incline push-up', 'bodyweight', 'Use a stable surface and keep the ribs and hips aligned.'), movement('Dumbbell floor press', 'dumbbells', 'Lower the arms gently to the floor and press smoothly.')],
  pull: [movement('Prone W raise', 'bodyweight', 'Lift the arms gently and avoid arching your lower back.'), movement('Supported dumbbell row', 'dumbbells', 'Use a sturdy support and draw the elbow towards your hip.')],
  carry: [movement('March in place', 'bodyweight', 'Stand tall and land softly with each step.'), movement('Suitcase carry', 'dumbbells', 'Walk with one weight while keeping shoulders level.')],
  aerobic: [movement('Brisk walk', 'bodyweight', 'Keep a pace where you can still talk.')],
  mobility: [movement('Standing thoracic rotation', 'bodyweight', 'Rotate gently through a comfortable range.')],
};

const patterns = {
  strength: [['squat', 'push', 'pull'], ['hinge', 'push', 'carry']],
  conditioning: [['aerobic', 'carry', 'mobility'], ['aerobic', 'squat', 'push']],
  general: [['squat', 'push', 'mobility'], ['hinge', 'pull', 'aerobic']],
};

export function makeTrainingPlan({ goal, experience, trainingDays, equipment }) {
  const available = new Set(['bodyweight', ...equipment]);
  const uniqueDays = [...new Set(trainingDays)].filter(day => days.includes(day));
  return uniqueDays.sort((a, b) => days.indexOf(a) - days.indexOf(b)).map((day, index) => {
    const pattern = patterns[goal][index % 2];
    return { day, name: index % 2 === 0 ? 'Session A' : 'Session B', exercises: pattern.map(key => {
      const allowed = movements[key].filter(item => available.has(item.equipment));
      const exercise = allowed.at(-1);
      const dose = key === 'aerobic' ? '10–20 min at an easy pace' :
        key === 'mobility' ? '2 sets of 6 easy reps per side' :
        key === 'carry' ? '2 rounds of 20–30 seconds' :
        experience === 'new' ? '2 sets of 6–8 easy reps' : '3 sets of 8–10 controlled reps';
      return { ...exercise, dose };
    }) };
  });
}
