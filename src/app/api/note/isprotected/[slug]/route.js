import { connectDB } from "@/lib/mongodb";
import Note from "@/models/note";

export const GET = async (request, routeContext) => {
  const { slug } = await routeContext.params;
  console.log("Checking protection for slug:", slug);

  if (!slug) {
    return new Response(JSON.stringify({ isProtected: false }), {
      headers: { "Content-Type": "application/json" },
    });
  }
  await connectDB();

  const note = await Note.findOne({ slug });

  return new Response(JSON.stringify({ isProtected: note?.isProtected || false }), {
    headers: { "Content-Type": "application/json" },
  });
};
