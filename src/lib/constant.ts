const rawSiteUrl = (process.env.SITE_URL || "").trim().replace(/\/+$/, "")

export const SITE_URL = rawSiteUrl || "https://chandra-asri.com"

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? process.env.API_URL ?? "http://localhost:8000"

export const IMAGE_URL =
  process.env.NEXT_PUBLIC_IMAGE_URL ?? process.env.IMAGE_URL ?? "http://localhost:8000/storage"
