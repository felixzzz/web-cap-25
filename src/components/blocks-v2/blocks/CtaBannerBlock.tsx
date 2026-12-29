import React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { CtaBannerData, Locale } from "../types"
import {
  isExternalHref,
  pickText,
  resolveBlockImage,
  resolveLocaleHref,
} from "../utils"

interface CtaBannerBlockProps {
  data: CtaBannerData
  locale: Locale
}

const BRAND_LOGO_MAP: Record<string, { src: string; alt: string }> = {
  "chandra-asri": {
    src: "/images/our-business-v2/logos/logo-chandra-asri-white.png",
    alt: "Chandra Asri",
  },
  aster: {
    src: "/images/our-business-v2/logos/logo-aster-white.png",
    alt: "Aster",
  },
  cdi: {
    src: "/images/our-business-v2/logos/logo-cdi-white.png",
    alt: "Chandra Daya Investasi",
  },
  cass: {
    src: "/images/our-business-v2/logos/logo-cass-white.png",
    alt: "Chandra Asri Sentral Solusi",
  },
}

export const CtaBannerBlock: React.FC<CtaBannerBlockProps> = ({
  data,
  locale,
}) => {
  const title = pickText(locale, data.title_en, data.title_id)
  const description = pickText(
    locale,
    data.description_en,
    data.description_id
  )
  const ctaLabel = pickText(locale, data.cta_label_en, data.cta_label_id)
  const href = resolveLocaleHref(locale, data.cta_url)
  const isExternal = href ? isExternalHref(href) : false
  const bgImage = resolveBlockImage(data.background_image)
  const brandKey = data.brand || "chandra-asri"
  const brandLogo = BRAND_LOGO_MAP[brandKey]

  return (
    <section className="py-10 md:py-16">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl bg-[#0D213F] px-6 py-14 text-center text-white shadow-lg sm:px-12 md:py-20">
          <Image
            src={bgImage}
            alt={title}
            fill
            loading="lazy"
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A1D3D]/85 via-[#0F274D]/80 to-[#0A1D3D]/90" />

          <div className="relative z-10 mx-auto max-w-3xl">
            <div className="mb-4 flex justify-center">
              {brandLogo ? (
                <Image
                  src={brandLogo.src}
                  alt={brandLogo.alt}
                  width={180}
                  height={56}
                  loading="lazy"
                  className="h-12 w-auto object-contain md:h-14"
                />
              ) : (
                <span className="text-lg font-semibold tracking-tight text-white">
                  {brandKey}
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold leading-snug text-white md:text-4xl">
              {title}
            </h2>
            <div
              className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-200 md:text-base [&_p]:mb-2 [&_p:last-child]:mb-0"
              dangerouslySetInnerHTML={{ __html: description }}
            />

            {href && ctaLabel && (
              <div className="mt-8">
                <Link
                  href={href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-2 rounded-full bg-[#007EC6] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#0068A5]"
                >
                  <span>{ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
