import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { getLegalDoc } from "@/data/legal";

export default function PrivacyPolicyPage() {
  return <LegalDocumentView doc={getLegalDoc("privacy-policy")!} />;
}
