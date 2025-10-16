
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { useAuth } from "@/firebase";
import { determineUserAccess } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { ForgotPasswordForm } from "./forgot-password-form";
import { Brand } from "./brand";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleSuccessfulLogin = async (email: string) => {
    try {
      // Get role and features from GenAI tool via Server Action
      const accessInfo = await determineUserAccess(email);
      
      // Store access info in sessionStorage
      sessionStorage.setItem("userAccessInfo", JSON.stringify(accessInfo));
      
      // Redirect based on role
      if (accessInfo.role === 'Admin') {
        router.push("/admin");
      } else if (accessInfo.role === 'Management') {
        router.push("/management");
      } else {
        router.push("/doctor");
      }
    } catch (e) {
        console.error("Could not determine user access", e);
        toast({
            variant: "destructive",
            title: "Access Error",
            description: "Could not determine your role. Please contact support.",
        });
        setIsLoading(false);
    }
  };

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    if (!auth) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "Authentication service not available.",
      });
      setIsLoading(false);
      return;
    }

    try {
      // 1. Attempt to sign in
      const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
      if (userCredential.user && userCredential.user.email) {
        await handleSuccessfulLogin(userCredential.user.email);
      } else {
        throw new Error("Authentication failed. Please try again.");
      }
    } catch (error: any) {
      // 2. If sign-in fails because the user doesn't exist, create a new user
      if (error.code === 'auth/user-not-found') {
        try {
          const newUserCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
          if (newUserCredential.user && newUserCredential.user.email) {
            toast({
              title: "Account Created",
              description: "Your account has been successfully created.",
            });
            await handleSuccessfulLogin(newUserCredential.user.email);
          } else {
            throw new Error("Account creation failed. Please try again.");
          }
        } catch (creationError: any) {
          console.error("Account Creation Error:", creationError);
          toast({
            variant: "destructive",
            title: "Registration Failed",
            description: creationError.message || "An unexpected error occurred during sign-up.",
          });
        }
      } else if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
        // Handle wrong password specifically
        console.error("Login Error:", error);
        toast({
          variant: "destructive",
          title: "Login Failed",
          description: "Invalid credentials. Please check your email and password.",
        });
      } else {
        // Handle other errors (e.g., network issues, email-already-in-use during creation)
        console.error("Login Error:", error);
        toast({
          variant: "destructive",
          title: "Login Failed",
          description: error.message || "An unexpected error occurred.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md shadow-2xl bg-card">
      <CardHeader className="text-center items-center">
        <Brand />
        <CardTitle className="text-3xl font-headline">Welcome Back</CardTitle>
        <CardDescription>Enter your credentials to access your account</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="admin@carevision.com" {...form.register("email")} />
            {form.formState.errors.email && <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <ForgotPasswordForm />
            </div>
            <Input id="password" type="password" {...form.register("password")} placeholder="••••••••" />
            {form.formState.errors.password && <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>}
          </div>
          <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={isLoading} size="lg">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Sign In
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
