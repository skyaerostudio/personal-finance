/**
 * Calculates the last working day (Monday - Friday) of a given month and year.
 */
export function getLastWorkingDayOfMonth(year: number, month: number): Date {
  // Get last day of the month
  const lastDay = new Date(year, month + 1, 0);
  const dayOfWeek = lastDay.getDay();

  if (dayOfWeek === 6) {
    // Saturday -> Friday (subtract 1 day)
    lastDay.setDate(lastDay.getDate() - 1);
  } else if (dayOfWeek === 0) {
    // Sunday -> Friday (subtract 2 days)
    lastDay.setDate(lastDay.getDate() - 2);
  }

  return lastDay;
}

/**
 * Checks if a given date is the last working day (Monday - Friday) of its month.
 */
export function isLastWorkingDayOfMonth(date: Date = new Date()): boolean {
  const lastWorkingDay = getLastWorkingDayOfMonth(date.getFullYear(), date.getMonth());
  return (
    date.getDate() === lastWorkingDay.getDate() &&
    date.getMonth() === lastWorkingDay.getMonth() &&
    date.getFullYear() === lastWorkingDay.getFullYear()
  );
}

/**
 * Checks if a given date falls within the Payday Window
 * (either the last working day of the month or 1 day prior).
 */
export function checkPaydayWindow(date: Date = new Date()): {
  isPaydayToday: boolean;
  isPaydayUpcoming: boolean;
  isPaydayWindow: boolean;
  lastWorkingDayFormatted: string;
} {
  const year = date.getFullYear();
  const month = date.getMonth();

  const lastWorkingDay = getLastWorkingDayOfMonth(year, month);

  // Calculate 1 day prior
  const dayBefore = new Date(lastWorkingDay);
  dayBefore.setDate(dayBefore.getDate() - 1);
  // If dayBefore falls on weekend (unlikely if lastWorkingDay is Friday, dayBefore is Thursday), handle gracefully
  if (dayBefore.getDay() === 0) dayBefore.setDate(dayBefore.getDate() - 2);
  else if (dayBefore.getDay() === 6) dayBefore.setDate(dayBefore.getDate() - 1);

  const d = date.getDate();
  const m = date.getMonth();
  const y = date.getFullYear();

  const isPaydayToday = d === lastWorkingDay.getDate() && m === lastWorkingDay.getMonth() && y === lastWorkingDay.getFullYear();
  const isPaydayUpcoming = d === dayBefore.getDate() && m === dayBefore.getMonth() && y === dayBefore.getFullYear();

  const options: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' };
  const lastWorkingDayFormatted = lastWorkingDay.toLocaleDateString('en-US', options);

  return {
    isPaydayToday,
    isPaydayUpcoming,
    isPaydayWindow: isPaydayToday || isPaydayUpcoming,
    lastWorkingDayFormatted
  };
}
