/**
 * SuperMemo SM-2 spaced repetition algorithm.
 *
 * @param {object} current - Current card state
 * @param {number} current.repetitions  - Number of successful reviews in a row
 * @param {number} current.easeFactor   - EF (starts at 2.5, min 1.3)
 * @param {number} current.intervalDays - Current interval in days
 * @param {number} quality              - Review quality 0–5 (0=blackout, 5=perfect)
 * @returns {object} Updated { repetitions, easeFactor, intervalDays, dueDate }
 */
export function sm2(current, quality) {
  let { repetitions, easeFactor, intervalDays } = current;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
  );

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + intervalDays);

  return {
    repetitions,
    easeFactor: Math.round(easeFactor * 1000) / 1000,
    intervalDays,
    dueDate: dueDate.toISOString(),
  };
}
