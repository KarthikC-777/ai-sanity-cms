export type UserRole = "contributor" | "viewer";

export const RolePermissionMap = {
  viewer: { disableNew: ["taxonomy", "client"] },
  contributor: { disableNew: ["taxonomy"] },
};
