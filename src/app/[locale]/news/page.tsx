import { Metadata } from "next"
import { getAlternates, getSeoTitle } from "@/lib/seo"
import Navbar from "@/components/global/Navbar"
import NewsHeader from "./_components/NewsHeader"
import NewsAndPressReleases from "./_components/NewsAndPressReleases"
import { HttpGeneralResponse, PaginationHandlerResponse } from "@/lib/types"
import { MetaDocumentItem, Post, PostCategory } from "@/lib/fragment"
import {
  getDocuments,
  getPage,
  getPostCategories,
  getPostList,
} from "@/lib/api"
import { Suspense } from "react"
import { PageIdSetter } from "@/components/providers/query-provider"
import {
  assetUrl,
  getLocalizedContent,
  getLocalizedDescription,
  stripHtml,
  toIsoStringSafe,
} from "@/lib/utils"
import JsonLdRenderer from "@/components/global/JsonLdRenderer"
import { SITE_URL } from "@/lib/constant"

export const revalidate = 120

const DEFAULT_NEWS_SEO = {
  en: {
    title: "News & Press Releases",
    description:
      "Stay updated with the latest news, press releases, corporate announcements, and insights from Chandra Asri Group, Indonesia's leading chemical and infrastructure solutions company.",
  },
  id: {
    title: "Berita & Siaran Pers",
    description:
      "Ikuti berita terbaru, siaran pers, pengumuman perusahaan, dan wawasan dari Chandra Asri Group, perusahaan solusi kimia dan infrastruktur terkemuka di Indonesia.",
  },
} as const

type NewsPageSearchParams = {
  page?: string
  tab?: string
  search?: string
  "categories[]"?: string
}

function getResolvedNewsSeoText(locale: string, data: any) {
  const defaults =
    locale === "id" ? DEFAULT_NEWS_SEO.id : DEFAULT_NEWS_SEO.en

  const cmsTitle = stripHtml(
    getLocalizedContent(
      locale,
      data?.meta?.seo_meta?.meta_title_en,
      data?.meta?.seo_meta?.meta_title_id
    )
  )
  const cmsDesc = getLocalizedDescription(
    locale,
    data?.meta?.seo_meta?.meta_desc_en,
    data?.meta?.seo_meta?.meta_desc_id
  )

  return {
    cmsTitle,
    titleText: cmsTitle || `${defaults.title} | Chandra Asri`,
    fallbackTitle: defaults.title,
    description: cmsDesc || defaults.description,
  }
}

