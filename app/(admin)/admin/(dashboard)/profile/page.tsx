"use client";

import { useState } from "react";
import { Camera, KeyRound, LogOut, Mail, Save, Shield, User } from "lucide-react";
import { useToast } from "@/lib/store";
import { PageHeader } from "@/components/admin/shared";
import { Avatar } from "@/components/shared/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

const adminUser = {
  name: "Aarav Shah",
  email: "aarav@tiffinwala.in",
  role: "Super Admin",
  joinedAt: "2024-11-15",
  lastLogin: "Today, 9:42 AM",
};

export default function AdminProfilePage() {
  const { toast } = useToast();
  const [profile, setProfile] = useState({ name: adminUser.name, email: adminUser.email, phone: "+91 98765 43210" });
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});

  const saveProfile = () => {
    if (!profile.name.trim() || !profile.email.trim()) {
      toast("Name and email are required", "error");
      return;
    }
    toast("Profile updated", "success");
  };

  const changePassword = () => {
    const errors: Record<string, string> = {};
    if (!passwords.current) errors.current = "Current password is required";
    if (passwords.next.length < 8) errors.next = "Password must be at least 8 characters";
    if (passwords.next !== passwords.confirm) errors.confirm = "Passwords do not match";
    setPwErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setPasswords({ current: "", next: "", confirm: "" });
    toast("Password changed", "success");
  };

  return (
    <div>
      <PageHeader title="Admin profile" subtitle="Manage your account settings" />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5">
          <Card className="p-5 text-center">
            <div className="relative mx-auto w-fit">
              <Avatar name={adminUser.name} className="h-20 w-20 text-2xl" />
              <button className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-zinc-900 text-white shadow hover:bg-zinc-700">
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>
            <h2 className="mt-3 font-bold text-zinc-900">{adminUser.name}</h2>
            <p className="text-sm text-zinc-500">{adminUser.email}</p>
            <Badge className="mt-2 bg-brand-50 text-brand-700">{adminUser.role}</Badge>
            <dl className="mt-4 space-y-1.5 border-t border-border pt-4 text-left text-sm">
              <div className="flex justify-between"><dt className="text-zinc-500">Joined</dt><dd className="text-zinc-800">{adminUser.joinedAt}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Last login</dt><dd className="text-zinc-800">{adminUser.lastLogin}</dd></div>
            </dl>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Account</h2>
            <Button variant="outline" className="w-full justify-start text-red-600 hover:bg-red-50" onClick={() => toast("Logged out (simulated)", "info")}>
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-zinc-900">
              <User className="h-4 w-4" /> Profile information
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Full name</Label>
                <Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
              </div>
              <div>
                <Label>Role</Label>
                <Input value={adminUser.role} disabled className="bg-muted" />
              </div>
            </div>
            <Button className="mt-5" onClick={saveProfile}><Save className="h-4 w-4" /> Save changes</Button>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-zinc-900">
              <KeyRound className="h-4 w-4" /> Change password
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label>Current password</Label>
                <Input type="password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} />
                {pwErrors.current && <p className="mt-1 text-xs text-red-500">{pwErrors.current}</p>}
              </div>
              <div>
                <Label>New password</Label>
                <Input type="password" value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} />
                {pwErrors.next && <p className="mt-1 text-xs text-red-500">{pwErrors.next}</p>}
              </div>
              <div>
                <Label>Confirm password</Label>
                <Input type="password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} />
                {pwErrors.confirm && <p className="mt-1 text-xs text-red-500">{pwErrors.confirm}</p>}
              </div>
            </div>
            <Button className="mt-5" onClick={changePassword}>Update password</Button>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 flex items-center gap-2 font-semibold text-zinc-900">
              <Shield className="h-4 w-4" /> Security
            </h2>
            <div className="space-y-2 text-sm text-zinc-600">
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-zinc-400" /> Two-factor authentication: <Badge className="bg-emerald-50 text-emerald-700">Enabled</Badge></p>
              <p className="text-xs text-zinc-400">Last password change: 3 months ago</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
