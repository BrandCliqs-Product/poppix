import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { getLegalDoc } from "@/data/legal";

export default function DataPolicyPage() {
  return <LegalDocumentView doc={getLegalDoc("data-policy")!} />;
}
