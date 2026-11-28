/**
 * The short credit of a picture, read from its manifest entry: "{creator} · {source} · {rights}".
 * The source is the federal collection named by the address of the source page. A diagram's
 * credit line already names its data source, so it is "{credit line} · {legal basis}". Proper
 * names, in English (shown with lang="en"). Pure: no React, no DOM.
 */
import type { PictureEntry } from "../engine/question-images";

/** Federal collections by the domain of their pages (the hosts of data/images/manifest.json). */
const COLLECTIONS: ReadonlyArray<readonly [domain: string, name: string]> = [
  ["loc.gov", "Library of Congress"],
  ["archives.gov", "National Archives"],
  ["si.edu", "Smithsonian"],
  ["nps.gov", "National Park Service"],
  ["census.gov", "U.S. Census Bureau"],
  ["usgs.gov", "U.S. Geological Survey"],
];

/** The collection a source page belongs to, or null. */
export function collectionOf(url: string): string | null {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
  for (const [domain, name] of COLLECTIONS) if (host === domain || host.endsWith(`.${domain}`)) return name;
  return null;
}

export function pictureCredit(picture: PictureEntry): string {
  if (picture.kind === "diagram") return [picture.creator, picture.rights].filter((p) => p !== "").join(" · ");
  return [picture.creator, collectionOf(picture.sourcePageUrl), picture.rights].filter((p): p is string => p !== null && p !== "").join(" · ");
}
