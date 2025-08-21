/**
 * This is a utility type that serves the pre-bundle script.
 * We named it differently to avoid confusion with the types
 */
export type PreRoleType = {
  rolePermissions: {
    _key: string;
    disableNew: string[];
    role: string;
  }[];
};
