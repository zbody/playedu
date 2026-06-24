import client from "./internal/httpClient";

export function list(params: any) {
  return client.get("/backend/v1/announcement/index", params);
}

export function create(
  title: string,
  content: string,
  isShow: number
) {
  return client.post("/backend/v1/announcement/create", {
    title,
    content,
    is_show: isShow,
  });
}

export function detail(id: number) {
  return client.get("/backend/v1/announcement/" + id, {});
}

export function update(
  id: number,
  title: string,
  content: string,
  isShow: number
) {
  return client.put("/backend/v1/announcement/" + id, {
    title,
    content,
    is_show: isShow,
  });
}

export function destroy(id: number) {
  return client.destroy("/backend/v1/announcement/" + id);
}
