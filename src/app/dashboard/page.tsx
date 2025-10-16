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
          setAccessInfo(JSON.parse(storedAccessInfo));
        } else {
          // This might happen if the user navigates directly to the dashboard
          // without going through the login flow.
          // You might want to call `determineUserAccess` here again
          // or redirect to login.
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
      await signOut(auth);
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

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-2xl shadow-2xl bg-card">
        <CardHeader className="items-center">
          <Brand />
          <CardTitle className="text-3xl font-headline">Dashboard</CardTitle>
          <CardDescription>
            Welcome! You are logged in as a <span className="font-semibold text-primary">{accessInfo.role}</span>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Separator />
          <div className="space-y-4">
            <h3 className="font-semibold text-lg text-center">Your Accessible Features</h3>
            <div className="flex flex-wrap gap-3 justify-center">
              {accessInfo.features.map((feature) => (
                <Badge key={feature} variant="outline" className="text-base py-2 px-4 rounded-lg border-primary/50 bg-primary/10 text-primary-foreground-dark">
                  <ShieldCheck className="mr-2 h-4 w-4 text-primary" />
                  <span className="font-medium text-foreground">{feature}</span>
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button onClick={handleSignOut} variant="outline">
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
