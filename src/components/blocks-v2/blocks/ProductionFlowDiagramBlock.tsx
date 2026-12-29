import React from "react"
import { ChemicalProductionFlowInteractive } from "@/app/[locale]/our-business/_components/ChemicalProductionFlowInteractive"
import { Locale, ProductionFlowDiagramData } from "../types"
import { pickText } from "../utils"

interface ProductionFlowDiagramBlockProps {
  data: ProductionFlowDiagramData
  locale: Locale
}

export const ProductionFlowDiagramBlock: React.FC<
  ProductionFlowDiagramBlockProps
> = ({ data, locale }) => {
  const title = pickText(locale, data.title_en, data.title_id)

  return (
    <section className="py-8 md:py-12">
      <div className="container">
        {title && (
          <h2 className="mb-6 text-2xl font-bold leading-snug text-slate-900 md:text-[30px]">
            {title}
          </h2>
        )}
        <ChemicalProductionFlowInteractive locale={locale} />
      </div>
    </section>
  )
}
