/**
 * Strip sensitive fields from a Mongoose document before sending as response.
 * Always use this when returning user or note objects.
 */
export function sanitizeUser(user) {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.passwordHash;
  delete obj.otpHash;
  delete obj.otpExpiresAt;
  delete obj.resetTokenHash;
  delete obj.resetTokenExpiresAt;
  delete obj.__v;
  return obj;
}

export function sanitizeNote(note) {
  const obj = note.toObject ? note.toObject() : { ...note };
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
}

export function sanitizeShareLink(link) {
  const obj = link.toObject ? link.toObject() : { ...link };
  delete obj.__v;
  return obj;
}
