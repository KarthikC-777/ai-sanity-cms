import paths from "./paths.json";
import media from "./media.json";
import {
  ConditionalPropertyCallback,
  CurrentUser,
  SchemaValidationValue,
} from "sanity";

export const PathRefs = (names: string[]) => {
  return paths.filter((p) => names.includes(p.name)).map((p) => p._id);
};

export const MediaRefs = (names: string[]) => {
  return media.filter((p) => names.includes(p.name)).map((p) => p._id);
};

export const Validation = (
  max: number,
  required: boolean,
): SchemaValidationValue => {
  if (max > 0 && required) {
    return (rule: {
      max: (arg0: number) => SchemaValidationValue;
      required: (arg1: boolean) => SchemaValidationValue;
    }) => [rule.max(max), rule.required(required)];
  } else if (max > 0) {
    return (rule: {
      max: (arg0: number) => SchemaValidationValue;
    }): SchemaValidationValue => [rule.max(max)];
  } else if (required) {
    return (rule: {
      required: (arg1: boolean) => SchemaValidationValue;
    }): SchemaValidationValue => [rule.required(required)];
  }
};

interface HideItParams {
  type: string;
  list: string[];
}

export const Hidden = ({
  type,
  list,
}: HideItParams): ConditionalPropertyCallback => {
  return ({ parent }): boolean =>
    type === "path"
      ? PathRefs(list).includes(parent?.path?._ref)
      : type === "media"
        ? !MediaRefs(list).includes(parent?.medium?._ref)
        : type === "type"
          ? !list.includes(parent[type])
          : false;
};

export const DisableByRole = ({
  currentUser,
  roles,
}: {
  currentUser: CurrentUser;
  roles: string[];
}): boolean => {
  return currentUser.roles.some((r) => roles.includes(r.name));
};
