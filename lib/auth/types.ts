export type AuthFieldName = "email" | "password" | "fullName" | "username";

export type AuthActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<Record<AuthFieldName, string>>;
};

export type DashboardUser = {
  id: string;
  authUserId: string | null;
  authProvider: "local" | "supabase";
  email: string;
  username: string;
  fullName: string | null;
  avatarUrl: string | null;
  isActive: boolean;
};
