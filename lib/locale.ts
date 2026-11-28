import { cookies, headers } from "next/headers";

export type Locale = "en" | "ar";

export async function getLocale(): Promise<Locale> {
  const explicitLocale = (await headers()).get("x-flow-locale");
  if (explicitLocale === "ar" || explicitLocale === "en") return explicitLocale;
  return (await cookies()).get("devtech_locale")?.value === "ar" ? "ar" : "en";
}
