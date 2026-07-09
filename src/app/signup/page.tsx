"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Eye, EyeOff, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { countries, exams } from "@/lib/constants";
import type { ExamId } from "@/lib/constants";
import { signupUser } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";

type Step = 1 | 2 | 3 | 4;

export default function SignupPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>(1);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [country, setCountry] = useState("");
  const [examId, setExamId] = useState<ExamId | "">("");
  const [subjects, setSubjects] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedExam = examId ? exams.find((e) => e.id === examId) : null;
  const availableSubjects = selectedExam
    ? "units" in selectedExam
      ? selectedExam.units.flatMap((u) => u.subjects)
      : selectedExam.subjects
    : [];

  function toggleSubject(subject: string) {
    setSubjects((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    );
  }

  async function nextStep() {
    setError("");
    if (step === 1) {
      if (!email || !name || !password) { setError("Please fill all fields"); return; }
      if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    }
    if (step === 2 && !country) { setError("Please select your country"); return; }
    if (step === 3 && !examId) { setError("Please select an examination"); return; }
    if (step === 4 && subjects.length === 0) { setError("Please select at least one subject"); return; }
    if (step === 4) {
      setLoading(true);
      const result = await signupUser({ email, password, name, country, exam: examId, subjects });
      setLoading(false);
      if (result.success) {
        login({ email, name, country, exam: examId, subjects, createdAt: new Date().toISOString() });
        toast("success", "Account created!", "Welcome to StudyAI. Start studying smarter.");
        router.push("/dashboard");
      } else {
        const msg = result.error || "Signup failed. Please try again.";
        setError(msg);
        toast("error", "Signup failed", msg);
      }
      return;
    }
    setStep((step + 1) as Step);
  }

  const stepsArr = [
    { num: 1, label: "Account" },
    { num: 2, label: "Country" },
    { num: 3, label: "Exam" },
    { num: 4, label: "Subjects" },
  ] as const;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#070c1a] px-4 py-8">
      <Card className="w-full max-w-lg border-white/5 bg-[#111827]">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#ff7a1a]">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-xl text-white">Create your account</CardTitle>
          <CardDescription className="text-white/50">
            Personalize your learning journey
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step indicator */}
          <div className="flex items-center justify-center gap-2">
            {stepsArr.map((s) => (
              <div key={s.num} className="flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-colors ${
                    step === s.num
                      ? "bg-[#ff7a1a] text-white"
                      : step > s.num
                        ? "bg-[#ff7a1a]/20 text-[#ff7a1a]"
                        : "bg-white/5 text-white/30"
                  }`}
                >
                  {step > s.num ? <Check className="h-4 w-4" /> : s.num}
                </div>
                <span className={`text-xs ${step === s.num ? "text-white font-medium" : "text-white/30"}`}>
                  {s.label}
                </span>
                {s.num < 4 && <div className="h-px w-6 bg-white/10" />}
              </div>
            ))}
          </div>

          {/* Step 1: Email + Name + Password */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">Full Name</label>
                <Input
                  placeholder="Alex Student"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 border-white/10 bg-white/5 text-white placeholder:text-white/30"
                />
              </div>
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
                    placeholder="At least 6 characters"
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
            </div>
          )}

          {/* Step 2: Country */}
          {step === 2 && (
            <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
              {countries.map((c) => (
                <button
                  key={c.code + c.name}
                  onClick={() => setCountry(c.name)}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                    country === c.name
                      ? "border-[#ff7a1a] bg-[#ff7a1a]/10 text-white"
                      : "border-white/10 bg-white/5 text-white/50 hover:border-white/20"
                  }`}
                >
                  <span className="text-xl">{c.flag}</span>
                  <span className="text-sm font-medium">{c.name}</span>
                </button>
              ))}
            </div>
          )}

          {/* Step 3: Exam */}
          {step === 3 && (
            <div className="grid gap-3">
              {exams.map((exam) => (
                <button
                  key={exam.id}
                  onClick={() => setExamId(exam.id)}
                  className={`flex items-start gap-4 rounded-xl border p-4 text-left transition-colors ${
                    examId === exam.id
                      ? "border-[#ff7a1a] bg-[#ff7a1a]/10"
                      : "border-white/10 bg-white/5 hover:border-white/20"
                  }`}
                >
                  <span className="text-2xl">{exam.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{exam.name}</span>
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-white/5 text-white/50">{exam.fullName}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-white/40">{exam.description}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Step 4: Subjects */}
          {step === 4 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm text-white/50">
                  {selectedExam?.icon} {selectedExam?.name} — Select your subjects
                </p>
                <Badge variant="outline" className="text-xs border-white/10 text-white/50">
                  {subjects.length} selected
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                {availableSubjects.map((subject) => (
                  <label
                    key={subject}
                    className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                      subjects.includes(subject)
                        ? "border-[#ff7a1a] bg-[#ff7a1a]/10"
                        : "border-white/10 bg-white/5 hover:border-white/20"
                    }`}
                  >
                    <Checkbox
                      checked={subjects.includes(subject)}
                      onCheckedChange={() => toggleSubject(subject)}
                      className="border-white/30 data-[state=checked]:bg-[#ff7a1a] data-[state=checked]:border-[#ff7a1a]"
                    />
                    <span className="text-sm text-white">{subject}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {error && <p className="text-sm text-red-400 text-center">{error}</p>}

          {/* Navigation buttons */}
          <div className="flex gap-3">
            {step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep((step - 1) as Step)}
                className="h-10 flex-1 border-white/10 text-white/70 hover:text-white hover:bg-white/5"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            )}
            <Button onClick={nextStep} className="h-10 flex-1 bg-[#ff7a1a] text-white hover:bg-[#ff7a1a]/90" disabled={loading}>
              {loading ? (
                "Creating account..."
              ) : step === 4 ? (
                <>
                  Create account
                  <Check className="ml-2 h-4 w-4" />
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>

          {step === 1 && (
            <p className="text-center text-sm text-white/40">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-[#ff7a1a] hover:underline">
                Sign in
              </Link>
            </p>
          )}

          <p className="text-center">
            <Link href="/" className="text-xs text-white/30 hover:text-white/50">
              ← Back to home
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
