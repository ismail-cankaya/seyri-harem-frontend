import 'i18next'
import type { adminResources } from './adminResources'
import type { resources } from './resources'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common'
    resources: (typeof resources)['tr'] & (typeof adminResources)['tr']
  }
}
