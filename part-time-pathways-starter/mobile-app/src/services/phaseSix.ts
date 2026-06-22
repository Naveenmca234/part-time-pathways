import { api } from "./api";

export async function getDemoPackage() {
  const { data } = await api.get("/production/demo-package");
  return data.demo;
}

export async function demoLogin(role: "WORKER" | "WORK_GIVER" | "ADMIN") {
  const { data } = await api.post(`/auth/demo-login/${role}`);
  return data;
}

export async function getNotificationCenter() {
  const { data } = await api.get("/notifications");
  return data;
}

export async function saveJobFilter(payload: any) {
  const { data } = await api.post("/production/saved-filters", payload);
  return data.filter;
}

export async function getMyCalendar() {
  const { data } = await api.get("/production/calendar");
  return data.events;
}

export async function getMyPerformance() {
  const { data } = await api.get("/production/performance/me");
  return data.performance;
}

export async function getReplacementWorkers(jobId: string) {
  const { data } = await api.get(`/production/replacement-workers/${jobId}`);
  return data.suggestions;
}

export function getAdminSummaryReportUrl() {
  return `${api.defaults.baseURL}/admin/reports/summary.pdf`;
}
