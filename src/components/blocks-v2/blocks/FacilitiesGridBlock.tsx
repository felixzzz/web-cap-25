import React from "react"
import Image from "next/image"
import Anim from "@/components/global/Anim"
import { FacilitiesGridData, Locale } from "../types"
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

  return (
    <section className="relative py-6 lg:py-20">
      <div className="container">
        {title && (
          <Anim>
            <h2 className="mb-10 text-2xl font-bold lg:text-4xl">{title}</h2>
          </Anim>
        )}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Anim>
            {items.map((item, idx) => {
              const description = pickText(
                locale,
                item.description_en,
                item.description_id
              )
              const imgSrc = resolveBlockImage(item.image)

              return (
                <article key={idx} className="group relative">
                  <div className="relative aspect-square overflow-hidden rounded-md">
                    <Image
                      src={imgSrc}
                      alt={item.title}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="py-4">
                    <h3 className="mb-2 text-base font-bold lg:text-lg">
                      {item.title}
                    </h3>
                    {description && (
                      <div
                        className="text-base leading-relaxed [&_p]:mb-1.5 [&_p:last-child]:mb-0"
                        dangerouslySetInnerHTML={{ __html: description }}
                      />
                    )}
                  </div>
                </article>
              )
            })}
          </Anim>
        </div>
      </div>
    </section>
  )
}
