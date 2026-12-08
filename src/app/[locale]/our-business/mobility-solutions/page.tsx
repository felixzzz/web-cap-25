import { Metadata } from "next"
import { Locale } from "@/components/blocks-v2/types"
import {
  BusinessV2PageView,
  generateBusinessPageMetadata,
} from "../_lib/businessV2Page"

export const dynamic = "force-dynamic"
export const revalidate = 0

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: Locale }
}): Promise<Metadata> {
  return generateBusinessPageMetadata("mobility-solutions", locale)
}

export default async function MobilitySolutionsPage({
  params: { locale },
}: {
  params: { locale: Locale }
}) {
  return <BusinessV2PageView pageKey="mobility-solutions" locale={locale} />
}
