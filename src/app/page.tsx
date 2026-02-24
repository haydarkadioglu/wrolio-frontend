"use client";
import { useEffect, useState } from "react";
import { getStats, getActiveCV, listJobs } from "@/lib/api";
import { TrendingUp, Send, FileText, Star, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useLang } from "@/lib/LangContext";

interface Stats { total: number; sent: number; viewed: number; interview: number; rejected: number; pending: number; }
interface Job { id: number; title: string; company: string; location: string; match_score: number; source: string; url: string; }
interface CVData { skills?: string[]; }
interface CVProfile { filename: string; parsed_data: CVData; }

export default function DashboardPage() {
  const { t } = useLang();
  const [stats, setStats] = useState<Stats | null>(null);
  const [cv, setCv] = useState<CVProfile | null>(null);
  const [topJobs, setTopJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getStats(), getActiveCV(), listJobs({ min_score: 60, limit: 5 })])
      .then(([s, c, j]) => { setStats(s.data); setCv(c.data); setTopJobs(j.data); })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: t("dash_stat_total"), value: stats?.total ?? 0, icon: Send, color: "#6366f1" },
    { label: t("dash_stat_interview"), value: stats?.interview ?? 0, icon: Star, color: "#10b981" },
    { label: t("dash_stat_viewed"), value: stats?.viewed ?? 0, icon: TrendingUp, color: "#f59e0b" },
    { label: t("dash_stat_rejected"), value: stats?.rejected ?? 0, icon: AlertCircle, color: "#ef4444" },
  ];

  return (
    <div className="fade-in" style={{ maxWidth: 1100 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 6 }}>
          <span className="gradient-text">{t("dash_title")}</span>
        </h1>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>{t("dash_subtitle")}</p>
      </div>

      {!cv && !loading && (
        <div style={{
          background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)",
          borderRadius: 12, padding: "14px 18px", marginBottom: 24,
          display: "flex", alignItems: "center", gap: 10, color: "#f59e0b", fontSize: 14,
        }}>
          <AlertCircle size={18} />
          {t("dash_no_cv")}{" "}
          <Link href="/cv" style={{ color: "#f59e0b", textDecoration: "underline", marginLeft: 4 }}>
            {t("dash_no_cv_link")}
          </Link>
          {t("dash_no_cv_link2")}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: `${color}22`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon size={22} color={color} />
            </div>
            <div>
              <div style={{ fontSize: 26, fontWeight: 800 }}>{loading ? "—" : value}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>{t("dash_top_jobs")}</h2>
            <Link href="/jobs" style={{ fontSize: 13, color: "var(--accent)", textDecoration: "none" }}>
              {t("dash_all_jobs")}
            </Link>
          </div>
          {topJobs.length === 0 && (
            <div style={{ color: "var(--muted)", fontSize: 13, textAlign: "center", padding: "24px 0" }}>
              {t("dash_no_jobs")} <Link href="/jobs" style={{ color: "var(--accent)" }}>{t("dash_search_link")}</Link>
            </div>
          )}
          {topJobs.map((job) => (
            <div key={job.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
              <div className="score-ring" style={{
                background: job.match_score >= 80 ? "rgba(16,185,129,0.15)" : job.match_score >= 60 ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)",
                color: job.match_score >= 80 ? "var(--green)" : job.match_score >= 60 ? "var(--yellow)" : "var(--red)",
              }}>
                {Math.round(job.match_score)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{job.title}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{job.company} · {job.location}</div>
              </div>
              <span className={`badge badge-${job.source === "kariyer.net" ? "blue" : "green"}`}>{job.source}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18 }}>{t("dash_active_cv")}</h2>
          {cv ? (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(99,102,241,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <FileText size={18} color="var(--accent)" />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{cv.filename}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>{t("cv_active")}</div>
                </div>
              </div>
              {cv.parsed_data?.skills && Array.isArray(cv.parsed_data.skills) && (
                <div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>{t("dash_skills")}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {cv.parsed_data.skills.slice(0, 8).map((s) => <span key={s} className="tag">{s}</span>)}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "24px 0", color: "var(--muted)", fontSize: 13 }}>
              <FileText size={32} style={{ marginBottom: 10, opacity: 0.3 }} />
              <div>{t("dash_no_cv_card")}</div>
              <Link href="/cv">
                <button className="btn btn-primary" style={{ marginTop: 14, fontSize: 13 }}>{t("dash_upload_cv")}</button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
