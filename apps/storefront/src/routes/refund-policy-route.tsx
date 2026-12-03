import { PolicyDocumentPage } from '../features/static-pages/components/policy-document-page'
import { REFUND_POLICY_DOCUMENT } from '../features/static-pages/content/refund-policy'

export function RefundPolicyRoute() {
  return <PolicyDocumentPage document={REFUND_POLICY_DOCUMENT} />
}
