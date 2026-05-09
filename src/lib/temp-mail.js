/**
 * Checks if an email domain is a known disposable/temporary email provider.
 * Uses the disposable-email-domains npm package.
 */

let domains = null;

async function loadDomains() {
  if (domains) return domains;
  try {
    const mod = await import("disposable-email-domains");
    domains = new Set(mod.default || mod);
  } catch {
    // Fallback: small list of common disposable domains
    domains = new Set([
      "mailinator.com",
      "guerrillamail.com",
      "tempmail.com",
      "throwaway.email",
      "yopmail.com",
      "10minutemail.com",
      "trashmail.com",
      "fakeinbox.com",
      "sharklasers.com",
      "guerrillamailblock.com",
      "grr.la",
      "dispostable.com",
      "maildrop.cc",
    ]);
  }
  return domains;
}

export async function isTempEmail(email) {
  if (!email || typeof email !== "string") return false;

  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain) return false;

  const domainSet = await loadDomains();
  return domainSet.has(domain);
}
