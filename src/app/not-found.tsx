import Link from "next/link";
export default function NotFound() {
  return <div className="p-16 text-center"><h1 className="text-xl font-semibold">Report or page not found</h1><Link className="mt-3 inline-block text-accent" href="/reports">Back to all reports</Link></div>;
}
