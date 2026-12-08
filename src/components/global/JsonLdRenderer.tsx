import { SITE_URL } from "@/lib/constant"
import {
  BreadcrumbItem,
  buildBreadcrumbListSchema,
  buildCanonicalOrganization,
  ORGANIZATION_ALT_NAME,
  ORGANIZATION_ID,
  WEBSITE_ID,
} from "@/lib/schema"
import { getLocalizedContent } from "@/lib/utils"

interface JsonLdRendererProps {
  meta: any
  locale: "en" | "id"
  pageType:
    | "home"
    | "who-we-are"
    | "investor"
    | "governance"
    | "business-solution-overview"
    | "chemical-solutions"
    | "business-line"
  customProps?: {
    title?: string
    description?: string
    url?: string
  }
  breadcrumbs?: BreadcrumbItem[]
}

export default function JsonLdRenderer({
  meta,
  locale,
  pageType,
  customProps,
  breadcrumbs,
}: JsonLdRendererProps) {
  const customSchemaRaw = getLocalizedContent(
    locale,
    meta?.seo?.seo_schema_en,
    meta?.seo?.seo_schema_id
  )

  let schemaObj: any = null

  if (customSchemaRaw) {
    try {
      schemaObj =
        typeof customSchemaRaw === "string"
          ? JSON.parse(customSchemaRaw)
          : customSchemaRaw
    } catch (e) {
      console.error("Invalid custom JSON-LD schema provided from CMS:", e)
    }
  }

  if (!schemaObj) {
    const organizationRef = { "@id": ORGANIZATION_ID }

    if (pageType === "governance") {
      schemaObj = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${SITE_URL}/${locale}/governance`,
        url: `${SITE_URL}/${locale}/governance`,
        name:
          locale === "id"
            ? "Tata Kelola | Chandra Asri Group"
            : "Governance | Chandra Asri Group",
        description: customProps?.description ?? "",
        isPartOf: { "@id": WEBSITE_ID },
        publisher: organizationRef,
      }
    } else if (pageType === "who-we-are") {
      schemaObj = {
        "@context": "https://schema.org",
        ...buildCanonicalOrganization(),
        address: {
          "@type": "PostalAddress",
          streetAddress:
            "Wisma Barito Pacific Tower A, 7th Floor, Jl. Let. Jend. S. Parman kav.62-63",
          addressLocality: "Jakarta",
          postalCode: "11410",
          addressCountry: "ID",
        },
        telephone: "+62-21-530-7950",
        faxNumber: "+62-21-530-8930",
      }
    } else if (pageType === "investor") {
      schemaObj = {
        "@context": "https://schema.org",
        "@type": "Service",
        name:
          locale === "id"
            ? "Hubungan Investor Chandra Asri Group"
            : "Chandra Asri Group Investor Relations",
        provider: organizationRef,
        description:
          locale === "id"
            ? "Layanan dan laporan keuangan hubungan investor PT Chandra Asri Pacific Tbk."
            : "PT Chandra Asri Pacific Tbk investor relations services and financial reports.",
      }
    } else if (pageType === "business-solution-overview") {
      schemaObj = {
        "@context": "https://schema.org",
        "@type": "Service",
        name:
          customProps?.title ||
          (locale === "id"
            ? "Solusi Bisnis Chandra Asri Group"
            : "Chandra Asri Group Business Solutions"),
        url: customProps?.url || `${SITE_URL}/${locale}/our-business`,
        provider: organizationRef,
        description:
          customProps?.description ||
          (locale === "id"
            ? "Menyediakan solusi energi, kimia, infrastruktur, dan mobilitas yang terintegrasi."
            : "Providing integrated energy, chemical, infrastructure, and mobility solutions."),
      }
    } else if (
      pageType === "chemical-solutions" ||
      pageType === "business-line"
    ) {
      const pageTitle =
        customProps?.title ??
        (pageType === "chemical-solutions"
          ? "Chemical Solutions"
          : "Business Solutions")
      const pageDesc = customProps?.description ?? ""
      schemaObj = {
        "@context": "https://schema.org",
        "@type": "Service",
        name: pageTitle,
        ...(customProps?.url ? { url: customProps.url } : {}),
        description: pageDesc,
        provider: organizationRef,
        brand: {
          "@type": "Brand",
          name: ORGANIZATION_ALT_NAME,
        },
        offers: {
          "@type": "Offer",
          seller: organizationRef,
        },
      }
    }
  }

  if (breadcrumbs && breadcrumbs.length > 0) {
    const breadcrumbSchema = buildBreadcrumbListSchema(breadcrumbs)

    if (!schemaObj) {
      schemaObj = {
        "@context": "https://schema.org",
        ...breadcrumbSchema,
      }
    } else if (Array.isArray(schemaObj["@graph"])) {
      const hasBreadcrumb = schemaObj["@graph"].some(
        (node: any) => node?.["@type"] === "BreadcrumbList"
      )
      if (!hasBreadcrumb) {
        schemaObj = {
          ...schemaObj,
          "@graph": [...schemaObj["@graph"], breadcrumbSchema],
        }
      }
    } else {
      const { ["@context"]: _ctx, ...rest } = schemaObj
      schemaObj = {
        "@context": "https://schema.org",
        "@graph": [rest, breadcrumbSchema],
      }
    }
  }

  if (!schemaObj) return null

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaObj) }}
    />
  )
}
