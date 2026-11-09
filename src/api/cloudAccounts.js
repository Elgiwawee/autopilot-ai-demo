// src/api/cloudAccounts.js

import api from "./client";

const CLOUD_ACCOUNTS_BASE = "/cloud-accounts/";

export const fetchCloudAccounts = async () => {
  const res = await api.get(CLOUD_ACCOUNTS_BASE);
  return Array.isArray(res.data) ? res.data : res.data?.results || [];
};

export const createCloudAccount = async (data) => {
  const res = await api.post(CLOUD_ACCOUNTS_BASE, data);
  return res.data;
};

export const verifyCloudAccount = async (id, data = {}) => {
  const res = await api.post(`${CLOUD_ACCOUNTS_BASE}${id}/verify/`, data);
  return res.data;
};

export const markCloudAccountDeploymentOpened = async (id) => {
  const res = await api.post(`${CLOUD_ACCOUNTS_BASE}${id}/deployment-opened/`);
  return res.data;
};

export const retryCloudAccountDiscovery = async (id) => {
  const res = await api.post(`${CLOUD_ACCOUNTS_BASE}${id}/discover/`);
  return res.data;
};

export const disableCloudAccount = async (id) => {
  const res = await api.delete(`${CLOUD_ACCOUNTS_BASE}${id}/`);
  return res.data;
};
