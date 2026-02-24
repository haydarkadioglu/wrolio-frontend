"use client";
import { useEffect, useState } from "react";
import { getSettings, updateSettings, testGeminiConnection } from "@/lib/api";
import { CheckCircle2, AlertCircle, Zap } from "lucide-react";
import { useLang } from "@/lib/LangContext";

interface SettingsData {
    gemini_api_key: string; gemini_model: string;
    user_name: string; user_email: string; user_phone: string;
    job_titles: string; preferred_locations: string; min_match_score: number; auto_apply: boolean;
}

const MODELS = ["gemini-2.0-flash", "gemini-2.0-flash-exp", "gemini-1.5-pro", "gemini-1.5-flash", "gemini-1.0-pro"];

export default function SettingsPage() {
    const { t } = useLang();
    const [data, setData] = useState<SettingsData>({
        gemini_api_key: "", gemini_model: "gemini-2.0-flash",
        user_name: "", user_email: "", user_phone: "",
        job_titles: "", preferred_locations: "", min_match_score: 60, auto_apply: false,
    });
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [testing, setTesting] = useState(false);
    const [testResult, setTestResult] = useState<null | boolean>(null);
    const [modelMode, setModelMode] = useState<"list" | "manual">("list");

    useEffect(() => {
        getSettings().then((r) => {
            if (r.data) {
                setData(r.data);
                if (r.data.gemini_model && !MODELS.includes(r.data.gemini_model)) setModelMode("manual");
            }
        }).catch(() => { });
    }, []);

    const set = (k: keyof SettingsData, v: string | number | boolean) =>
        setData((p) => ({ ...p, [k]: v }));

    const save = async () => {
        setSaving(true); setSaved(false);
        try { await updateSettings(data); setSaved(true); setTimeout(() => setSaved(false), 2500); }
        catch (e) { console.error(e); }
        finally { setSaving(false); }
    };

    const test = async () => {
        setTesting(true); setTestResult(null);
        try { await updateSettings(data); const r = await testGeminiConnection(); setTestResult(r.data?.success ?? false); }
        catch { setTestResult(false); }
        finally { setTesting(false); }
    };

    const field = (label: string, key: keyof SettingsData, type = "text", placeholder = "") => (
        <div>
            <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 6 }}>{label}</label>
            <input className="input" placeholder={placeholder} type={type}
                value={(data as unknown as Record<string, unknown>)[key] as string}
                onChange={(e) => set(key, e.target.value)} />
        </div>
    );

    return (
        <div className="fade-in" style={{ maxWidth: 680 }}>
            <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
                <span className="gradient-text">{t("set_title")}</span>
            </h1>
            <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 28 }}>{t("set_subtitle")}</p>

            {/* Gemini */}
            <div className="card" style={{ marginBottom: 20 }}>
                <h2 style={{ fontWeight: 700, marginBottom: 18, display: "flex", alignItems: "center", gap: 8 }}>
                    <Zap size={18} color="var(--accent)" /> {t("set_gemini_section")}
                </h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div>
                        <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 6 }}>{t("set_api_key")}</label>
                        <input className="input" type="password" placeholder="AIza..." value={data.gemini_api_key} onChange={(e) => set("gemini_api_key", e.target.value)} />
                        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer"
                            style={{ fontSize: 12, color: "var(--accent)", marginTop: 6, display: "block" }}>{t("set_api_key_link")}</a>
                    </div>

                    <div>
                        <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 6 }}>{t("set_model")}</label>
                        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                            {(["list", "manual"] as const).map((m) => (
                                <button key={m} onClick={() => setModelMode(m)} className={`btn ${modelMode === m ? "btn-primary" : "btn-ghost"}`} style={{ fontSize: 12, padding: "6px 14px" }}>
                                    {m === "list" ? t("set_model_list") : t("set_model_manual")}
                                </button>
                            ))}
                        </div>
                        {modelMode === "list" ? (
                            <select className="input" value={data.gemini_model} onChange={(e) => set("gemini_model", e.target.value)}>
                                {MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
                            </select>
                        ) : (
                            <input className="input" value={data.gemini_model} onChange={(e) => set("gemini_model", e.target.value)} placeholder="gemini-2.0-flash-exp" />
                        )}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <button onClick={test} disabled={testing || !data.gemini_api_key} className="btn btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            {testing ? <div className="spin" style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid transparent", borderTop: "2px solid white" }} /> : <Zap size={14} />}
                            {t("set_test_btn")}
                        </button>
                        {testResult === true && <span style={{ color: "var(--green)", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}><CheckCircle2 size={15} />{t("set_test_ok")}</span>}
                        {testResult === false && <span style={{ color: "var(--red)", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}><AlertCircle size={15} />{t("set_test_fail")}</span>}
                    </div>
                </div>
            </div>

            {/* Personal */}
            <div className="card" style={{ marginBottom: 20 }}>
                <h2 style={{ fontWeight: 700, marginBottom: 18 }}>{t("set_personal")}</h2>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                    {field(t("set_name"), "user_name")}
                    {field(t("set_email"), "user_email", "email")}
                    {field(t("set_phone"), "user_phone")}
                </div>
            </div>

            {/* Preferences */}
            <div className="card" style={{ marginBottom: 24 }}>
                <h2 style={{ fontWeight: 700, marginBottom: 18 }}>{t("set_prefs")}</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div>
                        <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 6 }}>{t("set_titles")}</label>
                        <input className="input" placeholder={t("set_titles_placeholder")} value={data.job_titles} onChange={(e) => set("job_titles", e.target.value)} />
                    </div>
                    <div>
                        <label style={{ fontSize: 13, color: "var(--muted)", display: "block", marginBottom: 6 }}>{t("set_locations")}</label>
                        <input className="input" placeholder={t("set_locations_placeholder")} value={data.preferred_locations} onChange={(e) => set("preferred_locations", e.target.value)} />
                    </div>
                    <div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                            <label style={{ fontSize: 13, color: "var(--muted)" }}>{t("set_min_score")}</label>
                            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)" }}>{data.min_match_score}</span>
                        </div>
                        <input type="range" min={40} max={99} value={data.min_match_score} onChange={(e) => set("min_match_score", Number(e.target.value))}
                            style={{ width: "100%", accentColor: "var(--accent)" }} />
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--muted)", marginTop: 6 }}>
                            <span>{t("set_score_left")}</span><span>{t("set_score_right")}</span>
                        </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <input type="checkbox" id="auto" checked={data.auto_apply} onChange={(e) => set("auto_apply", e.target.checked)} style={{ accentColor: "var(--accent)", width: 16, height: 16 }} />
                        <label htmlFor="auto" style={{ fontSize: 13, cursor: "pointer" }}>{t("set_auto_apply")}</label>
                    </div>
                </div>
            </div>

            <button onClick={save} disabled={saving} className="btn btn-primary" style={{ width: "100%", padding: "14px", fontSize: 15 }}>
                {saving ? t("set_saving") : saved ? t("set_saved") : t("set_save")}
            </button>
        </div>
    );
}
