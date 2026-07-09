"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  User,
  Bell,
  BookOpen,
  Shield,
  LogOut,
  ChevronRight,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "subjects", label: "Subjects", icon: BookOpen },
  { id: "privacy", label: "Privacy", icon: Shield },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function SettingsPage() {
  const { user, logout, updateUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");

  function handleSave() {
    if (user) updateUser({ name, email });
    setSaved(true);
    toast("success", "Settings saved", "Your changes have been updated.");
    setTimeout(() => setSaved(false), 2000);
  }

  function addSubject() {
    if (!newSubjectName.trim()) return;
    const current = user?.subjects || [];
    if (current.includes(newSubjectName.trim())) {
      toast("warning", "Subject exists", "This subject is already in your list.");
      return;
    }
    updateUser({ subjects: [...current, newSubjectName.trim()] });
    setNewSubjectName("");
    setShowAddSubject(false);
    toast("success", "Subject added", `${newSubjectName.trim()} has been added to your list.`);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your account, subjects, and preferences
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="flex gap-1 rounded-xl bg-muted/50 p-1 border border-border/50 overflow-x-auto"
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === t.id
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </motion.div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        {activeTab === "profile" && (
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Profile Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Full Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 border-border/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 border-border/50"
                />
              </div>
              <Separator className="bg-border/50" />
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Current Password</label>
                <Input
                  type={showPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="h-10 border-border/50"
                  placeholder="Enter current password"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">New Password</label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-10 border-border/50 pr-10"
                    placeholder="Leave blank to keep current"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <Button onClick={handleSave} className="h-9 gap-2">
                  <Save className="h-4 w-4" />
                  {saved ? "Saved!" : "Save Changes"}
                </Button>
                {saved && (
                  <span className="text-xs text-green-400">Changes saved successfully</span>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "notifications" && (
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ToggleRow label="Study reminders" description="Daily reminders to stay on track" defaultChecked />
              <ToggleRow label="Quiz results" description="Get notified when quizzes are graded" defaultChecked />
              <ToggleRow label="New past papers" description="When new papers are added" defaultChecked />
              <ToggleRow label="Achievement unlocks" description="Celebrate your milestones" defaultChecked />
              <ToggleRow label="Weekly summary" description="Review your progress every Sunday" defaultChecked />
            </CardContent>
          </Card>
        )}

          {activeTab === "subjects" && (
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-base">My Subjects</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(user?.subjects?.length ? user.subjects : ["CSEC Biology", "CSEC Mathematics", "CSEC Chemistry", "CSEC English A", "CAPE Economics"]).map((s) => (
                <div key={s} className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                      <BookOpen className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{s}</p>
                      <p className="text-xs text-muted-foreground">
                        {s.includes("CSEC") ? "CSEC" : "CAPE"}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-[10px] bg-green-500/10 text-green-400">Active</Badge>
                </div>
              ))}
              <Button variant="outline" onClick={() => setShowAddSubject(true)} className="w-full h-9 gap-2 border-border/50 text-sm mt-2">
                <BookOpen className="h-4 w-4" />
                Add Subject
              </Button>
            </CardContent>
          </Card>
        )}

        {activeTab === "privacy" && (
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Privacy & Security</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ToggleRow label="Share study stats with teachers" description="Allow teachers to view your progress" defaultChecked={false} />
              <ToggleRow label="Anonymous analytics" description="Help us improve by sharing usage data" defaultChecked />
              <Separator className="bg-border/50" />
              <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 space-y-2">
                <div className="flex items-start gap-3">
                  <LogOut className="h-4 w-4 text-destructive mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Delete Account</p>
                    <p className="text-xs text-muted-foreground">
                      Permanently delete your account and all associated data. This action cannot be undone.
                    </p>
                  </div>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  className="mt-2 text-xs"
                  onClick={() => { logout(); router.push("/"); }}
                >
                  Delete My Account
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Add Subject Dialog */}
      <Dialog open={showAddSubject} onOpenChange={setShowAddSubject}>
        <DialogContent className="border-border/50 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Subject</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Subject name</label>
              <Input
                placeholder="e.g. CSEC Physics"
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                className="h-10"
                onKeyDown={(e) => e.key === "Enter" && addSubject()}
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 h-10" onClick={() => setShowAddSubject(false)}>Cancel</Button>
              <Button onClick={addSubject} disabled={!newSubjectName.trim()} className="flex-1 h-10">Add</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ToggleRow({ label, description, defaultChecked }: {
  label: string; description: string; defaultChecked?: boolean;
}) {
  const [checked, setChecked] = useState(defaultChecked ?? false);
  return (
    <div className="flex items-center justify-between rounded-lg border border-border/50 p-3">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <button
        onClick={() => setChecked(!checked)}
        className={`relative h-5 w-9 rounded-full transition-colors ${
          checked ? "bg-primary" : "bg-muted-foreground/30"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
            checked ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
