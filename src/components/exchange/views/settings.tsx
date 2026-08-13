"use client";

import { Shield, Bell, Lock, Mail, Smartphone, Globe, Eye, Key, Fingerprint, AlertTriangle, Check, LogIn, Loader2, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { kycStatus } from "../data";
import { useAuth } from "../auth/auth-context";

interface SettingsViewProps {
  onOpenAuth: (mode: "login" | "signup") => void;
}

export function SettingsView({ onOpenAuth }: SettingsViewProps) {
  const { user, loading, refresh } = useAuth();
  const [twoFA, setTwoFA] = useState(true);
  const [emailNotif, setEmailNotif] = useState(true);
  const [pushNotif, setPushNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(false);
  const [priceAlerts, setPriceAlerts] = useState(true);
  const [hideBalance, setHideBalance] = useState(false);
  const [antiPhishing, setAntiPhishing] = useState(false);

  // Profile edit state
  const [editName, setEditName] = useState("");
  const [editCountry, setEditCountry] = useState("");
  const [editing, setEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Password change state
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [changingPw, setChangingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Sync edit fields when user loads
  const startEdit = () => {
    setEditName(user?.name ?? "");
    setEditCountry(user?.country ?? "");
    setEditing(true);
    setProfileMsg(null);
  };

  const saveProfile = async () => {
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName, country: editCountry }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileMsg({ type: "err", text: data.error ?? "Failed to save." });
      } else {
        await refresh();
        setEditing(false);
        setProfileMsg({ type: "ok", text: "Profile updated successfully." });
      }
    } catch {
      setProfileMsg({ type: "err", text: "Network error." });
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async () => {
    setPwMsg(null);
    if (newPw.length < 8) {
      setPwMsg({ type: "err", text: "New password must be at least 8 characters." });
      return;
    }
    setChangingPw(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwMsg({ type: "err", text: data.error ?? "Failed to change password." });
      } else {
        setPwMsg({ type: "ok", text: "Password changed successfully." });
        setCurrentPw("");
        setNewPw("");
      }
    } catch {
      setPwMsg({ type: "err", text: "Network error." });
    } finally {
      setChangingPw(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-6 animate-spin text-amber-400" />
      </div>
    );
  }

  // Not logged in — show sign-in gate
  if (!user) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-xs text-muted-foreground mt-1">Manage your account, security, and preferences</p>
        </div>
        <div className="x-panel rounded-2xl p-10 text-center">
          <div className="size-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-4">
            <Lock className="size-7 text-amber-400" />
          </div>
          <h2 className="text-lg font-semibold">Sign in to manage your settings</h2>
          <p className="text-sm text-muted-foreground mt-1 mb-4 max-w-md mx-auto">
            You need an account to customize your profile, security settings, and notification preferences.
          </p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => onOpenAuth("login")}
              className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-sm flex items-center gap-2 transition-colors"
            >
              <LogIn className="size-4" /> Sign In
            </button>
            <button
              onClick={() => onOpenAuth("signup")}
              className="px-5 py-2.5 rounded-lg bg-card/60 border border-border/60 hover:bg-accent/40 text-sm font-medium transition-colors"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const memberSince = new Date(user.createdAt).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-xs text-muted-foreground mt-1">Manage your account, security, and preferences</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Profile */}
        <div className="x-panel rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Mail className="size-4 text-amber-400" /> Account Profile
            </h2>
            {!editing && (
              <button
                onClick={startEdit}
                className="text-[11px] text-amber-400 hover:text-amber-300 font-medium"
              >
                Edit
              </button>
            )}
          </div>

          {profileMsg && (
            <div className={`mb-3 p-2 rounded text-xs flex items-center gap-1.5 ${
              profileMsg.type === "ok" ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
            }`}>
              {profileMsg.type === "ok" ? <CheckCircle2 className="size-3.5" /> : <AlertTriangle className="size-3.5" />}
              {profileMsg.text}
            </div>
          )}

          <div className="space-y-3">
            {editing ? (
              <>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Full Name</label>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1 w-full h-9 px-3 rounded-lg bg-card/60 border border-border/60 text-sm focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground">Country</label>
                  <input
                    value={editCountry}
                    onChange={(e) => setEditCountry(e.target.value)}
                    placeholder="Your country"
                    className="mt-1 w-full h-9 px-3 rounded-lg bg-card/60 border border-border/60 text-sm focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={saveProfile}
                    disabled={savingProfile}
                    className="flex-1 h-9 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    {savingProfile ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                    Save Changes
                  </button>
                  <button
                    onClick={() => { setEditing(false); setProfileMsg(null); }}
                    className="px-4 h-9 rounded-lg bg-card/60 border border-border/60 text-xs font-medium hover:bg-accent/40"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <Field label="Full Name" value={user.name || "Not set"} />
                <Field label="Email Address" value={user.email} />
                <Field label="Country" value={user.country || "Not set"} icon={Globe} />
                <Field label="Member Since" value={memberSince} />
                <Field label="Account Tier" value={user.tier} badge />
                <Field label="Invitation Code" value={user.invitationCode} />
                <Field label="Email Verified" value={user.emailVerified ? "Verified" : "Pending"} success={user.emailVerified} />
              </>
            )}
          </div>
        </div>

        {/* Security */}
        <div className="x-panel rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Shield className="size-4 text-amber-400" /> Security
          </h2>
          <div className="space-y-3">
            <Toggle
              icon={Key}
              label="Two-Factor Authentication (2FA)"
              desc="Require OTP from authenticator app on login & withdrawals"
              checked={twoFA}
              onChange={setTwoFA}
            />
            <Toggle
              icon={Fingerprint}
              label="Biometric Login"
              desc="Use Face ID / Touch ID on supported devices"
              checked={true}
              onChange={() => {}}
            />
            <Toggle
              icon={Lock}
              label="Anti-Phishing Code"
              desc="Show a custom code in every email from NEXTRADE"
              checked={antiPhishing}
              onChange={setAntiPhishing}
            />
            <Toggle
              icon={Eye}
              label="Hide Balance"
              desc="Mask all monetary values until hovered"
              checked={hideBalance}
              onChange={setHideBalance}
            />
            <div className="pt-2 border-t border-border/40 space-y-2">
              {/* Change password form */}
              <div className="p-3 rounded-lg bg-card/40 border border-border/40 space-y-2">
                <div className="flex items-center gap-2">
                  <Key className="size-4 text-muted-foreground" />
                  <div className="text-sm font-medium">Change Password</div>
                </div>
                {pwMsg && (
                  <div className={`p-1.5 rounded text-xs flex items-center gap-1.5 ${
                    pwMsg.type === "ok" ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
                  }`}>
                    {pwMsg.type === "ok" ? <CheckCircle2 className="size-3" /> : <AlertTriangle className="size-3" />}
                    {pwMsg.text}
                  </div>
                )}
                <input
                  type="password"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  placeholder="Current password"
                  autoComplete="current-password"
                  className="w-full h-9 px-3 rounded-lg bg-background/60 border border-border/60 text-sm focus:outline-none focus:border-amber-500/50"
                />
                <input
                  type="password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="New password (min 8 characters)"
                  autoComplete="new-password"
                  className="w-full h-9 px-3 rounded-lg bg-background/60 border border-border/60 text-sm focus:outline-none focus:border-amber-500/50"
                />
                <button
                  onClick={changePassword}
                  disabled={changingPw || !currentPw || !newPw}
                  className="w-full h-9 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  {changingPw ? <Loader2 className="size-3.5 animate-spin" /> : <Lock className="size-3.5" />}
                  Update Password
                </button>
              </div>
              <button className="w-full flex items-center justify-between p-2.5 rounded-lg bg-card/40 border border-border/40 hover:border-amber-500/30 transition-colors text-left">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="size-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium">Authorized Devices</div>
                    <div className="text-[10px] text-muted-foreground">Manage active sessions</div>
                  </div>
                </div>
                <span className="text-xs text-amber-400">Manage →</span>
              </button>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="x-panel rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Bell className="size-4 text-amber-400" /> Notifications
          </h2>
          <div className="space-y-3">
            <Toggle
              icon={Mail}
              label="Email Notifications"
              desc="Deposits, withdrawals, security alerts"
              checked={emailNotif}
              onChange={setEmailNotif}
            />
            <Toggle
              icon={Bell}
              label="Push Notifications"
              desc="Real-time alerts in your browser"
              checked={pushNotif}
              onChange={setPushNotif}
            />
            <Toggle
              icon={Smartphone}
              label="SMS Notifications"
              desc="Critical security alerts via SMS"
              checked={smsNotif}
              onChange={setSmsNotif}
            />
            <Toggle
              icon={AlertTriangle}
              label="Price Alerts"
              desc="Notify when watchlist assets move >5%"
              checked={priceAlerts}
              onChange={setPriceAlerts}
            />
          </div>
        </div>

        {/* Preferences / Region */}
        <div className="x-panel rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Globe className="size-4 text-amber-400" /> Preferences
          </h2>
          <div className="space-y-3">
            <SelectField label="Display Currency" value="USD ($)" options={["USD ($)", "EUR (€)", "GBP (£)", "JPY (¥)"]} />
            <SelectField label="Language" value="English" options={["English", "Español", "Français", "Deutsch", "中文", "日本語"]} />
            <SelectField label="Time Zone" value="UTC+00:00 (London)" options={["UTC+00:00 (London)", "UTC-05:00 (New York)", "UTC+01:00 (Berlin)", "UTC+08:00 (Singapore)"]} />
            <SelectField label="Default Pair" value="BTC/USDT" options={["BTC/USDT", "ETH/USDT", "SOL/USDT", "BNB/USDT"]} />
            <SelectField label="Chart Theme" value="Dark" options={["Dark", "Light", "Midnight Blue"]} />
          </div>
          <div className="mt-4 pt-3 border-t border-border/40">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Danger Zone</div>
            <button className="w-full p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-colors text-sm font-medium text-left flex items-center justify-between">
              <span>Delete Account</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, icon: Icon, badge, success }: { label: string; value: string; icon?: typeof Mail; badge?: boolean; success?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
      <span className="text-xs text-muted-foreground flex items-center gap-1.5">
        {Icon && <Icon className="size-3.5" />}
        {label}
      </span>
      {badge ? (
        <span className="text-xs px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 font-semibold">{value}</span>
      ) : success ? (
        <span className="text-xs px-2 py-0.5 rounded bg-green-500/15 text-green-400 font-semibold flex items-center gap-1">
          <Check className="size-3" /> {value}
        </span>
      ) : (
        <span className="text-sm font-medium tabular">{value}</span>
      )}
    </div>
  );
}

function Toggle({ icon: Icon, label, desc, checked, onChange }: { icon: typeof Mail; label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start gap-3 p-2.5 rounded-lg bg-card/40 border border-border/40">
      <Icon className="size-4 text-muted-foreground mt-0.5" />
      <div className="flex-1">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-[10px] text-muted-foreground">{desc}</div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-6 rounded-full transition-colors shrink-0 ${checked ? "bg-amber-500" : "bg-card border border-border/60"}`}
        aria-pressed={checked}
      >
        <span className={`absolute top-0.5 size-5 rounded-full bg-white transition-transform ${checked ? "translate-x-[18px]" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

function SelectField({ label, value, options }: { label: string; value: string; options: string[] }) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</label>
      <select
        defaultValue={value}
        className="mt-1 w-full h-9 px-3 rounded-lg bg-card/60 border border-border/60 text-sm focus:outline-none focus:border-amber-500/50"
      >
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}
