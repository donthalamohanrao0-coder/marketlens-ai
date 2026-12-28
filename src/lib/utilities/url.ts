// Accepts public http(s) websites only. Rejects local, private and credentialed addresses.
export function parsePublicUrl(input: string): URL {
  const raw = input.trim();
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url: URL;
  try { url = new URL(withScheme); } catch { throw new Error("That is not a valid website URL."); }
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Only http and https websites are supported.");
  if (url.username || url.password) throw new Error("URLs containing credentials are not allowed.");
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[");
  if (isIp) throw new Error("Use a public domain name, not an IP address.");
  if (!host.includes(".") || /(^|\.)(localhost|local|internal|lan|home|corp|intranet|arpa)$/.test(host))
    throw new Error("Local and private network addresses are not allowed.");
  return url;
}

export const domainOf = (url: string) => {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
};

export const normalizeUrl = (url: string) => {
  try {
    const u = new URL(url);
    u.hash = "";
    for (const k of [...u.searchParams.keys()]) if (/^(utm_|ref$|gclid|fbclid)/i.test(k)) u.searchParams.delete(k);
    return `${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/+$/, "")}${u.search}`.toLowerCase();
  } catch { return url; }
};
