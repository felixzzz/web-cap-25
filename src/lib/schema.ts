import { SITE_URL } from "./constant"

export const ORGANIZATION_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`
export const ORGANIZATION_NAME = "PT Chandra Asri Pacific Tbk"
export const ORGANIZATION_ALT_NAME = "Chandra Asri Group"

export interface BreadcrumbItem {
  name: string
  url: string
}

export function buildCanonicalOrganization() {
  return {
    "@type": ["Organization", "Corporation"],
    "@id": ORGANIZATION_ID,
    name: ORGANIZATION_NAME,
    alternateName: ORGANIZATION_ALT_NAME,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/img/brand/logo-chandra-asri.png`,
    },
    sameAs: [
      "https://www.facebook.com/ChandraAsriGroup/",
      "https://www.instagram.com/chandraasri.id",
      "https://www.linkedin.com/company/pt-chandra-asri",
      "https://www.youtube.com/channel/UCoqBsqI8crt0OLCuD7f1UyQ",
      "https://x.com/ChandraasriID",
      "https://www.tiktok.com/@chandraasri.id",
    ],
  }
}

export function buildWebsiteSchema() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: ORGANIZATION_ALT_NAME,
    alternateName: ORGANIZATION_NAME,
    url: SITE_URL,
    publisher: { "@id": ORGANIZATION_ID },
  }
}

export function buildBreadcrumbListSchema(items: BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  }
}
