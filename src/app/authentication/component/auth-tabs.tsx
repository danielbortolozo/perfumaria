"use client";

import { useState } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import LoginForm from "./login-form";
import SignUpForm from "./sign-up-form";

const AuthTabs = () => {
  const [activeTab, setActiveTab] = useState<string>("login");

  return (
    <Tabs
      value={activeTab}
      onValueChange={setActiveTab}
      className="w-full max-w-[400px]"
    >
      <TabsList className="grid h-10 w-full grid-cols-2">
        <TabsTrigger value="login" className="cursor-pointer">
          Login
        </TabsTrigger>
     {/*  <TabsTrigger value="register" className="cursor-pointer">
          Criar conta
        </TabsTrigger>  */}
      
      </TabsList>
      <TabsContent value="login">
        <LoginForm onNavigateToRegister={() => setActiveTab("register")} />
      </TabsContent>
      <TabsContent value="register">
        <SignUpForm onNavigateToLogin={() => setActiveTab("login")} />
      </TabsContent>
    </Tabs>
  );
};

export default AuthTabs;
