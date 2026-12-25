import { redirect } from "next/navigation";

export default function SparkVisualizerRedirect() {
  redirect("/spark-engine?tab=catalyst");
}
