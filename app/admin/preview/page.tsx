import { draft } from "@/lib/content";
import { Portfolio } from "@/components/Portfolio";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Private draft preview",
  robots: { index: false, follow: false },
};
export default async function Preview() {
  let data;
  try {
    data = await draft();
  } catch {
    redirect("/admin");
  }
  return <Portfolio data={data.content} preview />;
}
