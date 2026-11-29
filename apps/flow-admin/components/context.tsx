"use client";

import { createContext, useContext } from "react";
import {
  disconnectedFlowAdapter,
  EMPTY_CAPABILITIES,
} from "@/lib/integration/adapter";
import type {
  ContractConnectionStatus,
  FlowCapabilities,
  FlowIdentity,
  FlowIntegrationAdapter,
  FlowOrganizationSummary,
  FlowRoleOption,
} from "@/lib/integration/types";

export type Locale = "en" | "ar";

export interface PortalIntegrationState {
  status: ContractConnectionStatus;
  connected: boolean;
  contractVersion: string | null;
  adapter: FlowIntegrationAdapter;
  identity: FlowIdentity | null;
  organizations: FlowOrganizationSummary[];
  activeOrganization: FlowOrganizationSummary | null;
  capabilities: FlowCapabilities;
  roles: FlowRoleOption[];
  selectOrganization: (organizationId: string) => void;
}

export const defaultPortalIntegration: PortalIntegrationState = {
  status: "disconnected",
  connected: false,
  contractVersion: null,
  adapter: disconnectedFlowAdapter,
  identity: null,
  organizations: [],
  activeOrganization: null,
  capabilities: EMPTY_CAPABILITIES,
  roles: [],
  selectOrganization: () => {},
};

export const PortalContext = createContext<{
  locale: Locale;
  t: (en: string, ar: string) => string;
  integration: PortalIntegrationState;
}>({
  locale: "en",
  t: (en) => en,
  integration: defaultPortalIntegration,
});

export const usePortal = () => useContext(PortalContext);
