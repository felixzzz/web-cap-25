"use client"

import { useEffect, useRef } from "react"
import ReCAPTCHA from "react-google-recaptcha"
import { FormItem, FormLabel, FormMessage } from "@/components/ui/form"

type CaptchaFieldProps = {
  onChange: (token: string) => void
  resetKey?: number
}

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ""

export function CaptchaField({ onChange, resetKey = 0 }: CaptchaFieldProps) {
  const recaptchaRef = useRef<ReCAPTCHA | null>(null)
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    recaptchaRef.current?.reset()
  }, [resetKey])

  return (
    <FormItem>
      <FormLabel>
        Security Verification<span className="text-sm text-red-700">*</span>
      </FormLabel>
      <div className="pt-1">
        {RECAPTCHA_SITE_KEY ? (
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={RECAPTCHA_SITE_KEY}
            onChange={(token) => onChange(token || "")}
            onExpired={() => onChange("")}
            onErrored={() => onChange("")}
          />
        ) : (
          <p className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-xs text-destructive">
            reCAPTCHA is not configured. Please set NEXT_PUBLIC_RECAPTCHA_SITE_KEY.
          </p>
        )}
      </div>
      <FormMessage />
    </FormItem>
  )
}
