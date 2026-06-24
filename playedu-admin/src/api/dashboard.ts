import client from "./internal/httpClient";

export function dashboardList() {
  return client.get("/backend/v1/dashboard/index", {});
}

export function trend(days: number = 7) {
  return client.get("/backend/v1/statistics/trend", { days });
}

export function courseCompletion() {
  return client.get("/backend/v1/statistics/course-completion", {});
}

export function departmentRanking() {
  return client.get("/backend/v1/statistics/department-ranking", {});
}

export function exportUsers(params?: { mode?: "page" | "all" | "selected"; ids?: number[] }) {
  const searchParams = new URLSearchParams();
  if (params?.mode) searchParams.append("mode", params.mode);
  if (params?.ids && params.ids.length > 0) searchParams.append("ids", params.ids.join(","));
  const url = "/backend/v1/export/users" + (searchParams.toString() ? "?" + searchParams.toString() : "");
  client.download(url, "学员列表.xlsx");
}

export function exportCourseProgress(courseId: number = 0) {
  client.download("/backend/v1/export/course-progress?course_id=" + courseId, "课程进度.xlsx");
}

export function exportAdminLogs() {
  client.download("/backend/v1/export/admin-logs", "操作日志.xlsx");
}

export function exportResources(type: string = "", categoryId: number = 0) {
  const params = new URLSearchParams();
  if (type) params.append("type", type);
  if (categoryId > 0) params.append("category_id", String(categoryId));
  client.download("/backend/v1/export/resources?" + params.toString(), type + "资源列表.xlsx");
}

export function exportDepartments() {
  client.download("/backend/v1/export/departments", "部门列表.xlsx");
}

export function exportResourceCategories() {
  client.download("/backend/v1/export/resource-categories", "素材分类列表.xlsx");
}
