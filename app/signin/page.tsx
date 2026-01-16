"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export default function SignIn() {
  const { signIn } = useAuthActions();
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-muted/40 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-4">
            <div className="flex items-center gap-2">
              <Image
                src="/convex.svg"
                alt="Logo"
                width={40}
                height={40}
                className="rounded"
              />
              <span className="font-bold text-xl">Pipeline</span>
            </div>
          </div>
          <CardTitle className="text-2xl text-center">
            {flow === "signIn" ? "Welcome back" : "Create an account"}
          </CardTitle>
          <CardDescription className="text-center">
            {flow === "signIn"
              ? "Enter your email to sign in to your account"
              : "Enter your email to create a new account"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setLoading(true);
              setError(null);
              const formData = new FormData(e.target as HTMLFormElement);
              formData.set("flow", flow);
              void signIn("password", formData)
                .catch((error) => {
                  setError(error.message);
                  setLoading(false);
                })
                .then(() => {
                  router.push("/dashboard/pipeline");
                });
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="m@example.com"
                required
                disabled={loading}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                placeholder="********"
                disabled={loading}
              />
              {flow === "signUp" && (
                <p className="text-[0.8rem] text-muted-foreground">
                  Must be at least 8 characters.
                </p>
              )}
            </div>
            {error && (
              <div className="text-sm font-medium text-destructive">
                Error: {error}
              </div>
            )}
            <Button className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {flow === "signIn" ? "Sign In" : "Sign Up"}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            {flow === "signIn"
              ? "Don't have an account? "
              : "Already have an account? "}
            <span
              className="underline cursor-pointer hover:text-primary transition-colors"
              onClick={() => setFlow(flow === "signIn" ? "signUp" : "signIn")}
            >
              {flow === "signIn" ? "Sign up" : "Sign in"}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
