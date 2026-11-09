import api from "./client";

export function forgotPassword(email) {
  return axios.post("/auth/forgot-password/", {
    email,
  });
}

export function resetPassword(uid, token, password) {
  return axios.post("/auth/reset-password/", {
    uid,
    token,
    password,
  });
}