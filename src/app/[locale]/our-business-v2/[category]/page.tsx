import { notFound, permanentRedirect } from "next/navigation"
import { Locale } from "@/components/blocks-v2/types"

const VALID_CATEGORIES = new Set([
  "energy-and-chemicals",
  "infrastructure",
  "mobility-solutions",
  "shared-service",
])

export default function OurBusinessV2CategoryRedirectPage({
  params: { locale, category },
}: {
  params: { locale: Locale; category: string }
}) {
  if (!VALID_CATEGORIES.has(category)) {
    notFound()
  }

  permanentRedirect(`/${locale}/our-business/${category}`)
}
