"use client"

import { useCallback, useEffect, useState } from "react"
import { RefreshCw } from "lucide-react"
import { getCaptcha } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormControl, FormItem, FormLabel, FormMessage } from "@/components/ui/form"

type CaptchaFieldProps = {
  value: string
  onChange: (value: string) => void
  onCaptchaIdChange: (captchaId: string) => void
  refreshKey?: number
  disabled?: boolean
}

export function CaptchaField({
  value,
  onChange,
  onCaptchaIdChange,
  refreshKey = 0,
  disabled = false,
}: CaptchaFieldProps) {
  const [image, setImage] = useState<string>("")
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const fetchCaptcha = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const res = await getCaptcha()
      setImage(res.image)
      onCaptchaIdChange(res.captcha_id)
    } catch {
      setImage("")
      onCaptchaIdChange("")
      setLoadError("Failed to load captcha. Please click refresh.")
    } finally {
      setIsLoading(false)
    }
  }, [onCaptchaIdChange])

  useEffect(() => {
    fetchCaptcha()
  }, [fetchCaptcha, refreshKey])

  return (
    <FormItem>
      <FormLabel>
        Security Code<span className="text-sm text-red-700">*</span>
      </FormLabel>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <div className="flex h-[48px] w-[160px] shrink-0 items-center justify-center overflow-hidden rounded-md border border-input bg-slate-50">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt="Security code captcha"
                className="h-full w-full select-none object-contain"
                draggable={false}
              />
            ) : (
              <span className="px-2 text-center text-xs text-muted-foreground">
                {isLoading ? "Loading..." : "Unavailable"}
              </span>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => {
              onChange("")
              fetchCaptcha()
            }}
            disabled={isLoading || disabled}
            aria-label="Refresh security code"
            title="Refresh security code"
            className="h-[48px] w-[48px] shrink-0 rounded-md border-input bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
        <FormControl>
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Enter the code (case-sensitive)"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            disabled={disabled}
            required
            className="h-[48px] max-w-[260px]"
          />
        </FormControl>
      </div>
      {loadError && <p className="text-xs text-destructive">{loadError}</p>}
      <FormMessage />
    </FormItem>
  )
}
