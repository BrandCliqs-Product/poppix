import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { getLegalDoc } from "@/data/legal";

export default function ReportingPolicyPage() {
  return <LegalDocumentView doc={getLegalDoc("reporting-policy")!} />;
}
