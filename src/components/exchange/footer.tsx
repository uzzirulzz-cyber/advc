"use client";

import { Shield, Lock, Mail, Twitter, Send, Github } from "lucide-react";
import { platformStats } from "./data";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border/60 bg-sidebar/60 backdrop-blur-xl">
      <div className="px-4 md:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-8">
          {/* Brand */}
          <div className="col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="size-7 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                <span className="text-black font-black text-sm">B</span>
              </div>
              <div className="text-sm font-bold tracking-tight">
                BROCK <span className="text-amber-400">EXCHANGE</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-sm">
              Brock Exchange is a next-generation crypto trading platform built for serious traders.
              Institutional-grade charts, instant settlement, and 24/7 live support — all in one terminal.
            </p>
            <div className="mt-4 flex items-center gap-3">
              {[Twitter, Send, Github, Mail].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="size-8 rounded-lg bg-card/60 border border-border/60 flex items-center justify-center text-muted-foreground hover:text-amber-400 hover:border-amber-500/30 transition-colors"
                  aria-label="Social link"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-xs font-semibold mb-3 uppercase tracking-wider">Product</h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Spot Trading</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Binary Options</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Staking</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Mobile App</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">API Access</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-xs font-semibold mb-3 uppercase tracking-wider">Company</h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">About</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Press Kit</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Contact</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-semibold mb-3 uppercase tracking-wider">Legal</h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Cookie Policy</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">AML / KYC</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Compliance</a></li>
            </ul>
          </div>
        </div>

        {/* Security badges */}
        <div className="mt-8 pt-6 border-t border-border/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-green-500/10 border border-green-500/20 text-green-400">
              <Shield className="size-3.5" />
              <span className="text-[10px] font-semibold uppercase tracking-wider">SSL Secured</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Lock className="size-3.5" />
              <span className="text-[10px] font-semibold uppercase tracking-wider">Cold Storage 95%</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-card/60 border border-border/60 text-muted-foreground">
              <span className="text-[10px] font-semibold uppercase tracking-wider">SOC 2 Type II</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-card/60 border border-border/60 text-muted-foreground">
              <span className="text-[10px] font-semibold uppercase tracking-wider">ISO 27001</span>
            </div>
          </div>
          <div className="text-[10px] text-muted-foreground tabular">
            © 2026 Brock Exchange. All rights reserved. Crypto is volatile — trade responsibly.
          </div>
        </div>
      </div>
    </footer>
  );
}
