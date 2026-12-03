import { NextResponse } from "next/server";
import { vendorEnquirySchema } from "@/lib/schemas";
import { getServerSupabase } from "@/lib/supabase";

// Lightweight in-memory rate limiter per IP for spam protection
const rateHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateHits.get(ip);
  if (!entry || entry.resetAt < now) {
    rateHits.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 8) return false;
  entry.count += 1;
  return true;
}

function generateReferenceId(): string {
  const d = new Date();
  const stamp = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(
    d.getUTCDate()
  ).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TRM-${stamp}-${rand}`;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { ok: false, error: "Too many enquiry requests. Please wait a minute and retry." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed JSON payload." }, { status: 400 });
  }

  const parsed = vendorEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Validation failed. Please review highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const data = parsed.data;
  const referenceId = generateReferenceId();
  const supabase = getServerSupabase();

  if (supabase) {
    const { error } = await supabase.from("vendor_enquiries").insert({
      reference_code: referenceId,
      brand_name: data.brandName,
      company_name: data.companyName,
      business_category: data.businessCategory,
      website_or_social: data.websiteOrSocial || null,
      existing_outlets_count: data.existingOutletsCount,
      preferred_unit_id: data.preferredUnitId,
      required_area_sqm: data.requiredAreaSqM,
      kitchen_requirements: data.kitchenRequirements,
      utility_requirements: data.utilityRequirements,
      proposed_opening_date: data.proposedOpeningDate,
      additional_notes: data.additionalNotes || null,
      proposal_filename: data.proposalFilename || null,
      full_name: data.fullName,
      business_email: data.businessEmail,
      phone: data.phone,
      message: data.message,
      privacy_consent: data.privacyConsent,
    });

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          error: "Database write failed while recording enquiry. Please try again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      mode: "database",
      referenceId,
      unitId: data.preferredUnitId,
      brandName: data.brandName,
      submittedAt: new Date().toISOString(),
      notice:
        "Enquiry logged in Supabase for leasing team review. Submission does not constitute lease approval.",
    });
  }

  // Transparent demonstration mode when Supabase credentials are unconfigured
  return NextResponse.json({
    ok: true,
    mode: "demonstration",
    referenceId,
    unitId: data.preferredUnitId,
    brandName: data.brandName,
    submittedAt: new Date().toISOString(),
    notice:
      "Demonstration mode active (Supabase env credentials not configured). Server validation succeeded; no external database record was persisted and no lease is approved.",
  });
}
