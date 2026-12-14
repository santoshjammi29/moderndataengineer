import { permanentRedirect } from "next/navigation";

export default function LearningPathsRedirectPage() {
  permanentRedirect("/guided-learning?tab=curricula");
}
