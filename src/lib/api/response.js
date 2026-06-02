import { NextResponse } from "next/server";

/**
 * Standardized API response helpers.
 * Use these in every API route handler — never raw NextResponse.json().
 */

export const ok = (data = {}) =>
  NextResponse.json({ success: true, ...data });

export const created = (data = {}) =>
  NextResponse.json({ success: true, ...data }, { status: 201 });

export const badRequest = (message = "Bad request") =>
  NextResponse.json({ success: false, message }, { status: 400 });

export const unauthorized = (message = "Unauthorized") =>
  NextResponse.json({ success: false, message }, { status: 401 });

export const forbidden = (message = "Forbidden") =>
  NextResponse.json({ success: false, message }, { status: 403 });

export const notFound = (message = "Not found") =>
  NextResponse.json({ success: false, message }, { status: 404 });

export const conflict = (message = "Conflict") =>
  NextResponse.json({ success: false, message }, { status: 409 });

export const gone = (message = "Gone") =>
  NextResponse.json({ success: false, message }, { status: 410 });

export const serverError = (message = "Internal server error") =>
  NextResponse.json({ success: false, message }, { status: 500 });


export const upgradeRequired = (message = "Upgrade required", data = {}) =>
  NextResponse.json(
    { success: false, message, upgradeRequired: true, upgradeUrl: "/pricing", ...data },
    { status: 403 }
  );

export const tooManyRequests = (message = "Too many requests") =>
  NextResponse.json({ success: false, message }, { status: 429 });
