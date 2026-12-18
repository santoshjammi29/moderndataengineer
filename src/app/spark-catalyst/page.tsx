import { permanentRedirect } from "next/navigation";

export default function SparkCatalystRedirectPage() {
  permanentRedirect("/spark-engine?tab=catalyst");
}
