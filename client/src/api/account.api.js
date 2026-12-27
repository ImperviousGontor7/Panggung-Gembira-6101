import axiosClient from "../lib/http/axiosClient.js";

function unwrapResponse(response) {
  const payload = response?.data ?? response ?? null;
  return payload?.data ?? payload;
}

export async function updateMyProfile(changes) {
  const response = await axiosClient.patch(
    "/account/profile",
    changes,
  );

  return unwrapResponse(response);
}

const accountApi = {
  updateMyProfile,
};

export default accountApi;