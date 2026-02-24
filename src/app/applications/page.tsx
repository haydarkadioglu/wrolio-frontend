"use client";
import { useEffect, useState } from "react";
import { listApplications, getStats, updateApplicationStatus } from "@/lib/api";
import { Send, Eye, CalendarCheck, XCircle, Clock, ExternalLink } from "lucide-react";
import { useLang } from "@/lib/LangContext";
import { TranslationKey } from "@/lib/translations";

interface App { id: number; job_title: string; company: string; job_url: string; source: string; status: string; match_score: number; applied_at: string; }
interface Stats { total: number; sent: number; viewed: number; interview: number; rejected: number; }

export default function ApplicationsPage() {
    const { t } = useLang();
    const [apps, setApps] = useState<App[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [filter, setFilter] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const statusConfig: Record<string, { labelKey: TranslationKey; color: string; icon: React.ReactNode }> = {
        sent: { labelKey: "status_sent", color: "var(--blue)", icon: <Send size={13} /> },
        viewed: { labelKey: "status_viewed", color: "var(--yellow)", icon: <Eye size={13} /> },
        interview: { labelKey: "status_interview", color: "var(--green)", icon: <CalendarCheck size={13} /> },
        rejected: { labelKey: "status_rejected", color: "var(--red)", icon: <XCircle size={13} /> },
        pending: { labelKey: "status_pending", color: "var(--muted)", icon: <Clock size={13} /> },
    };

    const load = async () => {
        const [a, s] = await Promise.all([listApplications(), getStats()]);
        setApps(a.data); setStats(s.data); setLoading(false);
    };
    useEffect(() => { load(); }, []);

    const handleStatus = async (id: number, status: string) => {
        await updateApplicationStatus(id, status);
        load();
    };

    const filtered = filter ? apps.filter((a) => a.status === filter) : apps;

    return (
        <div className="fade-in" style={{ maxWidth: 900 }}>
            <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
                <span className="gradient-text">{t("apps_title")}</span>
            </h1>
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 28 }}>{t("apps_subtitle")}</p>

            {stats && (
                <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
                    {Object.entries(statusConfig).map(([key, { labelKey, color }]) => (
                        <button key={key} onClick={() => setFilter(filter === key ? null : key)} className="card"
                            style={{
                                flex: 1, minWidth: 100, cursor: "pointer", padding: "12px 16px", display: "flex", flexDirection: "column", gap: 4,
                                border: filter === key ? `1px solid ${color}` : undefined, background: filter === key ? `${color}11` : undefined,
                            }}>
                            <div style={{ fontSize: 22, fontWeight: 800, color }}>{(stats as unknown as Record<string, number>)[key] ?? 0}</div>
                            <div style={{ fontSize: 11, color: "var(--muted)" }}>{t(labelKey)}</div>
                        </button>
                    ))}
                </div>
            )}

            {loading ? (
                <div style={{ textAlign: "center", color: "var(--muted)", padding: 40 }}>{t("apps_loading")}</div>
            ) : filtered.length === 0 ? (
                <div className="card" style={{ textAlign: "center", color: "var(--muted)", padding: 48 }}>
                    <Send size={32} style={{ marginBottom: 12, opacity: 0.3 }} />
                    <div>{t("apps_no_apps")}</div>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {filtered.map((app) => {
                        const cfg = statusConfig[app.status] || statusConfig.pending;
                        return (
                            <div key={app.id} className="card" style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 20px" }}>
                                {app.match_score > 0 && (
                                    <div className="score-ring" style={{ background: app.match_score >= 80 ? "rgba(16,185,129,0.15)" : "rgba(245,158,11,0.15)", color: app.match_score >= 80 ? "var(--green)" : "var(--yellow)", fontSize: 13 }}>
                                        {Math.round(app.match_score)}
                                    </div>
                                )}
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{app.job_title}</div>
                                    <div style={{ fontSize: 12, color: "var(--muted)" }}>{app.company} · {app.source} · {new Date(app.applied_at).toLocaleDateString()}</div>
                                </div>
                                <select value={app.status} onChange={(e) => handleStatus(app.id, e.target.value)} className="input"
                                    style={{ width: "auto", fontSize: 12, padding: "6px 10px", color: cfg.color, background: `${cfg.color}11`, border: `1px solid ${cfg.color}44` }}>
                                    {Object.entries(statusConfig).map(([k, v]) => (
                                        <option key={k} value={k}>{t(v.labelKey)}</option>
                                    ))}
                                </select>
                                <a href={app.job_url} target="_blank" rel="noopener noreferrer">
                                    <button className="btn btn-ghost" style={{ padding: "7px 11px" }}><ExternalLink size={14} /></button>
                                </a>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
