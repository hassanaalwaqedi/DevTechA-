// Share system settings only. Corporate credentials must not reach the portal.
export function flowAdminEnvironment(source = process.env) {
  const names = new Set([
    "path", "systemroot", "windir", "comspec", "pathext", "temp", "tmp",
    "userprofile", "appdata", "localappdata", "home", "lang", "tz",
  ]);
  return {
    ...Object.fromEntries(Object.entries(source).filter(([key]) => names.has(key.toLowerCase()))),
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
  };
}
