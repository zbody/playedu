import client from "./internal/httpClient";

export function list() {
  return client.get("/api/v1/exam/list", {});
}

export function start(data: any) {
  return client.post("/api/v1/exam/start", data);
}

export function save(data: any) {
  return client.post("/api/v1/exam/save", data);
}

export function submit(data: any) {
  return client.post("/api/v1/exam/submit", data);
}

export function screenSwitch(data: any) {
  return client.post("/api/v1/exam/screen-switch", data);
}

// Admin endpoints
export function adminIndex(params: any) {
  return client.get("/backend/v1/exam/index", params);
}

export function adminCreate(data: any) {
  return client.post("/backend/v1/exam/create", data);
}

export function adminShow(id: number) {
  return client.get("/backend/v1/exam/" + id, {});
}

export function adminUpdate(id: number, data: any) {
  return client.put("/backend/v1/exam/" + id, data);
}

export function adminDestroy(id: number) {
  return client.destroy("/backend/v1/exam/" + id);
}

export function adminUpdateStatus(id: number, status: number) {
  return client.put("/backend/v1/exam/" + id + "/status", { status });
}

export function adminRecords(id: number, params: any) {
  return client.get("/backend/v1/exam/" + id + "/records", params);
}

export function adminRandomPaper(id: number) {
  return client.get("/backend/v1/exam/" + id + "/random-paper", {});
}
