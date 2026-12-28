import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { getLegalDoc } from "@/data/legal";

export default function TermsOfServicePage() {
  return <LegalDocumentView doc={getLegalDoc("terms-of-service")!} />;
}
