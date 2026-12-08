import { MetaDocumentItem } from "@/lib/fragment"
import { PaginationHandlerResponse } from "@/lib/types"
import { iconSearch } from "@/data/images"
import Image from "next/image"
import { adjustSearchParams } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { useQueryPressReleases } from "@/lib/hooks"
import { keepPreviousData } from "@tanstack/react-query"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ChangeEvent, useEffect, useState } from "react"
import useDebounce from "@/hooks/useDebounce"
import DownloadItem, {
  DownloadItemSkeleton,
} from "@/components/global/DownloadItem"
import { BlankSpaceContent } from "@/components/global/BlankSpaceContent"
import DownloadItemPressRelease from "@/components/global/DownloadItemPressRelease"

export default function PressReleasesContent({
  data,
}: {
  data: PaginationHandlerResponse<MetaDocumentItem[]>
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [search, setSearch] = useState<string | undefined>()
  const [page, setPage] = useState(1)
  const searchParams = useSearchParams()
  const debounceSearch = useDebounce(search, 500)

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

  const handleOnChange = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    setSearch(e.target.value)
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    adjustSearchParams(searchParams, router, "page", newPage.toString(), true)
  }

  useEffect(() => {
    if (typeof debounceSearch === "undefined") return
    adjustSearchParams(searchParams, router, "page", "1")
    adjustSearchParams(searchParams, router, "search", debounceSearch)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounceSearch])

  useEffect(() => {
    if (searchParams.get("search")) {
      setSearch(searchParams.get("search")!)
    }
  }, [searchParams])

  return (
    <>
      <div className="relative w-full">
        <Image
          src={iconSearch}
          className="absolute left-3 top-[50%] translate-y-[-50%]"
          width={16}
          height={16}
          alt=""
        />
        <Input
          type="text"
          aria-label="Search press releases"
          placeholder="Search"
          className="pl-10"
          value={search}
          onChange={handleOnChange}
        />
      </div>
      <div className="mt-4 flex flex-col">
        {data?.data?.map((item) => (
          <DownloadItemPressRelease key={item.id} {...item} />
        ))}
      </div>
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
