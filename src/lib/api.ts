import { API_URL } from "./constant"
import { MetaDocumentItem, Post, PostManagement } from "./fragment"
import {
  BodyContactUs,
  CaptchaResponse,
  DynamicProps,
  HttpHandlerResponse,
  PaginationHandlerResponse,
} from "./types"
import axios, { InternalAxiosRequestConfig, AxiosResponse } from "axios"

export const API = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
})

const reqInterceptor = (req: InternalAxiosRequestConfig<any>) => {
  return req
}

const resOnFulfilled = (response: AxiosResponse<{}>): AxiosResponse<{}> => {
  return response
}

API.interceptors.request.use(reqInterceptor)
API.interceptors.response.use(resOnFulfilled)

export async function getPostListReactQuery(
  params: any
): Promise<PaginationHandlerResponse<Post[]>> {
  return API.get(`/posts`, {
    params,
  }).then((res) => res.data.data)
}

export async function getDocumentListReactQuery(
  params: any
): Promise<PaginationHandlerResponse<MetaDocumentItem[]>> {
  return API.get(`/documents`, {
    params,
  }).then((res) => res.data.data)
}

export async function getPostManagementReactQuery(
  params: any
): Promise<PaginationHandlerResponse<PostManagement[]>> {
  return API.get(`/posts`, {
    params,
  }).then((res) => res.data.data)
}

export async function getNavbarOurBusinessReactQuery(): Promise<
  HttpHandlerResponse<DynamicProps[]>
> {
  return API.get(`pages/dynamic`).then((res) => res.data)
}

async function fetchAPI(
  path: string,
  method: string,
  body?: BodyInit,
  options?: RequestInit
) {
  const headers =
    method === "POST" ? undefined : { "Content-Type": "application/json" }

  try {
    const res = await fetch(`${API_URL}/api/${path}`, {
      method,
      body,
      headers,
      ...options,
    })
    if (res.ok) {
      const json = await res.json()
      if (json.errors) {
        throw new Error("Failed to fetch API")
      }
      return json.data || json.meta || json
    }

    // throw res
  } catch (errors) {
    console.error("API Fetch Error:", path, errors);
    throw new Error("Failed to fetch API")
  }
}

export async function getPage(page: string, options?: RequestInit) {
  const data = await fetchAPI(`pages/${page}`, "GET", undefined, options)
  return data
}

export async function getProductFlowLayout() {
  try {
    const res = await API.get("/product-flow/layout")
    return res.data?.data?.coordinates || null
  } catch {
    return null
  }
}

export async function saveProductFlowLayout(coordinates: Record<string, { x: number; y: number }>) {
  return API.post("/product-flow/layout", { coordinates }).then((res) => res.data)
}

export async function getProducts() {
  const data = await fetchAPI(`products`, "GET")
  return data
}

export async function getMultiplePage(query: string) {
  const data = await fetchAPI(`pages${query}`, "GET")
  return data
}

export async function getPostList(query: string) {
  const data = await fetchAPI(`posts${query}`, "GET")
  return data
}

export async function getDetailPost(slug: string) {
  const [path, query] = slug.split("?")
  const safePath = path
    .split("/")
    .map((segment) => encodeURIComponent(decodeURIComponent(segment)))
    .join("/")
  const fullPath = query ? `${safePath}?${query}` : safePath
  const data = await fetchAPI(`posts/${fullPath}`, "GET")
  return data
}

export async function getDocuments(query: string) {
  const data = await fetchAPI(`documents${query}`, "GET")
  return data
}

export async function getDocumentsPublishedYears() {
  const data = await fetchAPI(`documents/published-years`, "GET")
  return data
}

export async function getDocumentsCategories(query: string) {
  const data = await fetchAPI(`documents/categories${query}`, "GET")
  return data
}

export async function getPostCategories(query: string) {
  const data = await fetchAPI(`posts/categories${query}`, "GET")
  return data
}

export async function getCaptcha(): Promise<CaptchaResponse> {
  const { data } = await API.get<CaptchaResponse>(`captcha`, {
    headers: { "Cache-Control": "no-cache" },
  })
  return data
}

export async function postContactUs(body: BodyContactUs) {
  const data = await API.post(`contact-us`, JSON.stringify(body))
  return data
}

export async function getActiveBanners(slug: string) {
  try {
    const [path, query] = slug.split("?")
    const safePath = path
      .split("/")
      .map((segment) => encodeURIComponent(decodeURIComponent(segment)))
      .join("/")
    const fullPath = query ? `${safePath}?${query}` : safePath
    const data = await fetchAPI(`banner/${fullPath}`, "GET", undefined, {
      next: { tags: ["active-banners"], revalidate: 60 },
    })
    return data ?? null
  } catch (e) {
    return null
  }
}

export async function getHomeBanners(locale: string): Promise<{
  navbar: any[]
  "journey-growth": any[]
  "financial-reports": any[]
  footer: any[]
} | null> {
  try {
    const data = await fetchAPI(
      `home-banners?lang=${locale}`,
      "GET",
      undefined,
      {
        next: { tags: ["home-banners"], revalidate: 60 },
      }
    )
    return data ?? null
  } catch (e) {
    return null
  }
}

export async function getHomeBannersReactQuery(locale: string): Promise<{
  "journey-growth": any[]
  "financial-reports": any[]
} | null> {
  return API.get(`home-banners?lang=${locale}`)
    .then((res) => res.data ?? null)
    .catch(() => null)
}

export async function getBannerPage(
  id: string,
  locale: string
): Promise<{
  navbar: any[]
  footer: any[]
} | null> {
  return API.get(`banner-page?id=${id}&lang=${locale}`)
    .then((res) => res.data ?? null)
    .catch(() => null)
}

export async function getLlmsContent(): Promise<{
  llms_txt: string
  llms_full_txt: string
} | null> {
  try {
    const data = await fetchAPI("llms", "GET", undefined, {
      next: { tags: ["llms"], revalidate: 60 },
    })
    return data ?? null
  } catch (e) {
    return null
  }
}

export async function getRobotsContent(): Promise<{
  robots_txt: string
} | null> {
  try {
    const data = await fetchAPI("robots", "GET", undefined, {
      next: { tags: ["robots"], revalidate: 60 },
    })
    return data ?? null
  } catch (e) {
    return null
  }
}
