import { cookies } from "next/headers";

export async function getPreferences() {
  const jar = await cookies();
  return {
    locale:
      jar.get("hirzexa_flow_locale")?.value === "ar"
        ? ("ar" as const)
        : ("en" as const),
    theme:
      jar.get("hirzexa_flow_theme")?.value === "dark"
        ? ("dark" as const)
        : ("light" as const),
  };
}
