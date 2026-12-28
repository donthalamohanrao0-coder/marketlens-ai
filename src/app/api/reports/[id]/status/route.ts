import { activity } from "@/lib/reports/store";
export const dynamic = "force-dynamic";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const data = activity((await params).id);
  return data ? Response.json(data, { headers: { "cache-control": "no-store" } }) : Response.json({ error: "Report not found" }, { status: 404 });
}
