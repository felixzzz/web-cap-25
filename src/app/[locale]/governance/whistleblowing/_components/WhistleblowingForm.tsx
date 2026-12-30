"use client"

import Image from "next/image"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import Anim from "@/components/global/Anim"
import { useGoogleReCaptcha } from "react-google-recaptcha-v3"
import {
  RECAPTCHA_VERSION,
  RecaptchaProvider,
  RecaptchaV2Field,
} from "@/components/global/RecaptchaProvider"
import { CustomBreadcrumb } from "@/components/global/CustomBreadcrumb"
import { MetaCover, MetaTopics } from "@/lib/fragment"
import { useLocale } from "next-intl"
import { assetUrl, getLocalizedContent, isContentActive } from "@/lib/utils"
import { countryList } from "@/data/data"
import { postContactUs } from "@/lib/api"
import { toast } from "@/components/ui/use-toast"
import axios from "axios"

const contactFormSchema = z.object({
  type: z.string(),
  firstname: z.string().min(2, {
    message: "First name must be at least 2 characters.",
  }),
  lastname: z.string().min(2, {
    message: "Last name must be at least 2 characters.",
  }),
  email: z.string().email().max(254, {
    message: "Email must not be longer than 254 characters.",
  }),
  country: z.string().min(1, {
    message: "Please select a country.",
  }),
  topic_id: z.string().min(1, {
    message: "Please select a topic.",
  }),
  message: z.string().min(1, {
    message: "Please enter your message.",
  }),
  recaptcha_token: z.string().optional(),
  website: z.string().optional(),
})

type ContactFormValues = z.infer<typeof contactFormSchema>
const defaultValues = {
  type: "Whistleblowing",
  firstname: "",
  lastname: "",
  email: "",
  country: undefined,
  topic_id: undefined,
  message: "",
  recaptcha_token: "",
  website: "",
}

