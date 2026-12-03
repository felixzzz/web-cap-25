import React from "react"
import { Locale, VideoSectionData } from "../types"
import { pickText } from "../utils"

interface VideoSectionBlockProps {
  data: VideoSectionData
  locale: Locale
}

function toYoutubeEmbedUrl(rawUrl?: string): string {
  if (!rawUrl) return ""
  const url = rawUrl.trim()
  if (/^[a-zA-Z0-9_-]{11}$/.test(url)) {
    return `https://www.youtube.com/embed/${url}`
  }
  if (url.includes("/embed/")) return url
  const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/)
  if (shortsMatch) return `https://www.youtube.com/embed/${shortsMatch[1]}`
  const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]+)/)
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`
  const watchMatch = url.match(/[?&]v=([a-zA-Z0-9_-]+)/)
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`
  return url
}

export const VideoSectionBlock: React.FC<VideoSectionBlockProps> = ({
  data,
  locale,
}) => {
  const title = pickText(locale, data.title_en, data.title_id)
  const embedUrl = toYoutubeEmbedUrl(data.youtube_url)

  return (
    <section className="py-10 md:py-14">
      <div className="container">
        {title && (
          <h2 className="mb-6 max-w-xl whitespace-pre-line text-2xl font-bold leading-snug text-slate-900 md:text-[30px]">
            {title}
          </h2>
        )}

        <div className="aspect-video w-full overflow-hidden rounded-3xl bg-slate-900 shadow-md">
          <iframe
            src={embedUrl}
            title={title || "Chandra Asri Video"}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  )
}
