import { getAdminFeedbackModel } from "@/models/feedback.js";

export async function POST(req) {
  try {
    const Feedback = await getAdminFeedbackModel();

    const body = await req.json();
    const { title, description, email } = body;

    if (!title || !description) {
      return new Response(
        JSON.stringify({ error: "Title and description are required" }),
        { status: 400 }
      );
    }

    const feedback = await Feedback.create({ title, description, email });

    return new Response(
      JSON.stringify({ success: true, data: feedback }),
      { status: 201 }
    );
  } catch (err) {
    console.error("Admin Feedback error:", err);
    return new Response(JSON.stringify({ error: "Server error" }), { status: 500 });
  }
}
