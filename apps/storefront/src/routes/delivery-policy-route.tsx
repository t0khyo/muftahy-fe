import { PolicyDocumentPage } from '../features/static-pages/components/policy-document-page'
import { DELIVERY_POLICY_DOCUMENT } from '../features/static-pages/content/delivery-policy'

export function DeliveryPolicyRoute() {
  return <PolicyDocumentPage document={DELIVERY_POLICY_DOCUMENT} />
}
