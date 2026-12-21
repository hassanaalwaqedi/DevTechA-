"use client";

import { createContext, useContext } from "react";
import {
  disconnectedFlowAdapter,
  EMPTY_CAPABILITIES,
} from "@/lib/integration/adapter";
import type {
  ContractConnectionStatus,
  FlowCapabilities,
  FlowEntitlementSummary,
  FlowIdentity,
  FlowIntegrationAdapter,
  FlowOrganizationPolicy,
  FlowOrganizationSummary,
  FlowRoleOption,
} from "@/lib/integration/types";

export type Locale = "en" | "ar";

export interface PortalIntegrationState {
  status: ContractConnectionStatus;
  connected: boolean;
  teamsEnabled: boolean;
  emailDeliveryConfigured: boolean;
  contractVersion: string | null;
  adapter: FlowIntegrationAdapter;
  identity: FlowIdentity | null;
  organizations: FlowOrganizationSummary[];
  activeOrganization: FlowOrganizationSummary | null;
  entitlement: FlowEntitlementSummary | null;
  policy: FlowOrganizationPolicy | null;
  myPermissions: string[];
  capabilities: FlowCapabilities;
  roles: FlowRoleOption[];
  invitableRoles: string[];
  allowedSections: string[];
  errorMessage: string | null;
  selectOrganization: (organizationId: string) => void;
  openCreateOrganization: () => void;
  refreshWorkspace: () => void;
  setPolicyLocal: (policy: FlowOrganizationPolicy) => void;
}

export const defaultPortalIntegration: PortalIntegrationState = {
  status: "disconnected",
  connected: false,
  teamsEnabled: false,
  emailDeliveryConfigured: false,
  contractVersion: null,
  adapter: disconnectedFlowAdapter,
  identity: null,
  organizations: [],
  activeOrganization: null,
  entitlement: null,
  policy: null,
  myPermissions: [],
  capabilities: EMPTY_CAPABILITIES,
  roles: [],
  invitableRoles: [],
  allowedSections: [],
  errorMessage: null,
  selectOrganization: () => {},
  openCreateOrganization: () => {},
  refreshWorkspace: () => {},
  setPolicyLocal: () => {},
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
