// Content markers. `npm run check:content` lists every tbd() and draft() left in src/content.
// The OJT guidelines forbid placeholder text in the submitted site, so tbd() must reach zero.

export type Tbd = { readonly __tbd: true; readonly note: string };

/** Missing fact only the owner can supply. Renders as a highlighted placeholder. */
export const tbd = (note: string): Tbd => ({ __tbd: true, note });

/** Text written on the owner's behalf. Renders normally; listed for review. */
export const draft = (text: string): string => text;

export const isTbd = (value: unknown): value is Tbd =>
  typeof value === "object" && value !== null && "__tbd" in value;

export type Text = string | Tbd;
