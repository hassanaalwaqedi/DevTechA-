/** Route ownership only; never an authorization decision. */
export function isCorporateAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}
export function isFlowAdminPath(pathname: string) {
  return pathname === "/admin.flow" || pathname.startsWith("/admin.flow/");
}

export function safeCorporateReturnPath(
  raw: string | null | undefined,
): string {
  const value = (raw || "").trim();
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\r\n]/.test(value)
  )
    return "/admin";
  try {
    const url = new URL(value, "https://internal.invalid");
    const decoded = decodeURIComponent(url.pathname);
    // Reject encoded traversal/separators rather than disagreeing with proxy normalization.
    if (
      url.origin !== "https://internal.invalid" ||
      decoded !== url.pathname ||
      !isCorporateAdminPath(url.pathname)
    )
      return "/admin";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/admin";
  }
}