export async function generateMetadata({
  params: { locale },
  searchParams,
}: {
  params: { locale: string }
  searchParams?: NewsPageSearchParams
}): Promise<Metadata> {
  let data: any = null
  try {
    data = await getPage("news")
  } catch (error) {
    console.error("Failed to fetch news page metadata:", error)
  }

  const { cmsTitle, titleText, fallbackTitle, description } =
    getResolvedNewsSeoText(locale, data)

  const currentTab = searchParams?.tab || "news"
  const rawPage = Number(searchParams?.page)
  const currentPage =
    Number.isFinite(rawPage) && rawPage > 1 ? Math.floor(rawPage) : 1
  const hasFilterOrSearch = Boolean(
    searchParams?.search?.trim() || searchParams?.["categories[]"]
  )

  const tabSuffix =
    currentTab === "press-releases"
      ? locale === "id"
        ? " - Siaran Pers"
        : " - Press Releases"
      : currentTab === "blog"
        ? " - Blog"
        : ""
  const pageSuffix =
    currentPage > 1
      ? locale === "id"
        ? ` - Halaman ${currentPage}`
        : ` - Page ${currentPage}`
      : ""

  const baseTitle = getSeoTitle(locale, data, fallbackTitle)
  let finalTitle: Metadata["title"] = baseTitle
  if (tabSuffix || pageSuffix) {
    if (cmsTitle) {
      finalTitle = { absolute: `${cmsTitle}${tabSuffix}${pageSuffix}` }
    } else {
      finalTitle = `${fallbackTitle}${tabSuffix}${pageSuffix}`
    }
  }

  const ogTitle = `${titleText}${tabSuffix}${pageSuffix}`
  const baseAlternates = getAlternates(locale, "/news")
  const isPaginatedDefaultTab =
    !hasFilterOrSearch && currentTab === "news" && currentPage > 1

  const canonicalUrl = isPaginatedDefaultTab
    ? `${SITE_URL}/${locale}/news?page=${currentPage}`
    : `${SITE_URL}/${locale}/news`

  const alternates: Metadata["alternates"] = isPaginatedDefaultTab
    ? {
        canonical: canonicalUrl,
        languages: {
          id: `${SITE_URL}/id/news?page=${currentPage}`,
          en: `${SITE_URL}/en/news?page=${currentPage}`,
          "x-default": `${SITE_URL}/en/news?page=${currentPage}`,
        },
      }
    : baseAlternates

  const ogImageUrl = `${SITE_URL}/icons/richlink.jpg`

  return {
    title: finalTitle,
    description,
    alternates,
    robots: hasFilterOrSearch
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: "Chandra Asri",
      locale: locale === "id" ? "id_ID" : "en_US",
      url: canonicalUrl,
      title: ogTitle,
      description,
      images: [
        {
          url: ogImageUrl,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "Chandra Asri",
      creator: "@ChandraasriID",
      title: ogTitle,
      description,
      images: [ogImageUrl],
    },
  }
}

export default async function NewsPage({
  searchParams,
  params: { locale },
}: {
  searchParams: NewsPageSearchParams
  params: { locale: string }
}) {
  const categories: PostCategory[] = await getPostCategories(
    `?type=news&limit=10&sort=id&order=ASC`
  )
  const blogCategories: PostCategory[] = await getPostCategories(
    `?type=blog&limit=10&sort=id&order=ASC`
  )

  const currentTab = searchParams.tab || "news"
  const newsCategoryQuery =
    currentTab === "news" && searchParams["categories[]"]
      ? `&categories%5B%5D=${searchParams["categories[]"]}`
      : ""
  const blogCategoryQuery =
    currentTab === "blog" && searchParams["categories[]"]
      ? `&categories%5B%5D=${searchParams["categories[]"]}`
      : ""

  const news: PaginationHandlerResponse<Post[]> = await getPostList(
    `?limit=12&lang=${locale}&sort=published_at&order=DESC&type=news&page=${searchParams.page || 1}${newsCategoryQuery}`
  )
  const dataDocuments: PaginationHandlerResponse<MetaDocumentItem[]> =
    await getDocuments(
      `?per_page=10&document_page=news&order=DESC&sort=published_at&page=${searchParams.page || 1}&search=${searchParams.search || ""}`
    )
  const blogs: PaginationHandlerResponse<Post[]> = await getPostList(
    `?limit=12&lang=${locale}&sort=published_at&order=DESC&type=blog&page=${searchParams.page || 1}${blogCategoryQuery}`
  )

  let data: HttpGeneralResponse<unknown> | null = null
  try {
    data = await getPage("news")
  } catch (error) {
    console.error("Failed to fetch news page data:", error)
  }

  const { titleText, description } = getResolvedNewsSeoText(locale, data)

  const featuredPost = [news?.data?.[0], blogs?.data?.[0]].filter(
    (item): item is Post => Boolean(item)
  )

  const activePosts = currentTab === "blog" ? blogs?.data : news?.data
  const jsonLdItems = (activePosts || []).map((item) => {
    const enSlug = item?.slug_en || item?.slug
    const resolvedSlug = getLocalizedContent(locale, enSlug, item?.slug)
    const sectionPath = item?.type === "blog" ? "blog" : "news"
    const resolvedImage = item?.image ? assetUrl(item.image) || undefined : undefined
    return {
      title: stripHtml(
        getLocalizedContent(locale, item?.title_en, item?.title)
      ),
      url: `${SITE_URL}/${locale}/${sectionPath}/${resolvedSlug}`,
      image: resolvedImage,
      datePublished:
        toIsoStringSafe(item?.published_at) || item?.published_at || undefined,
      description: getLocalizedDescription(
        locale,
        item?.meta?.seo_meta?.meta_desc_en,
        item?.meta?.seo_meta?.meta_desc_id
      ),
    }
  })

  return (
    <>
      <JsonLdRenderer
        meta={data?.meta}
        locale={locale as "en" | "id"}
        pageType="news"
        customProps={{
          title: titleText,
          description,
          url: `${SITE_URL}/${locale}/news`,
          items: jsonLdItems,
        }}
      />
      <div style={{ marginTop: "calc(64px + var(--sticky-banner-height, 0px))" }}>
        <Navbar isBackgroundWhite />
        {data?.id && <PageIdSetter id={data.id.toString()} />}
        <main>
          {featuredPost.length > 0 && (
            <NewsHeader tab={currentTab} featuredPost={featuredPost} />
          )}
          <Suspense>
            <NewsAndPressReleases
              initialTab={currentTab}
              data={news}
              categories={categories}
              blogCategories={blogCategories}
              dataDocuments={dataDocuments}
              blogs={blogs}
            />
          </Suspense>
        </main>
      </div>
    </>
  )
}
