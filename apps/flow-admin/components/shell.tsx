"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AudioLines,
  Building2,
  ChevronDown,
  ChevronsUpDown,
  CircleHelp,
  CreditCard,
  House,
  Languages,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings2,
  ShieldCheck,
  Sun,
  Users,
  X,
  ChartNoAxesCombined,
  ScrollText,
  UserRound,
  LockKeyhole,
} from "lucide-react";
import { EMPTY_CAPABILITIES } from "@/lib/integration/adapter";
import {
  createWorkspaceOrganization,
  fetchOrganizationContext,
  fetchWorkspaceBootstrap,
  logoutFlowPortal,
  switchActiveOrganization,
} from "@/lib/integration/bff-adapter";
import type {
  ContractConnectionStatus,
  FlowCapabilities,
  FlowEntitlementSummary,
  FlowIdentity,
  FlowOrganizationPolicy,
  FlowOrganizationSummary,
  FlowRoleOption,
} from "@/lib/integration/types";
import {
  defaultPortalIntegration,
  PortalContext,
  type Locale,
  type PortalIntegrationState,
} from "./context";
import { Button, Modal } from "./ui";

const navigation = [
  { id: "home", path: "/", en: "Home", ar: "الرئيسية", icon: House },
  {
    id: "usage",
    path: "/usage",
    en: "Usage",
    ar: "الاستخدام",
    icon: ChartNoAxesCombined,
  },
  { id: "team", path: "/team", en: "Team", ar: "الفريق", icon: Users },
  {
    id: "audit-logs",
    path: "/audit-logs",
    en: "Audit Logs",
    ar: "سجلات التدقيق",
    icon: ScrollText,
  },
  {
    id: "settings",
    path: "/settings",
    en: "Settings",
    ar: "الإعدادات",
    icon: Settings2,
  },
  {
    id: "billing",
    path: "/billing",
    en: "Billing",
    ar: "الفوترة",
    icon: CreditCard,
  },
  {
    id: "privacy",
    path: "/privacy",
    en: "Privacy",
    ar: "الخصوصية",
    icon: ShieldCheck,
  },
];

