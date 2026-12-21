// Dates (Phase 4 step P4-3; decisions Q6 and Q25).
// Content stores calendar dates as "YYYY-MM-DD" text. These helpers show
// them without ever converting through a time zone, so a date reads the
// same for every visitor, whatever their clock says.
//
// new Date("2025-05-23") means midnight UTC; formatted in a browser west of
// UTC it becomes May 22. Formatting the same instant in UTC avoids that.

const display = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

/** The UTC instant at the start of a "YYYY-MM-DD" date, or undefined if it isn't one. */
function startOfDay(plain: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(plain);
  if (!match) return undefined;
  const [y, m, d] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? date : undefined;
}

/** "2026-12-21" → "December 21, 2026" (Q25). Returns the input unchanged if it isn't a date. */
export function formatDate(plain: string): string {
  const date = startOfDay(plain);
  return date ? display.format(date) : plain;
}

/** The value for <time datetime="…">: the stored date itself, when it is valid (A14). */
export function datetimeValue(plain: string): string | undefined {
  return startOfDay(plain) ? plain : undefined;
}
