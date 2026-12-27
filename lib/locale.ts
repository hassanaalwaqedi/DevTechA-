import { headers } from "next/headers";

export type Locale = "en" | "ar";

export async function getLocale(): Promise<Locale> {
  const explicitLocale = (await headers()).get("x-flow-locale");
  return explicitLocale === "ar" ? "ar" : "en";
}
