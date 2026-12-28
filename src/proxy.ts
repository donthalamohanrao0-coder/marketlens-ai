import { NextResponse, type NextRequest } from "next/server";

// Local-only app: refuse requests addressed to any other host name (DNS rebinding).
export function proxy(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").replace(/:\d+$/, "");
  if (!["localhost", "127.0.0.1", "[::1]"].includes(host)) return new NextResponse("Forbidden host", { status: 403 });
  return NextResponse.next();
}
