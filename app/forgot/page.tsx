import AuthScene from "@/components/auth-scene";
import { Forgot } from "@/components/new-password";
import { canMail } from "@/lib/mail";

export const dynamic = "force-dynamic";
export default function Page() { return <AuthScene><Forgot ready={canMail()} /></AuthScene>; }
