import { permanentRedirect } from "next/navigation";

export default function VisualizerRedirectPage() {
  permanentRedirect("/spark-engine?tab=catalyst");
}
