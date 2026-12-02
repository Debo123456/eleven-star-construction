// Small wrapper around GA4's gtag. Every call is a no-op when Google Analytics
// isn't loaded (no NEXT_PUBLIC_GA_MEASUREMENT_ID, blocked by the browser, or
// during server rendering), so callers never need to check first.
// Never pass personal data (names, emails, phone numbers, messages) as params.

type EventParams = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

export function trackEvent(name: string, params: EventParams = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return
  try {
    window.gtag("event", name, params)
  } catch {
    // Analytics must never break the page.
  }
}

export type ContactMethod = "phone" | "whatsapp" | "email"

// Works out which contact channel a link opens, or null for any other link.
export function contactMethodForHref(href: string): ContactMethod | null {
  const h = href.trim().toLowerCase()
  if (h.startsWith("tel:")) return "phone"
  if (h.startsWith("mailto:")) return "email"
  if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|(www\.)?whatsapp\.com)\//.test(h)) return "whatsapp"
  return null
}
