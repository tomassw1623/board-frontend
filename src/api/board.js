import { api } from "../api";

export const categories = ["자유", "질문", "정보"];

export function savePost(id, values, image) {
  const body = {
    title: values.title,
    content: values.content,
    category: values.category,
    image,
  };
  return id
    ? api("/posts/" + id, "PUT", { ...body, removeImage: !!values.removeImage })
    : api("/posts", "POST", body);
}

export function saveComment(path, edit, content, parentId) {
  return edit
    ? api("/comments/" + edit.id, "PUT", { content })
    : api(path, "POST", { content, parentId });
}

export function setLike(path, liked) {
  return api(path + "/like", liked ? "PUT" : "DELETE");
}
