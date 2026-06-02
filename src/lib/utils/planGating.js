import { PLAN_LIMITS } from "@/lib/constants";

export function isPro(user) {
  if (!user || user.plan !== "pro") return false;
  if (user.planType === "lifetime") return true;
  if (!user.planExpiresAt) return false;
  return new Date(user.planExpiresAt) > new Date();
}

export function hasReachedPrivateNoteLimit(user, currentPrivateNoteCount) {
  if (isPro(user)) return false;
  return currentPrivateNoteCount >= PLAN_LIMITS.FREE_PRIVATE_NOTES;
}

export function hasReachedShareLinkLimit(user, currentLinkCount) {
  if (isPro(user)) return false;
  return currentLinkCount >= PLAN_LIMITS.FREE_SHARE_LINKS_PER_NOTE;
}
