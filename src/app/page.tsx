"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { GraduationCap, BookOpen, BrainCircuit, Headphones, Sparkles, BarChart3, ArrowRight, Check, Star, Users, Zap, Target } from "lucide-react";

const features = [
  { icon: BookOpen, title: "AI Notebooks", desc: "Upload notes, PDFs, and videos. Your personal AI studies everything you add and answers with citations." },
  { icon: Headphones, title: "Audio Overviews", desc: "Turn any source into a podcast-style discussion. Listen while you commute, exercise, or relax." },
  { icon: BrainCircuit, title: "Smart Quizzes", desc: "Auto-generated quizzes from your materials. Test yourself with AI-graded feedback on every answer." },
  { icon: Sparkles, title: "Flashcards", desc: "AI creates flashcards from your notes. Spaced repetition ensures you remember what matters." },
  { icon: BarChart3, title: "Progress Analytics", desc: "Track mastery across every topic. Know exactly where you're strong and what needs work." },
  { icon: Target, title: "Exam Prep", desc: "Practice with real CXC/CSEC/CAPE past papers. AI grades your answers and predicts your score." },
];

const stats = [
  { icon: BookOpen, value: "14+", label: "Caribbean countries" },
  { icon: Star, value: "SEA", label: "to CAPE coverage" },
  { icon: Users, value: "24/7", label: "AI tutor access" },
  { icon: Zap, value: "100%", label: "Free to start" },
];

const steps = [
  { num: "1", title: "Sign up free", desc: "Create your account and pick your exams — SEA, CSEC, or CAPE." },
  { num: "2", title: "Upload your materials", desc: "Add notes, past papers, videos, or links. Your AI learns your curriculum." },
  { num: "3", title: "Study with AI", desc: "Chat, quiz, listen, and revise. Your personal tutor, available anytime." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#070c1a]">
      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b border-white/5 bg-[#070c1a]/80 backdrop-blur-xl px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ff7a1a]">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold text-white">StudyAI</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" className="text-sm text-white/70 hover:text-white">Sign in</Button>
          </Link>
          <Link href="/signup">
            <Button className="h-9 bg-[#ff7a1a] text-white hover:bg-[#ff7a1a]/90 text-sm gap-1.5">
              Get started <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center px-6 pt-32 pb-20 text-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,122,26,0.08)_0%,transparent_60%)] pointer-events-none" />
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative max-w-3xl">
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-[#ff7a1a]/20 bg-[#ff7a1a]/5 px-4 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#ff7a1a]" />
            <span className="text-xs text-[#ff7a1a] font-medium">For SEA, CSEC & CAPE students</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight text-white">
            Your AI study partner for{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff7a1a] to-[#ff9a4a]">
              Caribbean exams
            </span>
          </h1>
          <p className="mt-5 text-lg text-white/50 max-w-xl mx-auto leading-relaxed">
            Upload your notes, past papers, and videos. StudyAI learns your curriculum and becomes your personal tutor — chat, quiz, listen, and revise.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link href="/signup">
              <Button className="h-12 px-8 bg-[#ff7a1a] text-white hover:bg-[#ff7a1a]/90 text-base gap-2">
                Start studying free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" className="h-12 px-8 border-white/10 text-white/70 hover:text-white hover:bg-white/5 text-base">
                Sign in
              </Button>
            </Link>
          </div>
          <div className="mt-8 flex items-center justify-center gap-6 text-sm text-white/30">
            <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-green-400" /> No credit card</span>
            <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-green-400" /> AI-graded feedback</span>
            <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-green-400" /> Caribbean curriculum</span>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mx-auto max-w-4xl px-6 py-12"
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="flex flex-col items-center gap-2 rounded-2xl border border-white/5 bg-white/[0.03] p-6">
                <Icon className="h-5 w-5 text-[#ff7a1a]" />
                <span className="text-2xl font-bold text-white">{s.value}</span>
                <span className="text-xs text-white/40">{s.label}</span>
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <h2 className="text-3xl font-bold text-white">Everything you need to ace your exams</h2>
          <p className="mt-3 text-white/50 max-w-xl mx-auto">Upload your materials once. StudyAI becomes an expert in your curriculum — not just generic answers.</p>
        </motion.div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="group rounded-2xl border border-white/5 bg-white/[0.02] p-6 transition-all hover:border-[#ff7a1a]/20 hover:bg-white/[0.04]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff7a1a]/10 mb-4 group-hover:bg-[#ff7a1a]/20 transition-colors">
                  <Icon className="h-5 w-5 text-[#ff7a1a]" />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-4xl px-6 py-20">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <h2 className="text-3xl font-bold text-white">How it works</h2>
          <p className="mt-3 text-white/50 max-w-lg mx-auto">Three steps to transform how you study for Caribbean exams.</p>
        </motion.div>
        <div className="grid gap-6 sm:grid-cols-3">
          {steps.map((s, i) => (
            <motion.div
              key={s.num}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative text-center"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ff7a1a]/10 border border-[#ff7a1a]/20">
                <span className="text-2xl font-bold text-[#ff7a1a]">{s.num}</span>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{s.title}</h3>
              <p className="text-sm text-white/40 leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-6 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl border border-[#ff7a1a]/20 bg-gradient-to-br from-[#ff7a1a]/10 to-transparent p-12 text-center"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#ff7a1a]/5 rounded-full blur-3xl" />
          <h2 className="relative text-3xl font-bold text-white mb-3">Ready to study smarter?</h2>
          <p className="relative text-white/50 mb-8 max-w-md mx-auto">
            Join thousands of Caribbean students using AI to prepare for SEA, CSEC, and CAPE exams.
          </p>
          <div className="relative flex items-center justify-center gap-4">
            <Link href="/signup">
              <Button className="h-12 px-8 bg-[#ff7a1a] text-white hover:bg-[#ff7a1a]/90 text-base gap-2">
                Get started free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" className="h-12 px-8 border-white/10 text-white/70 hover:text-white hover:bg-white/5 text-base">
                I already have an account
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-8">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ff7a1a]">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-semibold text-white">StudyAI</span>
          </div>
          <p className="text-xs text-white/30">Built for Caribbean students. SEA, CSEC, CAPE — we cover it all.</p>
        </div>
      </footer>
    </div>
  );
}
