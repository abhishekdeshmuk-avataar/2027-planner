import AuthScene from "@/components/auth-scene";
import { NewPassword } from "@/components/new-password";

export const dynamic = "force-dynamic";
export default function Page() { return <AuthScene><NewPassword /></AuthScene>; }
