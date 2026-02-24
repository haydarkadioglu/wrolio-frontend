"use client";
import { useEffect, useState, useRef } from "react";
import { getActiveCV, uploadCV } from "@/lib/api";
import { FileText, Upload, CheckCircle2 } from "lucide-react";
import { useLang } from "@/lib/LangContext";

interface CVEntry { skills?: string[]; experience?: unknown[]; education?: unknown[]; strengths?: string[]; }

export default function CVPage() {
    const { t } = useLang();
    const [cv, setCv] = useState<{ filename: string; parsed_data: CVEntry } | null>(null);
    const [loading, setLoading] = useState(false);
    const [dragging, setDragging] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        getActiveCV().then((r) => setCv(r.data)).catch(() => { });
    }, []);

    const handle = async (file: File) => {
        setLoading(true);
        const fd = new FormData(); fd.append("file", file);
        try { const r = await uploadCV(fd); setCv(r.data); } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    return (
        <div className="fade-in" style={{ maxWidth: 760 }}>
            <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
                <span className="gradient-text">{t("cv_title")}</span>
            </h1>
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 28 }}>{t("cv_subtitle")}</p>

            {/* Drop zone */}
            <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handle(f); }}
                onClick={() => fileRef.current?.click()}
                className="card" style={{
                    border: `2px dashed ${dragging ? "var(--accent)" : "var(--border)"}`,
                    textAlign: "center", padding: "48px 32px", cursor: "pointer",
                    transition: "all 0.2s", background: dragging ? "rgba(99,102,241,0.07)" : undefined,
                    marginBottom: 24,
                }}>
                <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) handle(f); }} />
                {loading ? (
                    <div>
                        <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(99,102,241,0.15)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                            <div className="spin" style={{ width: 24, height: 24, borderRadius: "50%", border: "3px solid transparent", borderTop: "3px solid var(--accent)" }} />
                        </div>
                        <div style={{ fontWeight: 600, marginBottom: 6 }}>{t("cv_analyzing")}</div>
                        <div style={{ color: "var(--muted)", fontSize: 13 }}>{t("cv_analyzing_sub")}</div>
                    </div>
                ) : (
                    <div>
                        <Upload size={36} color="var(--muted)" style={{ marginBottom: 14 }} />
                        <div style={{ fontWeight: 600, marginBottom: 6 }}>{t("cv_drop")}</div>
                        <div style={{ color: "var(--muted)", fontSize: 13 }}>{t("cv_drop_sub")}</div>
                    </div>
                )}
            </div>

            {cv && (
                <div>
                    <div className="card" style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
                        <CheckCircle2 size={22} color="var(--green)" />
                        <div>
                            <div style={{ fontWeight: 700 }}>{cv.filename}</div>
                            <div style={{ fontSize: 12, color: "var(--muted)" }}>{t("cv_active")}</div>
                        </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                        {cv.parsed_data?.skills && (
                            <div className="card">
                                <div style={{ fontWeight: 600, marginBottom: 12, color: "var(--accent)" }}>{t("cv_skills")}</div>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                                    {(cv.parsed_data.skills as string[]).map((s) => <span key={s} className="tag">{s}</span>)}
                                </div>
                            </div>
                        )}
                        {cv.parsed_data?.strengths && (
                            <div className="card">
                                <div style={{ fontWeight: 600, marginBottom: 12, color: "var(--green)" }}>{t("cv_strengths")}</div>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                                    {(cv.parsed_data.strengths as string[]).map((s) => <span key={s} className="tag">{s}</span>)}
                                </div>
                            </div>
                        )}
                        {cv.parsed_data?.experience && (
                            <div className="card" style={{ gridColumn: "1 / -1" }}>
                                <div style={{ fontWeight: 600, marginBottom: 12, color: "var(--yellow)" }}>{t("cv_experience")}</div>
                                {(cv.parsed_data.experience as Record<string, string>[]).map((exp, i) => (
                                    <div key={i} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                                        <div style={{ fontWeight: 600 }}>{exp.title}</div>
                                        <div style={{ fontSize: 12, color: "var(--muted)" }}>{exp.company} · {exp.duration}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {cv.parsed_data?.education && (
                            <div className="card" style={{ gridColumn: "1 / -1" }}>
                                <div style={{ fontWeight: 600, marginBottom: 12, color: "#a78bfa" }}>{t("cv_education")}</div>
                                {(cv.parsed_data.education as Record<string, string>[]).map((ed, i) => (
                                    <div key={i} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                                        <div style={{ fontWeight: 600 }}>{ed.institution}</div>
                                        <div style={{ fontSize: 12, color: "var(--muted)" }}>{ed.degree} · {ed.year}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
