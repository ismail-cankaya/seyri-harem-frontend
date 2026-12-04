import { createContext, useContext } from 'react'
import { defaultContact, type SiteContact } from './site'

/**
 * Contact details the site shows: the panel's saved settings once they load, the defaults in
 * `site.ts` until then (and in tests or error screens outside the providers).
 */
export const SiteContactContext = createContext<SiteContact>(defaultContact)

export function useSiteContact(): SiteContact {
  return useContext(SiteContactContext)
}
