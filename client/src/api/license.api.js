import axiosClient from "../lib/http/axiosClient.js";

// Backend response envelope:
// { success: true, message: string, data: ... }
function unwrapResponse(response) {
  const payload = response?.data ?? response ?? null;
  return payload?.data ?? payload;
}

export async function getMyLicense() {
  const response = await axiosClient.get("/licenses/me");
  return unwrapResponse(response);
}

export async function activateLicense(code) {
  const response = await axiosClient.post("/licenses/activate", {
    code,
  });
  return unwrapResponse(response);
}

export async function createLicenseCodes(quantity = 500) {
  const response = await axiosClient.post("/licenses/codes", {
    quantity,
  });
  return unwrapResponse(response);
}

const licenseApi = {
  getMyLicense,
  activateLicense,
  createLicenseCodes,
};

export default licenseApi;
