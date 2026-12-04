import { adminResources } from './adminResources'
import { i18n } from '.'

/** Adds the admin namespaces to i18next once; safe to call repeatedly. */
export function registerAdminResources(): void {
  for (const [locale, namespaces] of Object.entries(adminResources)) {
    for (const [namespace, bundle] of Object.entries(namespaces)) {
      if (!i18n.hasResourceBundle(locale, namespace)) {
        i18n.addResourceBundle(locale, namespace, bundle)
      }
    }
  }
}
