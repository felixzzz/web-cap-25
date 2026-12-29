"use client"

import React from "react"
import Image from "next/image"
import Link from "next/link"
import Anim from "@/components/global/Anim"
import { iconNext, imgCardItemGradient } from "@/data/images"
import { useCursorStore } from "@/store"
import { Locale, ProductGridData } from "../types"
import {
  isExternalHref,
  pickText,
  resolveBlockImage,
  resolveLocaleHref,
} from "../utils"

interface ProductGridBlockProps {
  data: ProductGridData
  locale: Locale
}

export const ProductGridBlock: React.FC<ProductGridBlockProps> = ({
  data,
  locale,
}) => {
  const title = pickText(locale, data.title_en, data.title_id)
  const items = Array.isArray(data.items) ? data.items : []
  const { setIsHovered, setText } = useCursorStore((state) => state)

  if (!title && items.length === 0) return null

  return (
    <section className="relative py-12">
      <div className="container">
        {title && (
          <Anim>
            <h2 className="mb-8 text-xl font-bold lg:text-3xl">{title}</h2>
          </Anim>
        )}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Anim>
            {items.map((item, idx) => {
              const itemTitle = pickText(
                locale,
                item.title_en || item.title,
                item.title_id || item.title
              )
              const subtitle = pickText(
                locale,
                item.subtitle_en,
                item.subtitle_id
              )
              const ctaLabel = pickText(
                locale,
                item.cta_label_en,
                item.cta_label_id
              )
              const href = resolveLocaleHref(locale, item.cta_url)
              const isExternal = href ? isExternalHref(href) : false
              const imgSrc = resolveBlockImage(item.image)

              const cardInner = (
                <div className="relative flex h-[421px] w-full flex-col overflow-hidden rounded-3xl px-6 py-8">
                  <div className="absolute left-0 top-0 z-0 h-full w-full">
                    <Image
                      src={imgSrc}
                      alt={itemTitle}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="z-0 rounded-3xl object-cover"
                    />
                    <Image
                      src={imgCardItemGradient}
                      alt=""
                      className="pointer-events-none absolute bottom-0 left-0 h-auto w-full rounded-b-3xl"
                    />
                  </div>

                  <div className="relative z-10 mt-auto rounded-3xl">
                    <h3 className="text-md font-bold text-white max-md:text-[18px] lg:text-xl">
                      {itemTitle}
                    </h3>
                    {subtitle && (
                      <div
                        className="prose mt-2 text-md leading-[150%] tracking-[0.18px] text-white/80 lg:text-[18px] [&_p]:m-0 [&_p]:text-white/80"
                        dangerouslySetInnerHTML={{ __html: subtitle }}
                      />
                    )}
                    {href && ctaLabel && (
                      <div className="mt-[10px] flex gap-2 text-xs font-bold text-white lg:text-sm">
                        <div className="my-auto">{ctaLabel}</div>
                        <Image
                          className="my-auto max-lg:size-5"
                          src={iconNext}
                          alt=""
                        />
                      </div>
                    )}
                  </div>
                </div>
              )

              return (
                <div key={idx}>
                  {href ? (
                    <Link
                      href={href}
                      target={isExternal ? "_blank" : "_self"}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="cursor-none"
                      onMouseOver={() => {
                        setIsHovered(true)
                        setText(
                          ctaLabel ||
                            (locale === "id" ? "Lihat detail" : "View details")
                        )
                      }}
                      onMouseLeave={() => {
                        setIsHovered(false)
                        setText("")
                      }}
                    >
                      {cardInner}
                    </Link>
                  ) : (
                    cardInner
                  )}
                </div>
              )
            })}
          </Anim>
        </div>
      </div>
    </section>
  )
}
