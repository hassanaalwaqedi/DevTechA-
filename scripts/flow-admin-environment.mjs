// Share system settings and Flow portal BFF config only.
// Corporate Supabase, CRM, Resend, and worker credentials must never reach the portal.
export function flowAdminEnvironment(source = process.env) {
  const names = new Set([
    "path",
    "systemroot",
    "windir",
    "comspec",
    "pathext",
    "temp",
    "tmp",
    "userprofile",
    "appdata",
    "localappdata",
    "home",
    "lang",
    "tz",
    "flow_api_base_url",
    "flow_admin_portal_url",
    "flow_portal_session_secret",
    "flow_app_launch_uri",
  ]);
  return {
    ...Object.fromEntries(
      Object.entries(source).filter(([key]) => names.has(key.toLowerCase())),
    ),
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
  };
}
