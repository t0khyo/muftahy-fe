import { PolicyDocumentPage } from '../features/static-pages/components/policy-document-page'
import { TERMS_DOCUMENT } from '../features/static-pages/content/terms'

export function TermsRoute() {
  return <PolicyDocumentPage document={TERMS_DOCUMENT} />
}
