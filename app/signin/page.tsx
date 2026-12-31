import { redirect } from "next/navigation";
import AuthForm from "@/components/auth-form";
import AuthScene from "@/components/auth-scene";
import { getUser } from "@/lib/auth";
import { canMail } from "@/lib/mail";

export default async function Page() {
  if (await getUser()) redirect("/today");
  return <AuthScene><AuthForm mode="signin" forgot={canMail()} open={process.env.ALLOW_SIGNUPS !== "false"} /></AuthScene>;
}