export function PortalShell({
  children,
  locale,
  initialTheme,
  initialIdentity = null,
  initialShellMode = "unauthenticated",
  initialAllowedSections = [],
  initialCapabilities = EMPTY_CAPABILITIES,
}: {
  children: ReactNode;
  locale: Locale;
  initialTheme: "light" | "dark";
  initialIdentity?: FlowIdentity | null;
  initialShellMode?: "unauthenticated" | "admin" | "member_only";
  initialAllowedSections?: string[];
  initialCapabilities?: FlowCapabilities;
}) {
  const [theme, setTheme] = useState(initialTheme);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [popover, setPopover] = useState<"organization" | "account" | null>(
    null,
  );
  const [identity, setIdentity] = useState<FlowIdentity | null>(initialIdentity);
  const [status, setStatus] = useState<ContractConnectionStatus>(
    initialIdentity ? "loading" : "disconnected",
  );
  const loadedContextOrgIdRef = useRef<string | null>(null);
  const bootstrappedUserIdRef = useRef<string | null>(null);
  const [teamsEnabled, setTeamsEnabled] = useState(false);
  const [emailDeliveryConfigured, setEmailDeliveryConfigured] = useState(false);
  const [organizations, setOrganizations] = useState<FlowOrganizationSummary[]>(
    [],
  );
  const [activeOrgId, setActiveOrgId] = useState<string | null>(null);
  const [activeOrganization, setActiveOrganization] =
    useState<FlowOrganizationSummary | null>(null);
  const [entitlement, setEntitlement] = useState<FlowEntitlementSummary | null>(
    null,
  );
  const [policy, setPolicy] = useState<FlowOrganizationPolicy | null>(null);
  const [myPermissions, setMyPermissions] = useState<string[]>([]);
  const [capabilities, setCapabilities] =
    useState<FlowCapabilities>(initialCapabilities);
  const [roles, setRoles] = useState<FlowRoleOption[]>([]);
  const [invitableRoles, setInvitableRoles] = useState<string[]>([]);
  const [allowedSections, setAllowedSections] = useState<string[]>(
    initialAllowedSections,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  // Create organization modal state
  const [createOrgOpen, setCreateOrgOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState("");
  const [newOrgSlug, setNewOrgSlug] = useState("");
  const [creatingOrg, setCreatingOrg] = useState(false);
  const [createOrgError, setCreateOrgError] = useState<string | null>(null);

  const pathname = usePathname();
  const router = useRouter();
  const sidebar = useRef<HTMLElement>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const t = useCallback(
    (en: string, ar: string) => (locale === "ar" ? ar : en),
    [locale],
  );

  const orgMatch = pathname.match(/^\/orgs\/([^/]+)(?:\/([^/]+))?$/);
  const activeOrgSlug = orgMatch ? orgMatch[1] : null;
  const normalizedSectionPath = orgMatch
    ? orgMatch[2]
      ? `/${orgMatch[2]}`
      : "/"
    : pathname;
  const current =
    navigation.find((n) => n.path === normalizedSectionPath) || navigation[0];
  const currentLabel =
    pathname === "/access"
      ? t("Account", "الحساب")
      : pathname === "/invitations/accept" || pathname === "/invite/accept"
        ? t("Invitation", "دعوة")
        : t(current.en, current.ar);

  // Sync server-provided identity changes on router.refresh() using value equality
  // so soft navigation never creates a spurious new identity reference or loading deadlock.
  const initialUserId = initialIdentity?.userId ?? null;
  const initialEmail = initialIdentity?.email ?? null;
  const initialDisplayName = initialIdentity?.displayName ?? null;
  const identityUserId = identity?.userId ?? null;

  useEffect(() => {
    if (!initialUserId) {
      bootstrappedUserIdRef.current = null;
      loadedContextOrgIdRef.current = null;
      setIdentity(null);
      setStatus("disconnected");
      setOrganizations([]);
      setActiveOrgId(null);
      setActiveOrganization(null);
      setEntitlement(null);
      setPolicy(null);
      setMyPermissions([]);
      setCapabilities(EMPTY_CAPABILITIES);
      setRoles([]);
      setInvitableRoles([]);
      setErrorMessage(null);
      return;
    }
    setIdentity((prev) => {
      if (
        prev &&
        prev.userId === initialUserId &&
        prev.email === initialEmail &&
        prev.displayName === initialDisplayName
      ) {
        return prev;
      }
      return {
        userId: initialUserId,
        email: initialEmail || "",
        emailVerified: true,
        displayName: initialDisplayName,
      };
    });
  }, [initialUserId, initialEmail, initialDisplayName]);

  // Bootstrap organizations & capabilities once per signed-in user (or manual refreshTick)
  useEffect(() => {
    if (!identityUserId || initialShellMode === "member_only") return;
    const controller = new AbortController();
    let cancelled = false;

    const alreadyLoadedSameUser =
      bootstrappedUserIdRef.current === identityUserId &&
      loadedContextOrgIdRef.current !== null &&
      loadedContextOrgIdRef.current === activeOrgId;
    if (!alreadyLoadedSameUser) {
      setStatus("loading");
    }
    setErrorMessage(null);

    async function loadWorkspace() {
      const boot = await fetchWorkspaceBootstrap(controller.signal);
      if (cancelled) return;
      if (!boot.ok) {
        if (boot.error.code === "UNAUTHENTICATED") {
          bootstrappedUserIdRef.current = null;
          loadedContextOrgIdRef.current = null;
          setIdentity(null);
          setStatus("disconnected");
        } else {
          setStatus("error");
          setErrorMessage(boot.error.message);
        }
        return;
      }

      bootstrappedUserIdRef.current = identityUserId;
      setTeamsEnabled(boot.data.teamsEnabled);
      setEmailDeliveryConfigured(boot.data.emailDeliveryConfigured);
      setOrganizations(boot.data.organizations);

      if (!boot.data.teamsEnabled || boot.data.organizations.length === 0) {
        loadedContextOrgIdRef.current = null;
        setActiveOrgId(null);
        setActiveOrganization(null);
        setEntitlement(null);
        setPolicy(null);
        setMyPermissions([]);
        setCapabilities(EMPTY_CAPABILITIES);
        setRoles([]);
        setInvitableRoles([]);
        setStatus("connected");
        return;
      }

      const bySlug = activeOrgSlug
        ? boot.data.organizations.find((o) => o.slug === activeOrgSlug)
        : null;
      const byCurrent = activeOrgId
        ? boot.data.organizations.find((o) => o.id === activeOrgId)
        : null;
      const byActive = boot.data.organizations.find((o) => o.isActiveContext);
      const chosen =
        bySlug || byCurrent || byActive || boot.data.organizations[0];

      if (chosen.id === activeOrgId && loadedContextOrgIdRef.current === chosen.id) {
        // Context for this org is already loaded; ensure status never strands in "loading".
        setStatus("connected");
      } else {
        setActiveOrgId(chosen.id);
      }
    }

    void loadWorkspace();
    return () => {
      cancelled = true;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identityUserId, refreshTick]);

  // Sync URL org slug switches smoothly without re-bootstrapping the whole workspace
  useEffect(() => {
    if (!activeOrgSlug || organizations.length === 0) return;
    const matched = organizations.find((o) => o.slug === activeOrgSlug);
    if (matched && matched.id !== activeOrgId) {
      setActiveOrgId(matched.id);
    }
  }, [activeOrgSlug, organizations, activeOrgId]);

  // Load authoritative organization context, RBAC roles, entitlements, and policy on org switch
  useEffect(() => {
    if (!identityUserId || !activeOrgId) return;
    const controller = new AbortController();
    let cancelled = false;

    const switchingOrg = loadedContextOrgIdRef.current !== activeOrgId;
    if (switchingOrg) {
      // Immediately clear prior org permissions/roles to prevent cross-tenant flash
      setCapabilities(EMPTY_CAPABILITIES);
      setRoles([]);
      setInvitableRoles([]);
      setMyPermissions([]);
      setEntitlement(null);
      setPolicy(null);
      setStatus("loading");
    }

    async function loadOrgContext(targetOrgId: string) {
      const res = await fetchOrganizationContext(targetOrgId, controller.signal);
      if (cancelled) return;
      if (!res.ok) {
        if (res.error.code === "UNAUTHENTICATED") {
          bootstrappedUserIdRef.current = null;
          loadedContextOrgIdRef.current = null;
          setIdentity(null);
          setStatus("disconnected");
        } else {
          setStatus("error");
          setErrorMessage(res.error.message);
        }
        return;
      }
      loadedContextOrgIdRef.current = targetOrgId;
      setActiveOrganization(res.data.organization);
      setCapabilities(res.data.capabilities);
      setRoles(res.data.roles);
      setInvitableRoles(res.data.invitableRoles);
      setMyPermissions(res.data.myPermissions);
      setAllowedSections(res.data.allowedSections);
      setEntitlement(res.data.entitlement);
      setPolicy(res.data.policy);
      setStatus("connected");
      setErrorMessage(null);
    }

    void loadOrgContext(activeOrgId);
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [identityUserId, activeOrgId, refreshTick]);

  const handleSelectOrganization = useCallback(
    (organizationId: string) => {
      if (!identity) return;
      setPopover(null);
      if (organizationId === activeOrgId) return;
      setActiveOrgId(organizationId);
      void switchActiveOrganization(organizationId);
      const selected = organizations.find((o) => o.id === organizationId);
      if (activeOrgSlug && selected?.slug && selected.slug !== activeOrgSlug) {
        const suffix =
          normalizedSectionPath === "/" ? "" : normalizedSectionPath;
        router.push(`/orgs/${selected.slug}${suffix}`);
      }
    },
    [identity, activeOrgId, organizations, activeOrgSlug, normalizedSectionPath, router],
  );

  async function handleCreateOrganization(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = newOrgName.trim();
    if (trimmedName.length < 2) {
      setCreateOrgError(
        t(
          "Enter an organization name (at least 2 characters).",
          "أدخل اسم المؤسسة (حرفين على الأقل).",
        ),
      );
      return;
    }
    setCreatingOrg(true);
    setCreateOrgError(null);
    const res = await createWorkspaceOrganization({
      name: trimmedName,
      slug: newOrgSlug.trim() || undefined,
      defaultLocale: locale,
    });
    setCreatingOrg(false);
    if (!res.ok) {
      setCreateOrgError(res.error.message);
      return;
    }
    setCreateOrgOpen(false);
    setNewOrgName("");
    setNewOrgSlug("");
    setActiveOrgId(res.data.id);
    setRefreshTick((n) => n + 1);
  }

  async function handleSignOut() {
    setPopover(null);
    await logoutFlowPortal();
    setIdentity(null);
    setStatus("disconnected");
    router.refresh();
  }

  const integration: PortalIntegrationState = {
    ...defaultPortalIntegration,
    status,
    connected: Boolean(identity && status === "connected" && activeOrganization),
    teamsEnabled,
    emailDeliveryConfigured,
    contractVersion: identity ? "1.2.0" : null,
    identity,
    organizations,
    activeOrganization,
    entitlement,
    policy,
    myPermissions,
    capabilities,
    roles,
    invitableRoles,
    allowedSections,
    errorMessage,
    selectOrganization: handleSelectOrganization,
    openCreateOrganization: () => {
      setPopover(null);
      setCreateOrgError(null);
      setCreateOrgOpen(true);
    },
    refreshWorkspace: () => setRefreshTick((n) => n + 1),
    setPolicyLocal: (next) => setPolicy(next),
  };

  useEffect(() => {
    if (!popover) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPopover(null);
        document
          .querySelector<HTMLButtonElement>(`[data-popover="${popover}"]`)
          ?.focus();
      }
    };
    const outside = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".popover-host")) setPopover(null);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("click", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("click", outside);
    };
  }, [popover]);

  useEffect(() => {
    if (!mobileOpen) return;
    const returnFocus = mobileTrigger.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = () =>
      Array.from(
        sidebar.current?.querySelectorAll<HTMLElement>(
          "button:not([disabled]), a[href]",
        ) || [],
      ).filter((n) => n.getClientRects().length);
    focusable()[0]?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
      if (e.key === "Tab") {
        const nodes = focusable();
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    const resize = () => {
      if (window.innerWidth > 900) setMobileOpen(false);
    };
    document.addEventListener("keydown", key);
    window.addEventListener("resize", resize);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", key);
      window.removeEventListener("resize", resize);
      returnFocus?.focus();
    };
  }, [mobileOpen]);

  function setPreference(name: string, value: string) {
    document.cookie = `${name}=${value}; Path=/admin.flow; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  }
  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    setPreference("hirzexa_flow_theme", next);
  }
  function toggleLanguage() {
    const next = locale === "en" ? "ar" : "en";
    setPreference("hirzexa_flow_locale", next);
    setPopover(null);
    router.refresh();
  }

  const isStandaloneMemberView =
    pathname === "/member/welcome" ||
    pathname === "/invitations/accept" ||
    pathname === "/invite/accept" ||
    initialShellMode === "member_only";

  // Permission-aware navigation: authenticated users ONLY see sections permitted by live backend permissions.
  const visibleNavigation = identity
    ? navigation.filter((item) => allowedSections.includes(item.id))
    : navigation;

  if (isStandaloneMemberView) {
    return (
      <PortalContext.Provider value={{ locale, t, integration }}>
        <div
          className="member-standalone-shell"
          dir={locale === "ar" ? "rtl" : "ltr"}
        >
          <a className="skip-link" href="#portal-content">
            {t("Skip to content", "انتقل إلى المحتوى")}
          </a>
          <header className="member-standalone-header">
            <div className="brand" aria-label="HIRZEXA Flow">
              <Image
                src="/admin.flow/brand/hirzexa-mark.svg"
                width={28}
                height={28}
                alt=""
                priority
              />
              <span>
                HIRZEXA <span className="brand-flow">Flow</span>
              </span>
            </div>
            <div className="topbar-actions">
              <button
                className="icon-button"
                onClick={toggleTheme}
                aria-label={t(
                  theme === "light"
                    ? "Switch to dark theme"
                    : "Switch to light theme",
                  theme === "light"
                    ? "التبديل إلى المظهر الداكن"
                    : "التبديل إلى المظهر الفاتح",
                )}
              >
                {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
              </button>
              <button
                className="language-button"
                onClick={toggleLanguage}
                aria-label={
                  locale === "en" ? "التبديل إلى العربية" : "Switch to English"
                }
              >
                <Languages size={18} />
                <span>{locale === "en" ? "العربية" : "EN"}</span>
              </button>
              {identity ? (
                <Button onClick={handleSignOut}>
                  <LogOut size={15} />
                  {t("Sign out", "تسجيل الخروج")}
                </Button>
              ) : null}
            </div>
          </header>
          <main
            id="portal-content"
            className="member-standalone-content"
            tabIndex={-1}
          >
            {children}
          </main>
          <footer className="workspace-footer">
            <span>HIRZEXA Flow</span>
            <span>{t("Workspace membership", "عضوية مساحة العمل")}</span>
          </footer>
        </div>
      </PortalContext.Provider>
    );
  }

  return (
    <PortalContext.Provider value={{ locale, t, integration }}>
      <div
        className={`portal${collapsed ? " is-collapsed" : ""}${mobileOpen ? " is-mobile-open" : ""}`}
        dir={locale === "ar" ? "rtl" : "ltr"}
      >
        <a className="skip-link" href="#portal-content">
          {t("Skip to content", "انتقل إلى المحتوى")}
        </a>
        {mobileOpen ? (
          <div
            className="sidebar-backdrop"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
        ) : null}
        <aside
          ref={sidebar}
          className="sidebar"
          aria-label={t("Workspace navigation", "التنقل في مساحة العمل")}
          role={mobileOpen ? "dialog" : undefined}
          aria-modal={mobileOpen || undefined}
        >
          <div className="brand-row">
            <Link href="/" className="brand" aria-label="HIRZEXA Flow">
              <Image
                src="/admin.flow/brand/hirzexa-mark.svg"
                width={30}
                height={30}
                alt=""
                priority
              />
              <span>
                HIRZEXA <span className="brand-flow">Flow</span>
              </span>
            </Link>
            <button
              className="icon-button mobile-close"
              onClick={() => setMobileOpen(false)}
              aria-label={t("Close navigation", "إغلاق التنقل")}
            >
              <X size={20} />
            </button>
          </div>
          <div className="popover-host organization-host">
            <button
              className="organization-button"
              data-popover="organization"
              aria-expanded={popover === "organization"}
              aria-controls="organization-popover"
              onClick={() =>
                setPopover(popover === "organization" ? null : "organization")
              }
              title={t("Select organization", "اختيار المؤسسة")}
            >
              <span className="organization-icon">
                <Building2 size={20} />
              </span>
              <span className="sidebar-label">
                <strong>
                  {activeOrganization?.name ||
                    t("Your organization", "مؤسستك")}
                </strong>
                <small>
                  {identity
                    ? status === "loading"
                      ? t("Loading…", "جارٍ التحميل…")
                      : activeOrganization?.roleLabel ||
                      t("Create or join a team", "أنشئ فريقًا أو انضم")
                    : t("Not connected", "غير متصلة")}
                </small>
              </span>
              <ChevronsUpDown size={15} className="sidebar-label" />
            </button>
            {popover === "organization" ? (
              <div className="popover" id="organization-popover">
                <strong>{t("Organizations", "المؤسسات")}</strong>
                {!identity ? (
                  <>
                    <p>
                      {t(
                        "Connect your Flow account to see organizations you belong to. Organization selection is not available yet.",
                        "اربط حساب فلو لعرض المؤسسات التي تنتمي إليها. اختيار المؤسسة غير متاح بعد.",
                      )}
                    </p>
                    <a href="/admin.flow/api/auth/login" className="button primary">
                      {t("Sign in with HIRZEXA Flow", "تسجيل الدخول عبر هيرزيكسا فلو")}
                    </a>
                  </>
                ) : organizations.length === 0 ? (
                  <>
                    <p>
                      {t(
                        "Your Flow account does not belong to an organization yet.",
                        "لا ينتمي حساب فلو الخاص بك إلى أي مؤسسة بعد.",
                      )}
                    </p>
                    {teamsEnabled ? (
                      <Button
                        primary
                        onClick={() => integration.openCreateOrganization()}
                      >
                        <Plus size={15} />
                        {t("Create organization", "إنشاء مؤسسة")}
                      </Button>
                    ) : null}
                  </>
                ) : (
                  <>
                    <div
                      className="org-switcher-list"
                      role="listbox"
                      aria-label={t("Organizations", "المؤسسات")}
                    >
                      {organizations.map((org) => (
                        <button
                          key={org.id}
                          type="button"
                          role="option"
                          aria-selected={activeOrgId === org.id}
                          className="org-switcher-item"
                          onClick={() => handleSelectOrganization(org.id)}
                        >
                          <strong>{org.name}</strong>
                          <small>{org.roleLabel}</small>
                        </button>
                      ))}
                    </div>
                    {teamsEnabled ? (
                      <div style={{ marginTop: 10 }}>
                        <Button
                          onClick={() => integration.openCreateOrganization()}
                        >
                          <Plus size={15} />
                          {t("New organization", "مؤسسة جديدة")}
                        </Button>
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            ) : null}
          </div>
          <div className="nav-caption sidebar-label">
            {t("WORKSPACE", "مساحة العمل")}
          </div>
          <nav>
            {visibleNavigation.map(({ path, en, ar, icon: Icon }) => {
              const targetHref = activeOrgSlug
                ? path === "/"
                  ? `/orgs/${activeOrgSlug}`
                  : `/orgs/${activeOrgSlug}${path}`
                : path;
              return (
                <Link
                  key={path}
                  href={targetHref}
                  prefetch={false}
                  aria-current={
                    normalizedSectionPath === path ? "page" : undefined
                  }
                  title={t(en, ar)}
                  onClick={() => {
                    setMobileOpen(false);
                    setPopover(null);
                  }}
                >
                  <Icon size={19} strokeWidth={1.7} />
                  <span className="sidebar-label">{t(en, ar)}</span>
                </Link>
              );
            })}
          </nav>
          <div className="sidebar-bottom">
            <a className="support-link" href="mailto:support@hirzexa.com">
              <CircleHelp size={19} />
              <span className="sidebar-label">
                {t("Help & support", "المساعدة والدعم")}
              </span>
            </a>
            <div className="sidebar-note sidebar-label">
              <AudioLines size={17} />
              <span>
                {t(
                  "One workspace. A clearer flow.",
                  "مساحة واحدة. عمل أكثر سلاسة.",
                )}
              </span>
            </div>
          </div>
        </aside>
        <div className="workspace" inert={mobileOpen || undefined}>
          <header className="topbar">
            <div className="topbar-start">
              <button
                className="icon-button desktop-collapse"
                onClick={() => setCollapsed(!collapsed)}
                aria-expanded={!collapsed}
                aria-label={t(
                  collapsed ? "Expand sidebar" : "Collapse sidebar",
                  collapsed ? "توسيع الشريط الجانبي" : "طي الشريط الجانبي",
                )}
              >
                {collapsed ? (
                  <PanelLeftOpen size={20} />
                ) : (
                  <PanelLeftClose size={20} />
                )}
              </button>
              <button
                ref={mobileTrigger}
                className="icon-button mobile-trigger"
                aria-label={t("Open navigation", "فتح التنقل")}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
              >
                <Menu size={21} />
              </button>
              <div className="breadcrumb">
                <span>{t("Workspace", "مساحة العمل")}</span>
                <span className="breadcrumb-divider">/</span>
                <strong>{currentLabel}</strong>
              </div>
            </div>
            <div className="topbar-actions">
              {status === "error" ? (
                <span className="connection-label is-warn">
                  <span />
                  {t("Sync issue", "مشكلة مزامنة")}
                </span>
              ) : null}
              <button
                className="icon-button"
                onClick={toggleTheme}
                aria-label={t(
                  theme === "light"
                    ? "Switch to dark theme"
                    : "Switch to light theme",
                  theme === "light"
                    ? "التبديل إلى المظهر الداكن"
                    : "التبديل إلى المظهر الفاتح",
                )}
              >
                {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
              </button>
              <button
                className="language-button"
                onClick={toggleLanguage}
                aria-label={
                  locale === "en" ? "التبديل إلى العربية" : "Switch to English"
                }
              >
                <Languages size={18} />
                <span>{locale === "en" ? "العربية" : "EN"}</span>
              </button>
              <div className="popover-host">
                <button
                  className="account-button"
                  data-popover="account"
                  aria-label={t("Account menu", "قائمة الحساب")}
                  aria-expanded={popover === "account"}
                  aria-controls="account-popover"
                  onClick={() =>
                    setPopover(popover === "account" ? null : "account")
                  }
                >
                  <UserRound size={18} />
                  <ChevronDown size={13} />
                </button>
                {popover === "account" ? (
                  <div className="popover account-popover" id="account-popover">
                    <strong>
                      {identity?.displayName || t("Flow account", "حساب فلو")}
                    </strong>
                    <p>
                      {identity
                        ? identity.email
                        : t(
                          "Sign in with your Flow account to manage your organization.",
                          "سجّل الدخول بحساب فلو لإدارة مؤسستك.",
                        )}
                    </p>
                    <Link
                      href="/access"
                      className="button"
                      onClick={() => setPopover(null)}
                    >
                      <LockKeyhole size={15} />
                      {t("Account access", "الوصول إلى الحساب")}
                    </Link>
                    {identity ? (
                      <Button onClick={handleSignOut}>
                        <LogOut size={15} />
                        {t("Sign out", "تسجيل الخروج")}
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          </header>
          <main id="portal-content" className="content" tabIndex={-1}>
            {children}
          </main>
          <footer className="workspace-footer">
            <span>HIRZEXA Flow</span>
            <span>{t("Customer administration", "إدارة العملاء")}</span>
          </footer>
        </div>
      </div>
      {createOrgOpen ? (
        <Modal
          title={t("Create your organization", "أنشئ مؤسستك")}
          onClose={() => {
            setCreateOrgOpen(false);
            setCreateOrgError(null);
          }}
        >
          <p className="modal-description">
            {t(
              "Create a HIRZEXA Flow team workspace. You will become the organization owner.",
              "أنشئ مساحة عمل فريق هيرزيكسا فلو. ستصبح مالك المؤسسة.",
            )}
          </p>
          <form onSubmit={handleCreateOrganization}>
            <label className="field-label" htmlFor="new-org-name">
              {t("Organization name", "اسم المؤسسة")}
            </label>
            <input
              id="new-org-name"
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={newOrgName}
              onChange={(e) => setNewOrgName(e.target.value)}
              placeholder={t("e.g. Acme Studio", "مثال: استوديو أكمي")}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid var(--line)",
                background: "var(--surface)",
                marginBottom: 14,
              }}
            />
            <label className="field-label" htmlFor="new-org-slug">
              {t("Workspace slug (optional)", "معرّف مساحة العمل (اختياري)")}
            </label>
            <input
              id="new-org-slug"
              type="text"
              maxLength={80}
              value={newOrgSlug}
              onChange={(e) => setNewOrgSlug(e.target.value)}
              placeholder={t("e.g. acme-studio", "مثال: acme-studio")}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid var(--line)",
                background: "var(--surface)",
                marginBottom: 12,
              }}
            />
            {createOrgError ? (
              <div className="draft-result" role="alert">
                {createOrgError}
              </div>
            ) : null}
            <div className="modal-actions">
              <Button
                onClick={() => {
                  setCreateOrgOpen(false);
                  setCreateOrgError(null);
                }}
              >
                {t("Cancel", "إلغاء")}
              </Button>
              <Button primary type="submit" disabled={creatingOrg}>
                {creatingOrg
                  ? t("Creating…", "جارٍ الإنشاء…")
                  : t("Create organization", "إنشاء المؤسسة")}
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </PortalContext.Provider>
  );
}
