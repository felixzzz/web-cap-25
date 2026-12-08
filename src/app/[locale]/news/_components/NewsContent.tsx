import Anim from "@/components/global/Anim"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Post, PostCategory } from "@/lib/fragment"
import { PaginationHandlerResponse } from "@/lib/types"
import {
  adjustSearchParams,
  assetUrl,
  cn,
  formatArticleDate,
  getLocalizedContent,
  stripHtml,
  toIsoStringSafe,
} from "@/lib/utils"
import { useLocale, useTranslations } from "next-intl"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

export default function NewsContent({
  data,
  categories,
}: {
  data: PaginationHandlerResponse<Post[]>
  categories: PostCategory[]
}) {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const category = searchParams.get("categories[]")
  const locale = useLocale()
  const t = useTranslations("global")

  const buildPageHref = (targetPage: number) => {
    const newParams = new URLSearchParams(searchParams.toString())
    if (targetPage <= 1) {
      newParams.delete("page")
    } else {
      newParams.set("page", targetPage.toString())
    }
    const qs = newParams.toString()
    return qs ? `${pathname}?${qs}` : pathname
  }

  const handlePageChange = (newPage: number) => {
    adjustSearchParams(searchParams, router, "page", newPage.toString(), true)
  }

  const handleClickFilter = (category: string) => {
    const newParams = new URLSearchParams(searchParams.toString())
    newParams.set("page", "1")
    if (category === "all") {
      newParams.delete("categories[]")
    } else {
      newParams.set("categories[]", category)
    }

    router.push(`?${newParams.toString()}`, {
      scroll: false,
    })
  }

  const handleDeleteFilter = () => {
    adjustSearchParams(searchParams, router, "categories[]", "")
  }
  return (
    <>
      {categories?.length > 0 && (
        <div className="no-scrollbar mt-8 flex flex-nowrap items-center gap-3 overflow-x-scroll">
          <Button
            type="button"
            variant={`outline-blue`}
            className={cn(!category && `bg-light-blue text-white`)}
            onClick={handleDeleteFilter}
          >
            {t("all")}
          </Button>
          {categories?.map((item, i) => (
            <Button
              key={item.id ?? i}
              type="button"
              variant={`outline-blue`}
              className={cn(
                category === `${item.id}` && `bg-light-blue text-white`
              )}
              onClick={() => {
                handleClickFilter(`${item.id}`)
              }}
            >
              {getLocalizedContent(locale, item.name_en, item.name)}
            </Button>
          ))}
        </div>
      )}
      <Anim>
        <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {data?.data?.map((item, i) => {
            const en_slug = item?.slug_en || item?.slug
            const articleHref = `/${locale}/${item.type === "news" ? "news" : "blog"}/${getLocalizedContent(locale, en_slug, item.slug)}`
            const articleTitle = getLocalizedContent(
              locale,
              item.title_en,
              item.title
            )
            const imageSrc =
              assetUrl(item.image) || "/img/common/img_default-news.jpg"
            const imageAlt =
              getLocalizedContent(locale, item.alt_image_en, item.alt_image) ||
              stripHtml(articleTitle) ||
              ""

            return (
              <article key={item.id ?? i} className="group relative">
                <Link href={articleHref} className="block cursor-pointer">
                  <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
                    <Image
                      src={imageSrc}
                      alt={imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-top"
                      onError={(event: any) => {
                        event.target.id = "/img/common/img_default-news.jpg"
                        event.target.srcset = "/img/common/img_default-news.jpg"
                      }}
                    />
                  </div>
                  <div className="py-4">
                    {item.published_at && (
                      <time
                        dateTime={
                          toIsoStringSafe(item.published_at) ||
                          item.published_at
                        }
                        className="mb-1 block text-xs font-bold uppercase text-neutral-500"
                      >
                        {formatArticleDate(item.published_at, locale)}
                      </time>
                    )}
                    {articleTitle && (
                      <h2 className="mb-2 text-base font-bold lg:text-lg">
                        {articleTitle}
                      </h2>
                    )}
                    <span
                      className={cn(
                        buttonVariants({ variant: "link" }),
                        "min-w-0 px-0 group-hover:underline"
                      )}
                    >
                      {t("read_more")}
                    </span>
                  </div>
                </Link>
              </article>
            )
          })}
        </div>
      </Anim>
      {data?.last_page > 1 && (
        <Pagination className="mt-12">
          <PaginationContent>
            {data.links.map((item, index) => {
              const isPrevious =
                item.label.toLowerCase().includes("previous") ||
                item.label.includes("&laquo;")
              const isNext =
                item.label.toLowerCase().includes("next") ||
                item.label.includes("&raquo;")
              const isEllipsis = item.label.includes("...")
              const pageNum = parseInt(item.label, 10)
              const isNumber =
                !isPrevious && !isNext && !isEllipsis && !isNaN(pageNum)

              return (
                <PaginationItem key={`${item.label}-${index}`}>
                  {isPrevious && (
                    <PaginationPrevious
                      isDisabled={data.current_page === 1}
                      href={
                        data.current_page > 1
                          ? buildPageHref(data.current_page - 1)
                          : undefined
                      }
                      onClick={(e) => {
                        e.preventDefault()
                        if (data.current_page > 1) {
                          handlePageChange(data.current_page - 1)
                        }
                      }}
                    />
                  )}
                  {isEllipsis && <PaginationEllipsis />}
                  {isNumber && (
                    <PaginationLink
                      isActive={item.active}
                      href={buildPageHref(pageNum)}
                      onClick={(e) => {
                        e.preventDefault()
                        handlePageChange(pageNum)
                      }}
                    >
                      {item.label}
                    </PaginationLink>
                  )}
                  {isNext && (
                    <PaginationNext
                      isDisabled={data.current_page === data.last_page}
                      href={
                        data.current_page < data.last_page
                          ? buildPageHref(data.current_page + 1)
                          : undefined
                      }
                      onClick={(e) => {
                        e.preventDefault()
                        if (data.current_page < data.last_page) {
                          handlePageChange(data.current_page + 1)
                        }
                      }}
                    />
                  )}
                </PaginationItem>
              )
            })}
          </PaginationContent>
        </Pagination>
      )}
    </>
  )
}
