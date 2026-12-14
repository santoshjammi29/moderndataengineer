import { permanentRedirect } from "next/navigation";

export default function MindmapRedirectPage() {
  permanentRedirect("/concepts?view=mindmap");
}
