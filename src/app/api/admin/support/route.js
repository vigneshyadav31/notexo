import { connectAdminDB } from "@/lib/mongodb.js";
import SupportRequest from "@/models/supportRequest.js";

export async function POST(req) {
  await connectAdminDB();

  try {
    const { slug, description, email } = await req.json();

    if (!slug || !description) {
      return new Response(JSON.stringify({ error: "Slug and description are required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const supportRequest = await SupportRequest.create({ slug, description, email });

    return new Response(JSON.stringify({ success: true, data: supportRequest }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
