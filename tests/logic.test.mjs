import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeTrainingPlan, quoteMembership } from '../src/logic.mjs';
import { days, schedule, trainers } from '../src/content.mjs';

test('membership applies duration to base and ignores duplicate inclusive add-ons', () => {
  const quote = quoteMembership({ planId: 'all-access', frequencyId: 'flex', durationId: 'year', addOns: ['classes', 'recovery', 'coaching', 'coaching'] });
  assert.deepEqual(quote, { weekly: 87.30, included: ['classes', 'recovery'], extras: ['coaching'] });
});

test('membership uses AUD cent rounding and includes selected extras', () => {
  const quote = quoteMembership({ planId: 'essential', frequencyId: 'flex', durationId: 'half-year', addOns: ['classes'] });
  assert.equal(quote.weekly, 27.05);
});

test('planner is deterministic, removes duplicate days and respects equipment', () => {
  const options = { goal: 'strength', experience: 'new', trainingDays: ['Friday', 'Monday', 'Monday'], equipment: [] };
  const plan = makeTrainingPlan(options);
  assert.deepEqual(plan, makeTrainingPlan(options));
  assert.deepEqual(plan.map(item => item.day), ['Monday', 'Friday']);
  assert.ok(plan.every(item => item.exercises.every(exercise => exercise.equipment === 'bodyweight')));
  const barbell = makeTrainingPlan({ ...options, experience: 'regular', equipment: ['barbell'] });
  assert.equal(barbell[0].exercises[0].name, 'Barbell squat');
  assert.match(barbell[0].exercises[0].dose, /3 sets/);
});

test('every schedule entry references a trainer and has unique, bounded data', () => {
  assert.equal(new Set(schedule.map(item => item.id)).size, schedule.length);
  for (const session of schedule) {
    assert.ok(trainers.some(person => person.id === session.trainer));
    assert.ok(days[session.day]);
    assert.ok(session.spots >= 0);
  }
});
