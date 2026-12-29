import { Metadata } from "next"
import Navbar from "@/components/global/Navbar"
import JsonLdRenderer from "@/components/global/JsonLdRenderer"
import { PageIdSetter } from "@/components/providers/query-provider"
import { BlockRenderer } from "@/components/blocks-v2/BlockRenderer"
import {
  getComponentPageData,
  OurBusinessV2Slug,
} from "@/components/blocks-v2/fallbackData"
import { Locale } from "@/components/blocks-v2/types"
import { resolveBlockImage } from "@/components/blocks-v2/utils"
import { SITE_URL } from "@/lib/constant"
import { BreadcrumbItem } from "@/lib/schema"
import { getAlternates, normalizeBrandTitle } from "@/lib/seo"
import {
  getLocalizedContent,
  getLocalizedDescription,
  stripHtml,
} from "@/lib/utils"

export type BusinessCategoryKey =
  | "energy-and-chemicals"
  | "infrastructure"
  | "mobility-solutions"
  | "shared-service"

export type BusinessPageKey = "overview" | BusinessCategoryKey

interface BusinessPageConfig {
  cmsSlug: OurBusinessV2Slug
  path: string
  defaultHeroImage: string
  pageType: "business-solution-overview" | "business-line"
  labelEn: string
  labelId: string
}

const BUSINESS_PAGE_CONFIG: Record<BusinessPageKey, BusinessPageConfig> = {
  overview: {
    cmsSlug: "our-business-v2",
    path: "/our-business",
    defaultHeroImage: "/images/our-business-v2/overview-hero.jpg",
    pageType: "business-solution-overview",
    labelEn: "Our Business",
    labelId: "Bisnis Kami",
  },
  "energy-and-chemicals": {
    cmsSlug: "our-business-v2-energy-and-chemicals",
    path: "/our-business/energy-and-chemicals",
    defaultHeroImage: "/images/our-business-v2/ec-hero.jpg",
    pageType: "business-line",
    labelEn: "Energy and Chemicals",
    labelId: "Energi dan Kimia",
  },
  infrastructure: {
    cmsSlug: "our-business-v2-infrastructure",
    path: "/our-business/infrastructure",
    defaultHeroImage: "/images/our-business-v2/infra-hero.jpg",
    pageType: "business-line",
    labelEn: "Integrated Infrastructure",
    labelId: "Infrastruktur Terintegrasi",
  },
  "mobility-solutions": {
    cmsSlug: "our-business-v2-mobility-solutions",
    path: "/our-business/mobility-solutions",
    defaultHeroImage: "/images/our-business-v2/mobility-hero.jpg",
    pageType: "business-line",
    labelEn: "Mobility Solutions",
    labelId: "Solusi Mobilitas",
  },
  "shared-service": {
    cmsSlug: "our-business-v2-shared-service",
    path: "/our-business/shared-service",
    defaultHeroImage: "/images/our-business-v2/ss-hero.jpg",
    pageType: "business-line",
    labelEn: "Shared Service",
    labelId: "Layanan Bersama",
  },
}

function toAbsoluteImageUrl(imagePath: string): string {
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath
  }
  const normalized = imagePath.startsWith("/") ? imagePath : `/${imagePath}`
  return `${SITE_URL}${normalized}`
}

function resolvePageMetadataValues(
  key: BusinessPageKey,
  locale: Locale,
  cmsPage: Awaited<ReturnType<typeof getComponentPageData>>["cmsPage"],
  fallback: Awaited<ReturnType<typeof getComponentPageData>>["fallback"],
  blocks: Awaited<ReturnType<typeof getComponentPageData>>["blocks"]
) {
  const config = BUSINESS_PAGE_CONFIG[key]
  const rawTitle =
    getLocalizedContent(
      locale,
      cmsPage?.meta?.seo_meta?.meta_title_en,
      cmsPage?.meta?.seo_meta?.meta_title_id
    ) || (locale === "id" ? fallback.title_id : fallback.title_en)

  const plainTitle = stripHtml(rawTitle).trim()
  const description =
    getLocalizedDescription(
      locale,
      cmsPage?.meta?.seo_meta?.meta_desc_en,
      cmsPage?.meta?.seo_meta?.meta_desc_id
    ) || (locale === "id" ? fallback.description_id : fallback.description_en)

  const heroBlock = blocks.find((block) => block.type === "hero_banner")
  const heroImageRaw =
    heroBlock?.type === "hero_banner" && heroBlock.data.background_image
      ? resolveBlockImage(heroBlock.data.background_image)
      : config.defaultHeroImage

  const pageUrl = `${SITE_URL}/${locale}${config.path}`
  const imageUrl = toAbsoluteImageUrl(heroImageRaw)

  return {
    config,
    rawTitle,
    plainTitle,
    description,
    pageUrl,
    imageUrl,
  }
}

export async function generateBusinessPageMetadata(
  key: BusinessPageKey,
  locale: Locale
): Promise<Metadata> {
  const config = BUSINESS_PAGE_CONFIG[key]
  const { cmsPage, fallback, blocks } = await getComponentPageData(
    config.cmsSlug
  )
  const { rawTitle, plainTitle, description, pageUrl, imageUrl } =
    resolvePageMetadataValues(key, locale, cmsPage, fallback, blocks)

  return {
    title: normalizeBrandTitle(rawTitle),
    description,
    alternates: getAlternates(locale, config.path),
    openGraph: {
      type: "website",
      url: pageUrl,
      title: plainTitle,
      description,
      siteName: "Chandra Asri",
      images: [
        {
          url: imageUrl,
          alt: plainTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@ChandraasriID",
      creator: "@ChandraasriID",
      title: plainTitle,
      description,
      images: [imageUrl],
    },
  }
}

export async function BusinessV2PageView({
  pageKey,
  locale,
}: {
  pageKey: BusinessPageKey
  locale: Locale
}) {
  const config = BUSINESS_PAGE_CONFIG[pageKey]
  const { cmsPage, fallback, blocks } = await getComponentPageData(
    config.cmsSlug
  )
  const { plainTitle, description, pageUrl } = resolvePageMetadataValues(
    pageKey,
    locale,
    cmsPage,
    fallback,
    blocks
  )

  const homeLabel = locale === "id" ? "Beranda" : "Home"
  const overviewConfig = BUSINESS_PAGE_CONFIG.overview
  const overviewLabel =
    locale === "id" ? overviewConfig.labelId : overviewConfig.labelEn

  const breadcrumbs: BreadcrumbItem[] = [
    { name: homeLabel, url: `${SITE_URL}/${locale}` },
    { name: overviewLabel, url: `${SITE_URL}/${locale}${overviewConfig.path}` },
  ]

  if (pageKey !== "overview") {
    breadcrumbs.push({
      name: locale === "id" ? config.labelId : config.labelEn,
      url: pageUrl,
    })
  }

  return (
    <>
      {cmsPage?.id && <PageIdSetter id={cmsPage.id.toString()} />}
      <JsonLdRenderer
        meta={cmsPage?.meta}
        locale={locale}
        pageType={config.pageType}
        customProps={{
          title: plainTitle,
          description,
          url: pageUrl,
        }}
        breadcrumbs={breadcrumbs}
      />
      <Navbar />
      <main>
        <BlockRenderer blocks={blocks} locale={locale} />
      </main>
    </>
  )
}
