"use client"

import React from "react"
import Image from "next/image"
import { Swiper, SwiperSlide } from "swiper/react"
import Anim from "@/components/global/Anim"
import { FacilitiesGridData, FacilityGridItem, Locale } from "../types"
import { pickText, resolveBlockImage } from "../utils"

interface FacilitiesGridBlockProps {
  data: FacilitiesGridData
  locale: Locale
}

export const FacilitiesGridBlock: React.FC<FacilitiesGridBlockProps> = ({
  data,
  locale,
}) => {
  const title = pickText(locale, data.title_en, data.title_id)
  const items = Array.isArray(data.items) ? data.items : []

  if (!title && items.length === 0) return null

  const renderCard = (item: FacilityGridItem, idx: number) => {
    const itemTitle = pickText(
      locale,
      item.title_en || item.title,
      item.title_id || item.title
    )
    const description = pickText(
      locale,
      item.description_en,
      item.description_id
    )
    const imgSrc = resolveBlockImage(item.image)

    return (
      <article key={idx} className="group relative">
        <div className="relative aspect-square overflow-hidden rounded-3xl">
          <Image
            src={imgSrc}
            alt={itemTitle}
            fill
            loading="lazy"
            sizes="(max-width: 768px) 85vw, (max-width: 1024px) 48vw, 25vw"
            className="object-cover object-top"
          />
        </div>
        <div className="py-4">
          <h3 className="mb-2 text-base font-bold lg:text-lg">{itemTitle}</h3>
          {description && (
            <div
              className="text-base [&_*]:!text-base [&_p]:mb-1.5 [&_p:last-child]:mb-0"
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}
        </div>
      </article>
    )
  }

  return (
    <section className="relative overflow-hidden py-6 lg:py-20">
      <div className="container">
        {title && (
          <Anim>
            <h2 className="mb-10 text-2xl font-bold lg:text-4xl">{title}</h2>
          </Anim>
        )}

        {/* Desktop Grid */}
        <div className="hidden grid-cols-1 gap-6 lg:grid lg:grid-cols-4">
          <Anim>{items.map((item, idx) => renderCard(item, idx))}</Anim>
        </div>

        {/* Mobile & Tablet Carousel */}
        <div className="lg:hidden">
          <Swiper
            direction="horizontal"
            slidesPerView={1.15}
            spaceBetween={16}
            breakpoints={{
              420: {
                slidesPerView: 1.15,
                spaceBetween: 24,
              },
              768: {
                slidesPerView: 2.1,
                spaceBetween: 24,
              },
            }}
            className="block !overflow-visible"
          >
            {items.map((item, idx) => (
              <SwiperSlide key={`facility-slide-${idx}`}>
                {renderCard(item, idx)}
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  )
}
