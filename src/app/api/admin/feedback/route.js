import { connectAdminDB } from "@/lib/mongodb.js";
import Feedback from "@/models/feedback.js";

export async function POST(req) {
  await connectAdminDB();

  try {
    const body = await req.json();
    const { title, description, email } = body;

    if (!title || !description) {
      return new Response(
        JSON.stringify({ error: "Title and description are required" }),
        { status: 400 }
      );
    }

    const feedback = await Feedback.create({ title, description, email });
    return new Response(JSON.stringify({ success: true, data: feedback }), { status: 201 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Server error" }), { status: 500 });
  }
}
