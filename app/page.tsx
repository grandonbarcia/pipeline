import { isAuthenticatedNextjs } from "@convex-dev/auth/nextjs/server";
import { redirect } from "next/navigation";

export default async function Home() {
  if (await isAuthenticatedNextjs()) {
    redirect("/dashboard/pipeline");
  }
  redirect("/signin");
}
