import { RolePermissionMap, UserRole } from "../../../role-permissions.const";

export const disableByRole = (
  roles: UserRole[],
  fieldName: string,
  action: "disableNew",
): boolean => {
  return !roles.some((role) => {
    const rolePermissions = RolePermissionMap[role];
    return rolePermissions?.[action]?.includes(fieldName);
  });
};
