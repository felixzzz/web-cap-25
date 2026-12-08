import { SITE_URL } from "@/lib/constant"
import { absoluteUrl, assetUrl } from "@/lib/utils"
import { Locale } from "./types"

export function pickText(
  locale: Locale,
  en?: string | null,
  id?: string | null
): string {
  if (locale === "id") {
    return id || en || ""
  }
  return en || id || ""
}

export function pickList(
  locale: Locale,
  en?: string[] | null,
  id?: string[] | null
): string[] {
  if (locale === "id") {
    return id && id.length > 0 ? id : en || []
  }
  return en && en.length > 0 ? en : id || []
}

const FALLBACK_BLOCK_IMAGE = "/img/bg/default-bg.webp"

export function resolveBlockImage(path?: string | null): string {
  if (!path) return FALLBACK_BLOCK_IMAGE
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("/img/") ||
    path.startsWith("/images/")
  ) {
    return path
  }
  return assetUrl(path) || FALLBACK_BLOCK_IMAGE
}

export function resolveLocaleHref(
  locale: Locale,
  href?: string | null
): string {
  const trimmed = (href || "").trim()
  if (!trimmed || trimmed === "#") return ""
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed
  }
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`
  if (normalized.startsWith(`/${locale}/`) || normalized === `/${locale}`) {
    return absoluteUrl(normalized)
  }
  return absoluteUrl(`/${locale}${normalized}`)
}

export function isExternalHref(href: string): boolean {
  return (
    (href.startsWith("http://") || href.startsWith("https://")) &&
    !href.startsWith(SITE_URL)
  )
}

const GENERIC_CTA_REGEX = /^(view details?|lihat detail)$/i

export function formatDescriptiveCtaLabel(
  locale: Locale,
  rawCtaLabel: string,
  contextLabel: string
): string {
  const cleaned = rawCtaLabel.trim()
  if (cleaned && !GENERIC_CTA_REGEX.test(cleaned)) {
    return cleaned
  }
  if (!contextLabel) {
    return locale === "id" ? "Lihat detail" : "View detail"
  }
  return locale === "id"
    ? `Lihat detail ${contextLabel}`
    : `View ${contextLabel} detail`
}
