import { PolicyDocumentPage } from '../features/static-pages/components/policy-document-page'
import { PRIVACY_DOCUMENT } from '../features/static-pages/content/privacy'

export function PrivacyRoute() {
  return <PolicyDocumentPage document={PRIVACY_DOCUMENT} />
}
