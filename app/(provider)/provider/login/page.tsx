"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { AuthShell } from "@/components/provider/auth-shell";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useToast } from "@/lib/store";

export default function ProviderLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!identifier.trim()) errs.identifier = "Email or mobile number is required";
    if (!password) errs.password = "Password is required";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    setTimeout(() => {
      toast("Welcome back, Aarti!");
      router.push("/provider/dashboard");
    }, 700);
  };

  return (
    <AuthShell
      title="Provider login"
      subtitle="Manage your tiffin business on TiffinWala"
      footer={
        <>
          New to TiffinWala?{" "}
          <Link href="/provider/register" className="font-semibold text-brand-600 hover:underline">Register your business</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="identifier">Email or mobile number</Label>
          <Input
            id="identifier"
            value={identifier}
            onChange={(e) => { setIdentifier(e.target.value); setErrors((x) => ({ ...x, identifier: "" })); }}
            placeholder="you@example.com or 9876543210"
            autoComplete="username"
          />
          {errors.identifier && <p className="mt-1 text-xs text-red-600">{errors.identifier}</p>}
        </div>
        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="/provider/login" className="text-xs font-medium text-brand-600 hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setErrors((x) => ({ ...x, password: "" })); }}
            placeholder="••••••••"
            autoComplete="current-password"
          />
          {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-600">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 accent-brand-500"
          />
          Remember me
        </label>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Log in
        </Button>
        <p className="text-center text-xs text-zinc-400">
          Demo login — any email/mobile and password works.
        </p>
      </form>
    </AuthShell>
  );
}
