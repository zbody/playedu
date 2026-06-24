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
