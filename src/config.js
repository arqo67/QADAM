// QADAM team settings. Fill in only real, working links: an empty value hides the
// corresponding button or footer link entirely — the site never shows a dead link.
//
// After changing this file run `npm run build` and publish the new dist/ folder.
export const CONFIG = {
  /** Google Form of the QADAM team for booking a consultation (https://forms.gle/… or https://docs.google.com/forms/…). */
  consultationForm: "",
  /** Form or page where visitors can report outdated information about an opportunity. */
  feedbackForm: "",
  /** Instagram of the project, e.g. "https://www.instagram.com/…". */
  instagram: "",
  /** Public repository with the source code. */
  github: "https://github.com/arqo67/QADAM",
  /** Address of the published site (used in README and the "About" page). */
  siteUrl: "",
};

const isHttp = (u) => typeof u === "string" && /^https:\/\/[^\s]+$/i.test(u.trim());

/** A config link, or null when it is empty or not a valid https:// address. */
export const link = (key) => (isHttp(CONFIG[key]) ? CONFIG[key].trim() : null);
