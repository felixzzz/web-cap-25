"use client"

import { ReactNode, useEffect, useRef } from "react"
import ReCAPTCHA from "react-google-recaptcha"
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3"
import { FormItem, FormLabel, FormMessage } from "@/components/ui/form"

export const RECAPTCHA_VERSION: "v2" | "v3" =
  (process.env.NEXT_PUBLIC_RECAPTCHA_VERSION || "v3").toLowerCase() === "v2"
    ? "v2"
    : "v3"

const RECAPTCHA_V2_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY || ""
const RECAPTCHA_V3_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY || ""

export function RecaptchaProvider({ children }: { children: ReactNode }) {
  if (RECAPTCHA_VERSION !== "v3" || !RECAPTCHA_V3_SITE_KEY) {
    return <>{children}</>
  }

  return (
    <GoogleReCaptchaProvider
      reCaptchaKey={RECAPTCHA_V3_SITE_KEY}
      scriptProps={{
        async: true,
        defer: true,
        appendTo: "body",
      }}
    >
      {children}
    </GoogleReCaptchaProvider>
  )
}

type RecaptchaV2FieldProps = {
  onChange: (token: string) => void
  resetKey?: number
}

export function RecaptchaV2Field({
  onChange,
  resetKey = 0,
}: RecaptchaV2FieldProps) {
  const recaptchaRef = useRef<ReCAPTCHA | null>(null)
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (RECAPTCHA_VERSION !== "v2") return
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    recaptchaRef.current?.reset()
  }, [resetKey])

  if (RECAPTCHA_VERSION !== "v2") {
    return null
  }

  return (
    <FormItem>
      <FormLabel>
        Security Verification<span className="text-sm text-red-700">*</span>
      </FormLabel>
      <div className="pt-1">
        {RECAPTCHA_V2_SITE_KEY ? (
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={RECAPTCHA_V2_SITE_KEY}
            onChange={(token) => onChange(token || "")}
            onExpired={() => onChange("")}
            onErrored={() => onChange("")}
          />
        ) : (
          <p className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-xs text-destructive">
            reCAPTCHA v2 is not configured. Please set
            NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY.
          </p>
        )}
      </div>
      <FormMessage />
    </FormItem>
  )
}
