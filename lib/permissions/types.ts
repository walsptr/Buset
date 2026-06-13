export type PermissionEffect = "allow" | "deny";

export type PermissionStatement = {
  effect: PermissionEffect;
  actions: string[];
  resources: string[];
};

export type NormalizedPolicyDocument = {
  statements: PermissionStatement[];
};

export type DashboardPermissionPrincipal = {
  type: "dashboard_user";
  id: string;
  email: string;
  username: string;
  isActive: boolean;
};

export type ServiceAccountPermissionPrincipal = {
  type: "service_account";
  id: string;
  name: string;
  accessKey?: string;
  isActive: boolean;
};

export type PermissionPrincipal =
  | DashboardPermissionPrincipal
  | ServiceAccountPermissionPrincipal;

export type PermissionCheckInput = {
  action: string;
  resource: string;
};

export type PermissionEvaluationResult = {
  allowed: boolean;
  matchedEffect?: PermissionEffect;
  matchedStatement?: PermissionStatement;
};
