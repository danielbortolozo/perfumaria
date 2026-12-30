import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

import AuthTabs from "./component/auth-tabs";

const AuthenticationPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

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
