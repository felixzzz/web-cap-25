import { permanentRedirect } from "next/navigation"
import { Locale } from "@/components/blocks-v2/types"

export default function OurBusinessV2RedirectPage({
  params: { locale },
}: {
  params: { locale: Locale }
}) {
  permanentRedirect(`/${locale}/our-business`)
}
