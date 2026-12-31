import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import Shell from "@/components/shell";
import { getUser } from "@/lib/auth";

export default async function PlannerLayout({ children }: { children: ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/signin");
  return <Shell user={user.id}>{children}</Shell>;
}
