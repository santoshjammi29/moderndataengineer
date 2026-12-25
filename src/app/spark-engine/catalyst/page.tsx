import { redirect } from "next/navigation";

export default function SparkEngineCatalystRedirect() {
  redirect("/spark-engine?tab=catalyst");
}
