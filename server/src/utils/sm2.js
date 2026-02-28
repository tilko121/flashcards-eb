/**
 * SuperMemo SM-2 spaced repetition algorithm.
 *
 * @param {object} current - Current card state
 * @param {number} current.repetitions  - Number of successful reviews in a row
 * @param {number} current.easeFactor   - EF (starts at 2.5, min 1.3)
 * @param {number} current.intervalDays - Current interval in days (may be fractional for sub-day)
 * @param {number} quality              - Review quality 0–5 (0=blackout, 5=perfect)
 * @param {object} settings             - Per-deck interval overrides
 * @returns {object} Updated { repetitions, easeFactor, intervalDays, dueDate }
 */

const VALID_UNITS = new Set(['days', 'hours', 'minutes']);

function toDays(value, unit) {
  if (unit === 'minutes') return value / (60 * 24);
  if (unit === 'hours')   return value / 24;
  return value; // days
}

export function sm2(current, quality, settings = {}) {
  let { repetitions, easeFactor, intervalDays } = current;

  const {
    again_days        = 1,
    again_unit        = 'days',
    hard_days         = null,
    hard_unit         = 'days',
    good_days         = null,
    good_unit         = 'days',
    easy_days         = null,
    easy_unit         = 'days',
    max_interval_days = 365,
  } = settings;

  if (quality < 3) {
    repetitions  = 0;
    intervalDays = toDays(again_days, VALID_UNITS.has(again_unit) ? again_unit : 'days');
  } else {
    // Compute SM-2 base interval (always in days)
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;

    // Apply per-button overrides when configured; otherwise keep SM-2 result
    if      (quality === 3 && hard_days != null) intervalDays = toDays(hard_days, VALID_UNITS.has(hard_unit) ? hard_unit : 'days');
    else if (quality === 4 && good_days != null) intervalDays = toDays(good_days, VALID_UNITS.has(good_unit) ? good_unit : 'days');
    else if (quality === 5 && easy_days != null) intervalDays = toDays(easy_days, VALID_UNITS.has(easy_unit) ? easy_unit : 'days');

    intervalDays = Math.min(intervalDays, max_interval_days);
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
  );

  // Use ms arithmetic so fractional days (hours/minutes) schedule correctly
  const dueDate = new Date(Date.now() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    repetitions,
    easeFactor: Math.round(easeFactor * 1000) / 1000,
    intervalDays,
    dueDate: dueDate.toISOString(),
  };
}
