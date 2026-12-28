import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { getLegalDoc } from "@/data/legal";

export default function SecurityPage() {
  return <LegalDocumentView doc={getLegalDoc("security")!} />;
}
