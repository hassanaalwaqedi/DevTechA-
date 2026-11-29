import { NextResponse } from "next/server";

// Reject the internal state-review route before streamed rendering can return 200.
export function middleware() {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse(null, {
      status: 404,
      headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
    });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/states/:path*"] };
