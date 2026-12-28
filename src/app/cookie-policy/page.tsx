import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { getLegalDoc } from "@/data/legal";

export default function CookiePolicyPage() {
  return <LegalDocumentView doc={getLegalDoc("cookie-policy")!} />;
}
