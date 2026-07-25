import { redirect } from "next/navigation";
import { getCurrentPractitioner } from "@/lib/auth/current-user";

export const dynamic = "force-dynamic";

export default async function Home() {
  const practitioner = await getCurrentPractitioner();
  redirect(practitioner ? "/dashboard" : "/login");
}
