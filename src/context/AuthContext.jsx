// src/context/AuthContext.jsx
//
// DEMO BUILD: auto-authenticates with a demo user so the product can be
// opened straight into the dashboard for a pitch video — no login screen
// required. Swap back to the real implementation to reconnect to the
// live backend (see api/client.js for the same note).

import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const DEMO_USER = {
  email: "jordan@nimbusanalytics.io",
  organizations: [
    { id: "org_1", name: "Nimbus Analytics", region: "us-east-1", role: "OWNER" },
    { id: "org_2", name: "Vertex Robotics", region: "us-central1", role: "ADMIN" },
    { id: "org_3", name: "Halcyon Biotech", region: "eu-west-1", role: "VIEWER" },
  ],
};

export function AuthProvider({ children }) {
  const [user] = useState(DEMO_USER);
  const [token] = useState("demo-token");

  async function login() {
    return true;
  }

  function logout() {
    // No-op in the demo build — there is nothing to log out of.
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        loading: false,
        isAuthenticated: true,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
