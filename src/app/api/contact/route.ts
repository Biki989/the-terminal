import { NextResponse } from "next/server";
import { generalEnquirySchema } from "@/lib/schemas";
import { getServerSupabase } from "@/lib/supabase";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = generalEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please review the required fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const data = parsed.data;
  const ref = `MSG-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const supabase = getServerSupabase();

  if (supabase) {
    const { error } = await supabase.from("general_enquiries").insert({
      reference_code: ref,
      full_name: data.fullName,
      email: data.email,
      topic: data.topic,
      message: data.message,
      consent: data.consent,
    });
    if (error) {
      return NextResponse.json(
        { ok: false, error: "Unable to save enquiry right now. Please try again." },
        { status: 500 }
      );
    }
    return NextResponse.json({ ok: true, mode: "database", referenceId: ref });
  }

  return NextResponse.json({
    ok: true,
    mode: "demonstration",
    referenceId: ref,
    notice: "Demonstration submission verified on server (database credentials unconfigured).",
  });
}