function WhistleblowingFormInner({
  description_en,
  description_id,
  image_desktop_en,
  image_desktop_id,
  image_mobile_en,
  image_mobile_id,
  small_title_en,
  small_title_id,
  status_en,
  status_id,
  title_en,
  title_id,
  topics,
}: MetaCover & { topics: MetaTopics[] }) {
  const locale = useLocale()
  const [isLoading, setIsLoading] = useState(false)
  const [recaptchaResetKey, setRecaptchaResetKey] = useState(0)
  const { executeRecaptcha } = useGoogleReCaptcha()
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues,
  })

  async function onSubmit(data: ContactFormValues) {
    let recaptcha_token = data.recaptcha_token || ""

    if (RECAPTCHA_VERSION === "v2") {
      if (!recaptcha_token) {
        form.setError("recaptcha_token", {
          message: "Please verify that you are not a robot.",
        })
        return
      }
    } else {
      if (!executeRecaptcha) {
        toast({
          title: "Security verification is still loading. Please try again.",
          duration: 3000,
          variant: "destructive",
        })
        return
      }
      recaptcha_token = await executeRecaptcha("whistleblowing")
    }

    try {
      setIsLoading(true)
      await postContactUs({
        ...data,
        recaptcha_token,
      })
      toast({
        title: "Your message has been sent.",
        duration: 2000,
      })
      form.reset(defaultValues)
      if (RECAPTCHA_VERSION === "v2") {
        setRecaptchaResetKey((prev) => prev + 1)
      }
    } catch (error) {
      let message = "Your message failed to sent."
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 429) {
          message = "Too many attempts. Please try again in a minute."
        } else if (error.response?.data?.message) {
          message = error.response.data.message
          if (
            RECAPTCHA_VERSION === "v2" &&
            error.response?.data?.error_code === "INVALID_CAPTCHA"
          ) {
            form.setError("recaptcha_token", { message })
          }
        }
      }
      if (RECAPTCHA_VERSION === "v2") {
        form.setValue("recaptcha_token", "")
        setRecaptchaResetKey((prev) => prev + 1)
      }
      toast({
        title: message,
        duration: 3000,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!isContentActive(locale, status_en, status_id)) return <></>

  return (
    <>
      <section className="pt-6">
        <div className="container">
          <Anim>
            <CustomBreadcrumb
              data={[
                {
                  url: "/news",
                  label: "News",
                  isPrimary: true,
                },
                {
                  url: "/governance",
                  label: "Governance",
                  isPrimary: true,
                },
                {
                  label: "Whistleblowing",
                  isPrimary: true,
                },
              ]}
              className="mb-8"
            />
          </Anim>
        </div>
        <div className="relative flex min-h-[750px] flex-col lg:flex-row">
          <div className="relative hidden w-full content-end p-8 lg:block lg:w-4/12">
            <Image
              src={
                assetUrl(
                  getLocalizedContent(
                    locale,
                    image_desktop_en || image_desktop_id,
                    image_desktop_id
                  )
                ) || ""
              }
              className="-z-10 h-full rounded-tr-3xl object-cover"
              fill
              alt={getLocalizedContent(locale, title_en, title_id) || ""}
            />
          </div>
          <div className="relative w-full content-center px-5 py-6 lg:w-8/12 lg:px-20">
            <Anim delay={300}>
              <div className="text-3xl font-bold">
                {getLocalizedContent(locale, title_en, title_id)}
              </div>
              <div
                className="prose mt-4 text-xs"
                dangerouslySetInnerHTML={{
                  __html:
                    getLocalizedContent(
                      locale,
                      description_en,
                      description_id
                    ) || "",
                }}
              />
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="mt-8 space-y-6"
                >
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="firstname"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            First Name
                            <span className="text-sm text-red-700">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Input your First Name"
                              required
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="lastname"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Last Name
                            <span className="text-sm text-red-700">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Input your Last Name"
                              required
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Email
                            <span className="text-sm text-red-700">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              required
                              placeholder="Input your Email"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>
                            Country
                            <span className="text-sm text-red-700">*</span>
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            value={field.value || ""}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select your Country" />
                            </SelectTrigger>
                            <SelectContent>
                              {countryList?.map((country) => (
                                <SelectItem key={country} value={country}>
                                  {country}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="topic_id"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>
                          Topic
                          <span className="text-sm text-red-700">*</span>
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          value={field.value || ""}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Topic" />
                          </SelectTrigger>
                          <SelectContent>
                            {topics?.map((item) => (
                              <SelectItem
                                key={item.id}
                                value={item.id.toString()}
                              >
                                {getLocalizedContent(
                                  locale,
                                  item.name_en,
                                  item.name
                                )}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Add Comment or additional questions
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Write your comment or additional question here"
                            className="resize-none"
                            rows={8}
                            required
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {/* Honeypot field - hidden from real users */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[-9999px] h-0 w-0 overflow-hidden opacity-0"
                  >
                    <label htmlFor="whistleblowing-website">Website</label>
                    <input
                      id="whistleblowing-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      {...form.register("website")}
                    />
                  </div>
                  {RECAPTCHA_VERSION === "v2" && (
                    <FormField
                      control={form.control}
                      name="recaptcha_token"
                      render={({ field }) => (
                        <RecaptchaV2Field
                          onChange={field.onChange}
                          resetKey={recaptchaResetKey}
                        />
                      )}
                    />
                  )}
                  <div className="flex justify-end">
                    <Button
                      variant="primary"
                      type="submit"
                      disabled={isLoading}
                      className="w-full max-w-[148px] text-white"
                    >
                      {isLoading && (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Please wait
                        </>
                      )}
                      {!isLoading && "Submit"}
                    </Button>
                  </div>
                </form>
              </Form>
            </Anim>
          </div>
        </div>
      </section>
    </>
  )
}

export default function WhistleblowingForm(
  props: MetaCover & { topics: MetaTopics[] }
) {
  return (
    <RecaptchaProvider>
      <WhistleblowingFormInner {...props} />
    </RecaptchaProvider>
  )
}
