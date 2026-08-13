"use client";

import { Shield, Bell, Lock, Mail, Smartphone, Globe, Eye, Key, Fingerprint, AlertTriangle, Check } from "lucide-react";
import { useState } from "react";
import { userProfile, kycStatus } from "../data";

export function SettingsView() {
  const [twoFA, setTwoFA] = useState(true);
  const [emailNotif, setEmailNotif] = useState(true);
  const [pushNotif, setPushNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(false);
  const [priceAlerts, setPriceAlerts] = useState(true);
  const [hideBalance, setHideBalance] = useState(false);
  const [antiPhishing, setAntiPhishing] = useState(false);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-xs text-muted-foreground mt-1">Manage your account, security, and preferences</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Profile */}
        <div className="x-panel rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Mail className="size-4 text-amber-400" /> Account Profile
          </h2>
          <div className="space-y-3">
            <Field label="Full Name" value={userProfile.name} />
            <Field label="Email Address" value={userProfile.email} />
            <Field label="Country" value={userProfile.country} icon={Globe} />
            <Field label="Member Since" value={userProfile.joined} />
            <Field label="Account Tier" value={userProfile.tier} badge />
            <Field label="KYC Status" value={kycStatus.level} success />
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
              desc="Show a custom code in every email from Brock Exchange"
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
              <button className="w-full flex items-center justify-between p-2.5 rounded-lg bg-card/40 border border-border/40 hover:border-amber-500/30 transition-colors text-left">
                <div className="flex items-center gap-2.5">
                  <Key className="size-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium">Change Password</div>
                    <div className="text-[10px] text-muted-foreground">Last changed 30 days ago</div>
                  </div>
                </div>
                <span className="text-xs text-amber-400">Update →</span>
              </button>
              <button className="w-full flex items-center justify-between p-2.5 rounded-lg bg-card/40 border border-border/40 hover:border-amber-500/30 transition-colors text-left">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="size-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium">Authorized Devices</div>
                    <div className="text-[10px] text-muted-foreground">3 active sessions</div>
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
