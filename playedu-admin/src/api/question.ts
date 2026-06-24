import client from "./internal/httpClient";

// ========== 分类管理 ==========
export function categoryList() {
  return client.get("/backend/v1/question-category/index", {});
}

export function categoryCreate(name: string, sort: number, parentId: number) {
  return client.post("/backend/v1/question-category/create", { name, sort, parent_id: parentId });
}

export function categoryDetail(id: number) {
  return client.get("/backend/v1/question-category/" + id, {});
}

export function categoryUpdate(id: number, name: string, sort: number, parentId: number) {
  return client.put("/backend/v1/question-category/" + id, { name, sort, parent_id: parentId });
}

export function categoryDestroy(id: number) {
  return client.destroy("/backend/v1/question-category/" + id);
}

// ========== 题目管理 ==========
export function questionList(params: any) {
  return client.get("/backend/v1/question/index", params);
}

export function questionCreate(data: any) {
  return client.post("/backend/v1/question/create", data);
}

export function questionDetail(id: number) {
  return client.get("/backend/v1/question/" + id, {});
}

export function questionUpdate(id: number, data: any) {
  return client.put("/backend/v1/question/" + id, data);
}

export function questionDestroy(id: number) {
  return client.destroy("/backend/v1/question/" + id);
}

export function questionImport(file: File, categoryId: number) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("category_id", String(categoryId));
  return client.axios.post("/backend/v1/question/import", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}
