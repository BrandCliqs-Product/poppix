import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { getLegalDoc } from "@/data/legal";

export default function CopyrightPage() {
  return <LegalDocumentView doc={getLegalDoc("copyright")!} />;
}
