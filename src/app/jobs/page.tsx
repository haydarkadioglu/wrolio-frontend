"use client";
import { useState } from "react";
import { searchJobs, listJobs, generateCoverLetter, applyToJob } from "@/lib/api";
import {
    Search, MapPin, Building2, ExternalLink, Loader2,
    Sparkles, Send, AlertCircle, ChevronDown, ChevronUp,
} from "lucide-react";
import { useLang } from "@/lib/LangContext";

interface Job {
    id: number; title: string; company: string; location: string;
    url: string; source: string; match_score: number; description: string;
    missing_skills: string[]; salary: string; job_type: string; is_new: boolean;
}

const SOURCES = [
    { key: "kariyer.net", label: "Kariyer.net 🇹🇷" },
    { key: "yenibiris", label: "Yenibiris.com 🇹🇷" },
    { key: "indeed.tr", label: "Indeed TR 🇹🇷" },
    { key: "remotive", label: "Remotive 🌍" },
    { key: "remoteok", label: "RemoteOK 🌍" },
    { key: "workday", label: "Workday 🏢" },
    { key: "adzuna", label: "Adzuna" },
];

export default function JobsPage() {
    const { t } = useLang();
    const [keywords, setKeywords] = useState("");
    const [location, setLocation] = useState("");
    const [sources, setSources] = useState(["kariyer.net", "yenibiris", "remotive", "remoteok"]);
    const [workdayCompany, setWorkdayCompany] = useState("");
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(false);
    const [searching, setSearching] = useState(false);
    const [message, setMessage] = useState("");
    const [expanded, setExpanded] = useState<number | null>(null);
    const [coverLetter, setCoverLetter] = useState<{ [k: number]: string }>({});
    const [generatingLetter, setGeneratingLetter] = useState<number | null>(null);
    const [applying, setApplying] = useState<number | null>(null);
    const [applied, setApplied] = useState<Set<number>>(new Set());

    const toggleSource = (key: string) =>
        setSources((p) => (p.includes(key) ? p.filter((x) => x !== key) : [...p, key]));

    const handleSearch = async () => {
        if (!keywords.trim()) return;
        setSearching(true);
        setMessage("");
        setJobs([]);
        try {
            const res = await searchJobs({ keywords, location, sources, workday_company: workdayCompany });
            setMessage(res.data.message);
            // poll jobs after a short delay for background scoring
            setTimeout(async () => {
                const j = await listJobs({ limit: 50 });
                setJobs(j.data);
                setLoading(false);
            }, 2000);
            setLoading(true);
        } catch (e: unknown) {
            const err = e as { response?: { data?: { detail?: string } } };
            setMessage("Hata: " + (err?.response?.data?.detail || "Bilinmeyen hata"));
            setLoading(false);
        } finally {
            setSearching(false);
        }
    };

    const handleGenerateLetter = async (jobId: number) => {
        setGeneratingLetter(jobId);
        try {
            const res = await generateCoverLetter(jobId);
            setCoverLetter((p) => ({ ...p, [jobId]: res.data.cover_letter }));
        } finally {
            setGeneratingLetter(null);
        }
    };

    const handleApply = async (jobId: number) => {
        setApplying(jobId);
        try {
            await applyToJob(jobId, coverLetter[jobId]);
            setApplied((p) => new Set(p).add(jobId));
        } catch (e: unknown) {
            const err = e as { response?: { data?: { detail?: string } } };
            alert(err?.response?.data?.detail || "Başvuru hatası");
        } finally {
            setApplying(null);
        }
    };

    const scoreColor = (s: number) =>
        s >= 80 ? "var(--green)" : s >= 60 ? "var(--yellow)" : "var(--red)";
    const scoreBg = (s: number) =>
        s >= 80 ? "rgba(16,185,129,0.15)" : s >= 60 ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)";

    return (
        <div className="fade-in" style={{ maxWidth: 1000 }}>
            <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
                <span className="gradient-text">{t("jobs_title")}</span>
            </h1>
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 28 }}>
                {t("jobs_subtitle")}
            </p>

            {/* Search Box */}
            <div className="card" style={{ marginBottom: 24 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                    <div style={{ position: "relative" }}>
                        <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
                        <input
                            className="input"
                            style={{ paddingLeft: 36 }}
                            placeholder={t("jobs_keyword_placeholder")}
                            value={keywords}
                            onChange={(e) => setKeywords(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        />
                    </div>
                    <div style={{ position: "relative" }}>
                        <MapPin size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
                        <input
                            className="input"
                            style={{ paddingLeft: 36 }}
                            placeholder={t("jobs_location_placeholder")}
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                        />
                    </div>
                </div>

                {/* Sources */}
                <div style={{ display: "flex", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
                    {SOURCES.map(({ key, label }) => (
                        <button
                            key={key}
                            onClick={() => toggleSource(key)}
                            className={`btn ${sources.includes(key) ? "btn-primary" : "btn-ghost"}`}
                            style={{ fontSize: 12, padding: "6px 14px" }}
                        >
                            {label}
                        </button>
                    ))}
                    {sources.includes("workday") && (
                        <input
                            className="input"
                            style={{ maxWidth: 200, fontSize: 12 }}
                            placeholder={t("jobs_workday_placeholder")}
                            value={workdayCompany}
                            onChange={(e) => setWorkdayCompany(e.target.value)}
                        />
                    )}
                </div>

                <button
                    className="btn btn-primary"
                    onClick={handleSearch}
                    disabled={searching || !keywords.trim()}
                    style={{ width: "100%" }}
                >
                    {searching ? <Loader2 size={16} className="spinner" /> : <Search size={16} />}
                    {searching ? t("jobs_btn_searching") : t("jobs_btn_search")}
                </button>
            </div>

            {/* Message */}
            {message && (
                <div style={{
                    background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.25)",
                    borderRadius: 10, padding: "10px 14px", fontSize: 13, color: "var(--accent)", marginBottom: 16,
                    display: "flex", alignItems: "center", gap: 8,
                }}>
                    {loading ? <Loader2 size={14} className="spinner" /> : <AlertCircle size={14} />}
                    {message}
                </div>
            )}

            {/* Job Cards */}
            {jobs.map((job) => (
                <div key={job.id} className="card" style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                        {/* Score */}
                        {job.match_score > 0 && (
                            <div className="score-ring" style={{ background: scoreBg(job.match_score), color: scoreColor(job.match_score) }}>
                                {Math.round(job.match_score)}
                            </div>
                        )}
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                                <h3 style={{ fontWeight: 700, fontSize: 15 }}>{job.title}</h3>
                                {job.is_new && <span className="badge badge-green">{t("jobs_new")}</span>}
                                <span className={`badge badge-${job.source === "kariyer.net" ? "blue" : job.source === "workday" ? "yellow" : "gray"}`}>
                                    {job.source}
                                </span>
                            </div>
                            <div style={{ display: "flex", gap: 14, color: "var(--muted)", fontSize: 13, marginBottom: 8 }}>
                                <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Building2 size={13} /> {job.company || "—"}</span>
                                <span style={{ display: "flex", alignItems: "center", gap: 4 }}><MapPin size={13} /> {job.location || "—"}</span>
                                {job.salary && <span>💰 {job.salary}</span>}
                            </div>
                            {job.missing_skills?.length > 0 && (
                                <div style={{ marginBottom: 8 }}>
                                    <span style={{ fontSize: 11, color: "var(--muted)", marginRight: 6 }}>{t("jobs_missing")}</span>
                                    {job.missing_skills.slice(0, 4).map((sk) => (
                                        <span key={sk} className="tag tag-red" style={{ marginRight: 4 }}>{sk}</span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                            <a href={job.url} target="_blank" rel="noopener noreferrer">
                                <button className="btn btn-ghost" style={{ padding: "8px 12px" }}>
                                    <ExternalLink size={14} />
                                </button>
                            </a>
                            <button
                                className="btn btn-ghost"
                                style={{ padding: "8px 12px" }}
                                onClick={() => setExpanded(expanded === job.id ? null : job.id)}
                            >
                                {expanded === job.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>
                        </div>
                    </div>

                    {/* Expanded */}
                    {expanded === job.id && (
                        <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
                            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                                <button
                                    className="btn btn-secondary"
                                    style={{ fontSize: 13 }}
                                    onClick={() => handleGenerateLetter(job.id)}
                                    disabled={generatingLetter === job.id}
                                >
                                    {generatingLetter === job.id
                                        ? <Loader2 size={14} className="spinner" />
                                        : <Sparkles size={14} />}
                                    Kapak Mektubu Oluştur
                                </button>
                                <button
                                    className="btn btn-primary"
                                    style={{ fontSize: 13 }}
                                    onClick={() => handleApply(job.id)}
                                    disabled={applying === job.id || applied.has(job.id)}
                                >
                                    {applying === job.id ? <Loader2 size={14} className="spinner" /> : <Send size={14} />}
                                    {applied.has(job.id) ? t("jobs_applied") : t("jobs_apply")}
                                </button>
                            </div>
                            {coverLetter[job.id] && (
                                <div>
                                    <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)", marginBottom: 8 }}>
                                        {t("jobs_cover_label")}
                                    </div>
                                    <textarea
                                        className="input"
                                        rows={8}
                                        value={coverLetter[job.id]}
                                        onChange={(e) => setCoverLetter((p) => ({ ...p, [job.id]: e.target.value }))}
                                        style={{ resize: "vertical", lineHeight: 1.7, fontSize: 13 }}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
