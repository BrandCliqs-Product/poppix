import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { getLegalDoc } from "@/data/legal";

export default function ContentPolicyPage() {
  return <LegalDocumentView doc={getLegalDoc("content-policy")!} />;
}
