import mongoose from "mongoose";

export const isValidObjectId = (id) =>
  typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

export const isValidPermission = (p) => ["view", "edit"].includes(p);

export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());

export const isValidSlug = (slug) =>
  typeof slug === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(slug);

export const isValidUsername = (username) =>
  typeof username === "string" && /^[a-zA-Z0-9_]{3,30}$/.test(username);

export const isNonEmptyString = (value, maxLength = 10000) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;
