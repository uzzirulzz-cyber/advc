"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  TrendingUp,
  TrendingDown,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Shield,
  Settings as SettingsIcon,
  Sparkles,
  Check,
  CheckCheck,
} from "lucide-react";
import { notifications as seedNotifications, type NotificationItem } from "./data";
import { useState } from "react";

interface NotificationsPanelProps {
  open: boolean;
  onClose: () => void;
}

export function NotificationsPanel({ open, onClose }: NotificationsPanelProps) {
  const [items, setItems] = useState<NotificationItem[]>(seedNotifications);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const filtered = filter === "all" ? items : items.filter((n) => !n.read);
  const unreadCount = items.filter((n) => !n.read).length;

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markRead = (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-background border-l border-border/60 flex flex-col"
          >
            {/* Header */}
            <div className="h-14 px-4 border-b border-border/60 flex items-center gap-3 bg-sidebar">
              <Bell className="size-5 text-amber-400" />
              <div className="flex-1">
                <div className="text-sm font-semibold">Notifications</div>
                <div className="text-[10px] text-muted-foreground">
                  {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
                </div>
              </div>
              <button
                onClick={markAllRead}
                className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1"
              >
                <CheckCheck className="size-3.5" />
                Mark all read
              </button>
              <button onClick={onClose} className="p-2 rounded hover:bg-accent/40">
                <X className="size-4" />
              </button>
            </div>

            {/* Filter */}
            <div className="px-3 py-2 border-b border-border/60 flex gap-1">
              {(["all", "unread"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors ${
                    filter === f ? "bg-amber-500/15 text-amber-400" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto x-scroll p-2 space-y-1">
              {filtered.map((n) => {
                const Icon = getIcon(n.type);
                const colorClass = getColor(n.type);
                return (
                  <button
                    key={n.id}
                    onClick={() => markRead(n.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      n.read
                        ? "bg-card/30 border-border/30"
                        : "bg-amber-500/5 border-amber-500/20 hover:bg-amber-500/10"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${colorClass}`}>
                        <Icon className="size-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-sm font-medium truncate">{n.title}</div>
                          {!n.read && <span className="size-2 rounded-full bg-amber-400 shrink-0" />}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">{n.body}</div>
                        <div className="text-[10px] text-muted-foreground mt-1">{n.time}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <div className="text-center py-12 text-sm text-muted-foreground">
                  <Bell className="size-8 mx-auto mb-2 opacity-40" />
                  No notifications.
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-border/60 flex items-center justify-between">
              <button className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1.5">
                <SettingsIcon className="size-3.5" />
                Notification settings
              </button>
              <span className="text-[10px] text-muted-foreground">{items.length} total</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function getIcon(type: NotificationItem["type"]) {
  switch (type) {
    case "deposit": return ArrowDownRight;
    case "withdraw": return ArrowUpRight;
    case "trade": return TrendingUp;
    case "binary": return TrendingUp;
    case "kyc": return Shield;
    case "price": return Sparkles;
    case "system": return SettingsIcon;
    default: return Bell;
  }
}

function getColor(type: NotificationItem["type"]) {
  switch (type) {
    case "deposit": return "bg-green-500/15 text-green-400";
    case "withdraw": return "bg-blue-500/15 text-blue-400";
    case "trade": return "bg-amber-500/15 text-amber-400";
    case "binary": return "bg-amber-500/15 text-amber-400";
    case "kyc": return "bg-green-500/15 text-green-400";
    case "price": return "bg-cyan-500/15 text-cyan-400";
    case "system": return "bg-card text-muted-foreground";
    default: return "bg-card text-muted-foreground";
  }
}
