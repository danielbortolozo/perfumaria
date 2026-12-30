import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

import AuthTabs from "./component/auth-tabs";

export const dynamic = "force-dynamic";

const AuthenticationPage = async () => {
  let session = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    console.error("[auth] Erro ao verificar sessão na página de login:", error);
  }

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-dvh w-full items-center justify-center p-4">
      <AuthTabs />
    </div>
  );
};

export default AuthenticationPage;
