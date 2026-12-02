"use client"
import { useEffect } from "react"
import Script from "next/script"
import { contactMethodForHref, trackEvent } from "@/lib/analytics"

// IDs come from the environment so no placeholder ever ships. A tracker whose
// ID is not set renders nothing (no request, no console error).
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim()
const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim()

export default function Analytics() {
  // One listener for the whole site: any click on a tel:, mailto: or WhatsApp
  // link (footer, /contact, anywhere added later) sends contact_click with the
  // method and the page it happened on. trackEvent is a no-op without GA.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null
      const link = target?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!link) return
      const method = contactMethodForHref(link.getAttribute("href") ?? "")
      if (!method) return
      trackEvent("contact_click", { method, page_path: window.location.pathname })
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])

  return (
    <>
      {GA_MEASUREMENT_ID && (
        <>
          {/* Google Analytics 4 */}
          <Script
            id="google-analytics"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`}
          />
          <Script
            id="ga-init"
            strategy="afterInteractive"
          >
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', ${JSON.stringify(GA_MEASUREMENT_ID)}, {
                page_path: window.location.pathname,
                send_page_view: true,
                anonymize_ip: true,
                cookie_flags: 'SameSite=None;Secure'
              });
            `}
          </Script>
        </>
      )}

      {/* Optional: Microsoft Clarity for heatmaps and session recording */}
      {CLARITY_PROJECT_ID && (
        <Script
          id="ms-clarity"
          strategy="afterInteractive"
        >
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", ${JSON.stringify(CLARITY_PROJECT_ID)});
          `}
        </Script>
      )}
    </>
  )
}
