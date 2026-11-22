// Content markers. `npm run check:content` lists every tbd() and draft() left in src/content.
// The OJT guidelines forbid placeholder text in the submitted site, so tbd() must reach zero.

export type Tbd = { readonly __tbd: true; readonly note: string; readonly sample?: string };

/**
 * Missing fact only the owner can supply.
 * With a `sample`, the site shows the sample as if it were real (so the layout can be judged complete);
 * without one, it shows a highlighted placeholder. Either way it stays on the check:content list.
 * Open the site with `?tbd` in the URL to outline every sample on the page.
 */
export const tbd = (note: string, sample?: string): Tbd => ({ __tbd: true, note, sample });

/** Text written on the owner's behalf. Renders normally; listed for review. */
export const draft = (text: string): string => text;

export const isTbd = (value: unknown): value is Tbd =>
  typeof value === "object" && value !== null && "__tbd" in value;

export type Text = string | Tbd;

/** Plain string for attributes and links: the real value, else the sample, else "". */
export const str = (value: Text | undefined): string =>
  value === undefined ? "" : isTbd(value) ? (value.sample ?? "") : value;

/** True when there is nothing to show yet (a tbd without a sample). */
export const isEmpty = (value: Text | undefined): boolean => str(value) === "";
