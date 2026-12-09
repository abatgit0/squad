export const DROP = {
  id: "001",
  dateISO: "2027-01-31T18:00:00+01:00",
  dateLabel: "31 January 2027",
  shortDate: "31.01.27",
  timeLabel: "18:00 WAT",
  headlineDate: "31 January",
  priceFrom: "15,000",
  priceTo: "25,000",
};

export const ACCESS_COOKIE = "squad_drop_access";
export const ACCESS_TTL_SECONDS = 60 * 60 * 12;
export const FORM_COOKIE = "squad_form_start";
export const FORM_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
export const MIN_FILL_MS = 3000;

export function getDropState() {
  return process.env.DROP_STATE === "live" ? "live" : "waitlist";
}
