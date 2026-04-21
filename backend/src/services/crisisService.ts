import { CrisisResourceResponse } from "../types";

/**
 * Returns crisis hotline information for a given region.
 * In production this would query a database or external API.
 */
const RESOURCE_DB: Record<string, CrisisResourceResponse> = {
  US: {
    region: "US",
    resources: [
      {
        name: "988 Suicide & Crisis Lifeline",
        phone: "988",
        url: "https://988lifeline.org",
      },
      {
        name: "Crisis Text Line",
        phone: "Text HOME to 741741",
        url: "https://www.crisistextline.org",
      },
      {
        name: "SAMHSA National Helpline",
        phone: "1-800-662-4357",
        url: "https://www.samhsa.gov/find-help/national-helpline",
      },
    ],
  },
  IN: {
    region: "IN",
    resources: [
      { name: "iCall", phone: "9152987821", url: "https://icallhelpline.org" },
      {
        name: "Vandrevala Foundation",
        phone: "1860-2662-345",
        url: "https://www.vandrevalafoundation.com",
      },
    ],
  },
  DEFAULT: {
    region: "Global",
    resources: [
      {
        name: "Befrienders Worldwide",
        phone: "See website",
        url: "https://www.befrienders.org",
      },
      {
        name: "International Association for Suicide Prevention",
        phone: "See website",
        url: "https://www.iasp.info/resources/Crisis_Centres",
      },
    ],
  },
};

export const crisisService = {
  getResources(region?: string): CrisisResourceResponse {
    const key = region?.toUpperCase() ?? "DEFAULT";
    return RESOURCE_DB[key] ?? RESOURCE_DB.DEFAULT;
  },
};
