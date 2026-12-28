import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { getLegalDoc } from "@/data/legal";

export default function PrivacyGuidelinesPage() {
  return <LegalDocumentView doc={getLegalDoc("privacy-guidelines")!} />;
}
