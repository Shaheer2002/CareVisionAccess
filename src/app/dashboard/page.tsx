"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { useAuth, useUser } from "@/firebase";
import type { UserAccessOutput } from "@/ai/flows/access-tool-role-based-access";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, LogOut, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/auth/brand";
import { Separator } from "@/components/ui/separator";

export default function DashboardPage() {
  const router = useRouter();
  const [accessInfo, setAccessInfo] = useState<UserAccessOutput | null>(null);
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace("/");
    } else if (user) {
      try {
        const storedAccessInfo = sessionStorage.getItem("userAccessInfo");
        if (storedAccessInfo) {
          const parsedInfo = JSON.parse(storedAccessInfo);
          setAccessInfo(parsedInfo);
          // Redirect based on role
          if (parsedInfo.role === 'Admin') {
            router.replace('/admin');
          } else if (parsedInfo.role === 'Management') {
            router.replace('/management');
          } else if (parsedInfo.role === 'Doctor') {
            router.replace('/doctor');
          }
        } else {
          router.replace("/");
        }
      } catch (error) {
        console.error("Failed to parse user access info", error);
        router.replace("/");
      }
    }
  }, [user, isUserLoading, router]);

  const handleSignOut = async () => {
    try {
      if(auth) {
        await signOut(auth);
      }
      sessionStorage.removeItem("userAccessInfo");
      router.push("/");
    } catch (error) {
      console.error("Sign out error", error);
    }
  };

  if (isUserLoading || !accessInfo) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  // This content will be briefly visible before redirection for non-doctor roles.
  // Or for doctors before they are sent to /doctor.
  // A loading state is preferred.
  return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
  );
}
