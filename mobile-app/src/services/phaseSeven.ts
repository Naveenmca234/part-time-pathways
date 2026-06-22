import { api } from "./api";

export const phaseSevenApi = {
  readiness: async () => (await api.get("/devops/readiness")).data,
  deploymentChecklist: async () => (await api.get("/devops/deployment-checklist")).data,
  notificationList: async () => (await api.get("/notifications")).data,
  unreadChatCount: async () => (await api.get("/chat/unread-count")).data,
  storageConfig: async () => (await api.get("/uploads/config")).data,
  registerDemoUpload: async () =>
    (await api.post("/uploads/assets", {
      purpose: "WORK_PROOF",
      fileName: "mobile-demo-proof.jpg",
      fileType: "image/jpeg",
      url: "local-demo://mobile-proof.jpg",
      latitude: 13.0827,
      longitude: 80.2707,
      geoTagText: "Mobile demo proof upload metadata"
    })).data
};
