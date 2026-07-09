"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { GraduationCap, Eye, EyeOff, Loader2 } from "lucide-react";
import { loginUser, type UserData } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please fill all fields");
      return;
    }
    setLoading(true);
    const result = await loginUser({ email, password });
    setLoading(false);
    if (result.success && result.user) {
      const stored = localStorage.getItem("studyai_user");
      let userData: UserData = result.user;
      if (stored) {
        try {
          const existing = JSON.parse(stored);
          if (existing.email === email && existing.name !== "Student") {
            userData = { ...result.user, name: existing.name, country: existing.country, exam: existing.exam, subjects: existing.subjects };
          }
        } catch { /* ignore */ }
      }
      login(userData);
      toast("success", "Welcome back!", `Signed in as ${userData.email}`);
      router.push("/dashboard");
    } else {
      const msg = result.error || "Invalid email or password";
      setError(msg);
      toast("error", "Sign in failed", msg);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex min-h-screen items-center justify-center bg-[#070c1a] px-4"
    >
      <Card className="w-full max-w-sm border-white/5 bg-[#111827]">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#ff7a1a]">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-xl text-white">Welcome back</CardTitle>
          <CardDescription className="text-white/50">Sign in to continue studying</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Email</label>
              <Input
                type="email"
                placeholder="you@school.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 border-white/10 bg-white/5 text-white placeholder:text-white/30"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Password</label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-10 border-white/10 bg-white/5 text-white placeholder:text-white/30 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <Button type="submit" className="w-full h-10 bg-[#ff7a1a] text-white hover:bg-[#ff7a1a]/90" disabled={loading}>
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin inline" /> Signing in...</> : "Sign in"}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-white/40">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-medium text-[#ff7a1a] hover:underline">
              Sign up
            </Link>
          </p>
          <p className="mt-3 text-center">
            <Link href="/" className="text-xs text-white/30 hover:text-white/50">
              ← Back to home
            </Link>
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
