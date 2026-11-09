// src/components/layout/Sidebar.jsx

import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Cpu,
  Server,
  DollarSign,
  Settings,
  Shield,
  FileText,
  Users,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Brain,
  Menu,
  X,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const mainLinks = [
    { to: "/overview", icon: LayoutDashboard, label: "Overview" },
    { to: "/infra", icon: Server, label: "Infrastructure" },
    { to: "/gpus", icon: Cpu, label: "GPUs" },
    { to: "/savings", icon: DollarSign, label: "Savings" },
    { to: "/optimizer", icon: Brain, label: "Optimizer" },
    { to: "/governance", icon: ShieldCheck, label: "Governance" },
  ];

  const settingsLinks = [
    { to: "/settings/cloud-accounts", icon: Server, label: "Cloud Accounts" },
    { to: "/settings/autopilot", icon: Cpu, label: "Autopilot" },
    { to: "/settings/policies", icon: FileText, label: "Policies" },
    { to: "/settings/safety", icon: Shield, label: "Safety" },
    { to: "/settings/audit", icon: FileText, label: "Audit Logs" },
    { to: "/settings/team", icon: Users, label: "Team" },
    { to: "/settings/billing", icon: CreditCard, label: "Billing" },
  ];

  const linkBase =
    "flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200";
  const activeClass = "bg-primary text-primary-foreground shadow-lg shadow-primary/20";
  const inactiveClass = "text-muted-foreground hover:bg-muted hover:text-foreground";

  const renderLinks = (isMobile = false) => (
    <>
      <nav className="px-3 space-y-1.5">
        {mainLinks.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `${linkBase} ${collapsed && !isMobile ? "justify-center px-0" : ""} ${
                isActive ? activeClass : inactiveClass
              }`
            }
          >
            <Icon size={18} className="shrink-0" />
            {(!collapsed || isMobile) && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className={`${collapsed && !isMobile ? "px-3" : "px-3"} mt-4`}>
        <button
          onClick={() => setSettingsOpen(!settingsOpen)}
          className={`${linkBase} w-full justify-between ${inactiveClass}`}
        >
          <div className="flex items-center gap-3">
            <Settings size={18} className="shrink-0" />
            {(!collapsed || isMobile) && <span>Settings</span>}
          </div>
          {(!collapsed || isMobile) &&
            (settingsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
        </button>

        {settingsOpen && (
          <div className={`mt-2 space-y-1 ${collapsed && !isMobile ? "pl-0" : "pl-3"}`}>
            {settingsLinks.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => isMobile && setMobileOpen(false)}
                className={({ isActive }) =>
                  `${linkBase} ${collapsed && !isMobile ? "justify-center px-0" : ""} ${
                    isActive ? activeClass : inactiveClass
                  }`
                }
              >
                <Icon size={16} className="shrink-0" />
                {(!collapsed || isMobile) && <span>{label}</span>}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* MOBILE TOP BAR */}
      <div className="lg:hidden sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold leading-tight">Autopilot</div>
              <div className="text-[11px] text-muted-foreground">Cloud operation</div>
            </div>
          </div>

          <button
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-card shadow-sm"
            aria-label="Open navigation menu"
          >
            <Menu size={18} />
          </button>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          />

          <aside className="absolute left-0 top-0 h-full w-[85%] max-w-sm bg-card border-r border-border shadow-2xl flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <img src="/icon.png" alt="Autopilot" className="h-10 w-10 object-contain" />
                <div>
                  <div className="font-semibold">Autopilot AI</div>
                  <div className="text-[11px] text-muted-foreground">Navigation</div>
                </div>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-border"
                aria-label="Close navigation menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className="py-4">
              {renderLinks(true)}
            </div>
          </aside>
        </div>
      )}

      {/* DESKTOP SIDEBAR */}
      <aside
        className={`hidden lg:flex ${collapsed ? "w-20" : "w-72"} shrink-0 bg-card border-r border-border flex-col transition-all duration-300 h-screen sticky top-0`}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between gap-3 p-4 border-b border-border">
          {!collapsed ? (
            <div className="flex items-center gap-3">
              <img src="/icon.png" alt="Autopilot" className="h-10 w-10 object-contain" />
              <div>
                <div className="text-lg font-semibold tracking-tight">Autopilot AI</div>
                <div className="text-[11px] text-muted-foreground">Autonomous cloud operation</div>
              </div>
            </div>
          ) : (
            <div className="mx-auto h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
          )}

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-background shadow-sm hover:bg-muted transition"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {renderLinks(false)}
        </div>
      </aside>
    </>
  );
}

