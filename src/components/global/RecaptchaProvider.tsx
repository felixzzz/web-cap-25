"use client"

import { ReactNode } from "react"
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3"

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ""

export function RecaptchaProvider({ children }: { children: ReactNode }) {
  if (!RECAPTCHA_SITE_KEY) {
    return <>{children}</>
  }

  return (
    <GoogleReCaptchaProvider
      reCaptchaKey={RECAPTCHA_SITE_KEY}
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
