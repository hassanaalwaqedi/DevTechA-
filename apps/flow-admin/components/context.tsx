"use client";

import { createContext, useContext } from "react";

export type Locale = "en" | "ar";
export const PortalContext = createContext<{
  locale: Locale;
  t: (en: string, ar: string) => string;
}>({ locale: "en", t: (en) => en });
export const usePortal = () => useContext(PortalContext);
