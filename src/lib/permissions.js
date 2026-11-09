export function organizationRole(organization) {
  return String(organization?.role || "").toUpperCase();
}

export function canManageOrganization(organization) {
  return ["OWNER", "ADMIN"].includes(organizationRole(organization));
}
