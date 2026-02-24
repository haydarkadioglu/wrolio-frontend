import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
});

// Settings
export const getSettings = () => api.get("/settings/");
export const updateSettings = (data: object) => api.put("/settings/", data);
export const testGemini = () => api.post("/settings/test-gemini");
export const testGeminiConnection = testGemini;

// CV
export const uploadCV = (formData: FormData) =>
  api.post("/cv/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
export const getActiveCV = () => api.get("/cv/active");

// Jobs
export const searchJobs = (data: object) => api.post("/jobs/search", data);
export const listJobs = (params?: object) => api.get("/jobs/list", { params });
export const generateCoverLetter = (jobId: number) =>
  api.post(`/jobs/${jobId}/cover-letter`);

// Applications
export const applyToJob = (jobId: number, coverLetter?: string) =>
  api.post("/applications/apply", {
    job_id: jobId,
    cover_letter: coverLetter,
  });
export const listApplications = (params?: object) =>
  api.get("/applications/list", { params });
export const getStats = () => api.get("/applications/stats");
export const updateApplicationStatus = (id: number, status: string, notes?: string) =>
  api.put(`/applications/${id}/status`, { status, notes });
