"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard, Search, FileText, Send, Settings, Briefcase,
} from "lucide-react";
import { useLang } from "@/lib/LangContext";

export default function Sidebar() {
    const path = usePathname();
    const { lang, setLang, t } = useLang();

    const navItems = [
        { href: "/", icon: LayoutDashboard, label: t("nav_dashboard") },
        { href: "/jobs", icon: Search, label: t("nav_jobs") },
        { href: "/applications", icon: Send, label: t("nav_applications") },
        { href: "/cv", icon: FileText, label: t("nav_cv") },
        { href: "/settings", icon: Settings, label: t("nav_settings") },
    ];

    return (
        <aside
            style={{
                width: 240, minHeight: "100vh",
                background: "var(--surface)", borderRight: "1px solid var(--border)",
                display: "flex", flexDirection: "column", padding: "24px 16px", gap: 4,
                position: "sticky", top: 0,
            }}
        >
            {/* Logo */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 8px 24px" }}>
                <div style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                    <Briefcase size={18} color="white" />
                </div>
                <div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: "var(--text)" }}>Wrolio</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>{t("app_subtitle")}</div>
                </div>
            </div>

            {/* Nav */}
            <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {navItems.map(({ href, icon: Icon, label }) => (
                    <Link key={href} href={href} className={`nav-item ${path === href ? "active" : ""}`}>
                        <Icon size={17} />
                        {label}
                    </Link>
                ))}
            </nav>

            {/* Footer */}
            <div style={{ marginTop: "auto", paddingTop: 16, borderTop: "1px solid var(--border)" }}>
                {/* Language toggle */}
                <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                    {(["tr", "en"] as const).map((l) => (
                        <button
                            key={l}
                            onClick={() => setLang(l)}
                            style={{
                                flex: 1, padding: "6px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                                cursor: "pointer", border: "none", transition: "all 0.18s",
                                background: lang === l ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "var(--surface2)",
                                color: lang === l ? "white" : "var(--muted)",
                            }}
                        >
                            {l === "tr" ? "🇹🇷 TR" : "🇬🇧 EN"}
                        </button>
                    ))}
                </div>
                <div style={{ fontSize: 11, color: "var(--muted)", lineHeight: 1.6 }}>
                    v1.0.0 · Gemini AI
                </div>
            </div>
        </aside>
    );
}
