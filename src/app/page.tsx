import { redirect } from "next/navigation";
import { getUser, getAdminStatus } from "@/lib/auth/guards";
import { LandingPage } from "@/components/landing/landing-page";

export default async function HomePage() {
  if (!(await getUser())) return <LandingPage />;
  redirect((await getAdminStatus()) ? "/admin" : "/dashboard");
}
