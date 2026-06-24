import client from "./internal/httpClient";

export function examList(params: any) {
  return client.get("/backend/v1/exam/index", params);
}

export function examCreate(data: any) {
  return client.post("/backend/v1/exam/create", data);
}

export function examDetail(id: number) {
  return client.get("/backend/v1/exam/" + id, {});
}

export function examUpdate(id: number, data: any) {
  return client.put("/backend/v1/exam/" + id, data);
}

export function examDestroy(id: number) {
  return client.destroy("/backend/v1/exam/" + id);
}

export function examUpdateStatus(id: number, status: number) {
  return client.put("/backend/v1/exam/" + id + "/status?status=" + status, {});
}

export function examRandomPaper(id: number) {
  return client.get("/backend/v1/exam/" + id + "/random-paper", {});
}

export function examRecords(id: number, params: any) {
  return client.get("/backend/v1/exam/" + id + "/records", params);
}

export function examStart(data: any) {
  return client.post("/backend/v1/exam-answer/start", data);
}

export function examSaveAnswers(data: any) {
  return client.post("/backend/v1/exam-answer/save", data);
}

export function examSubmit(data: any) {
  return client.post("/backend/v1/exam-answer/submit", data);
}

export function examScreenSwitch(data: any) {
  return client.post("/backend/v1/exam-answer/screen-switch", data);
}

export function examScoreList(examId: number, params: any) {
  return client.get("/backend/v1/exam-score/list", { exam_id: examId, ...params });
}

export function examAnalysis(examId: number) {
  return client.get("/backend/v1/exam-score/analysis/" + examId, {});
}

export function examRecordDetail(recordId: number) {
  return client.get("/backend/v1/exam-score/record-detail/" + recordId, {});
}

export function retakeList(examId: number, params: any) {
  return client.get("/backend/v1/exam-retake/list", { exam_id: examId, ...params });
}

export function retakeCreate(data: any) {
  return client.post("/backend/v1/exam-retake/create", data);
}

export function retakeUpdateStatus(id: number, status: number) {
  return client.put("/backend/v1/exam-retake/" + id + "/status?status=" + status, {});
}

export function retakeDestroy(id: number) {
  return client.destroy("/backend/v1/exam-retake/" + id);
}
