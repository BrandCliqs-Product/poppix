import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { getLegalDoc } from "@/data/legal";

export default function CommunityGuidelinesPage() {
  return <LegalDocumentView doc={getLegalDoc("community-guidelines")!} />;
}
