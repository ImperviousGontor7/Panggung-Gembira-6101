import axiosClient from "../lib/http/axiosClient.js";

function unwrapResponse(response) {
  const payload = response?.data ?? response ?? null;
  return payload?.data ?? payload;
}

export async function getUsers(params = {}) {
  const response = await axiosClient.get("/users", { params });
  return unwrapResponse(response);
}

export async function getUserById(id) {
  const response = await axiosClient.get(`/users/${encodeURIComponent(id)}`);
  return unwrapResponse(response);
}

export async function updateUser(id, changes) {
  const response = await axiosClient.patch(
    `/users/${encodeURIComponent(id)}`,
    changes,
  );
  return unwrapResponse(response);
}

const userApi = {
  getUsers,
  getUserById,
  updateUser,
};

export default userApi;
