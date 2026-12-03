"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, Loader2, AlertCircle, Ticket } from "lucide-react";
import { vendorEnquirySchema, type VendorEnquiryInput } from "@/lib/schemas";
import { COMMERCIAL_UNITS } from "@/data/commercial-units";

interface VendorEnquiryFormProps {
  selectedUnitId: string;
  onSelectUnit?: (unitId: string) => void;
}

interface SubmissionSuccess {
  mode: "database" | "demonstration";
  referenceId: string;
  unitId: string;
  brandName: string;
  submittedAt: string;
  notice: string;
}

const STAGE_LABELS = [
  "01 · Business Details",
  "02 · Space Requirements",
  "03 · Contact & Review",
];

export function VendorEnquiryForm({ selectedUnitId, onSelectUnit }: VendorEnquiryFormProps) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmissionSuccess | null>(null);
  const [proposalError, setProposalError] = useState<string | null>(null);

  const selectedUnit = COMMERCIAL_UNITS.find((u) => u.unitId === selectedUnitId) ?? COMMERCIAL_UNITS[0];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<VendorEnquiryInput>({
    resolver: zodResolver(vendorEnquirySchema) as never,
    mode: "onBlur",
    defaultValues: {
      brandName: "",
      companyName: "",
      businessCategory: "Restaurant / Quick Service",
      websiteOrSocial: "",
      existingOutletsCount: "1–3",
      preferredUnitId: (selectedUnit.unitId as "V01" | "V02" | "V03" | "V04" | "V05") ?? "V01",
      requiredAreaSqM: selectedUnit.areaSqM,
      kitchenRequirements: "Ventilated Hot Kitchen",
      utilityRequirements: "3-Phase Power & Exhaust Hood",
      proposedOpeningDate: "Q3 2027 (Conceptual)",
      additionalNotes: "",
      proposalFilename: "",
      fullName: "",
      businessEmail: "",
      phone: "",
      message: "",
      privacyConsent: undefined,
      companyFaxTrap: "",
    },
  });

  useEffect(() => {
    const u = COMMERCIAL_UNITS.find((item) => item.unitId === selectedUnitId);
    if (u) {
      setValue("preferredUnitId", u.unitId as "V01" | "V02" | "V03" | "V04" | "V05");
      setValue("requiredAreaSqM", u.areaSqM);
    }
  }, [selectedUnitId, setValue]);

  const currentUnitWatch = watch("preferredUnitId");
  const proposalFilename = watch("proposalFilename");

  const handleNext = async () => {
    const fieldsToCheck: Array<keyof VendorEnquiryInput> =
      stage === 0
        ? ["brandName", "companyName", "businessCategory", "websiteOrSocial", "existingOutletsCount"]
        : [
            "preferredUnitId",
            "requiredAreaSqM",
            "kitchenRequirements",
            "utilityRequirements",
            "proposedOpeningDate",
            "additionalNotes",
          ];
    const valid = await trigger(fieldsToCheck);
    if (valid) {
      setStage((s) => (s < 2 ? ((s + 1) as 0 | 1 | 2) : s));
    }
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProposalError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setValue("proposalFilename", "");
      return;
    }
    const allowed = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|doc|docx)$/i)) {
      setProposalError("Only PDF or Word (.doc/.docx) proposal documents are accepted.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProposalError("Proposal file must stay under 5 MB.");
      e.target.value = "";
      return;
    }
    setValue("proposalFilename", `${file.name} (${Math.round(file.size / 1024)} KB)`);
  };

  const onSubmit = async (values: VendorEnquiryInput) => {
    setSubmitError(null);
    try {
      const res = await fetch("/api/leasing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setSubmitError(json.error || "Unable to submit enquiry. Please verify fields and retry.");
        return;
      }
      setSubmitted(json as SubmissionSuccess);
    } catch {
      setSubmitError("Network error occurred while submitting enquiry. Your entered data is preserved—please retry.");
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border-2 border-[#E6AB3C] bg-[#761E1A] p-6 text-[#F2E8D8] shadow-2xl sm:p-8"
      >
        {/* PNR-Inspired Enquiry Confirmation Ticket */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6AB3C]/40 pb-5">
          <div className="flex items-center gap-3">
            <img src="/brand/terminal-logo.svg" alt="THE TERMINAL" className="h-10 w-10 text-[#F2E8D8]" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#E6AB3C]">
                THE TERMINAL · LEASING ENQUIRY RECEIPT
              </p>
              <h3 className="text-2xl font-bold tracking-tight">Your next journey begins.</h3>
            </div>
          </div>
          <div className="border-2 border-[#8BB96F] bg-[#F2E8D8] px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-widest text-[#2E5924]">
            ENQUIRY RECEIVED
          </div>
        </div>

        <div className="mt-6 grid gap-4 border border-[#F2E8D8]/20 bg-[#40100F] p-5 font-mono text-xs sm:grid-cols-3">
          <div>
            <span className="text-[#E6AB3C]">REFERENCE NUMBER</span>
            <p className="mt-1 text-base font-bold text-[#F2E8D8]" data-testid="enquiry-ref">
              {submitted.referenceId}
            </p>
          </div>
          <div>
            <span className="text-[#E6AB3C]">PREFERRED UNIT</span>
            <p className="mt-1 text-base font-bold text-[#F2E8D8]">UNIT {submitted.unitId}</p>
          </div>
          <div>
            <span className="text-[#E6AB3C]">CONCEPT BRAND</span>
            <p className="mt-1 text-base font-bold text-[#F2E8D8]">{submitted.brandName}</p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 border-l-2 border-[#E6AB3C] bg-[#211D1A]/60 p-4 text-xs leading-relaxed text-[#F2E8D8]/90">
          <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-[#E6AB3C]" aria-hidden="true" />
          <div>
            <p className="font-mono font-bold uppercase text-[#E6AB3C]">
              {submitted.mode === "database" ? "Saved to Leasing Registry" : "Demonstration Mode Confirmation"}
            </p>
            <p className="mt-1">{submitted.notice}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setSubmitted(null);
            setStage(0);
          }}
          className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[#E6AB3C] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#E6AB3C] hover:bg-[#E6AB3C] hover:text-[#211D1A]"
        >
          Submit Another Concept Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="border border-[#211D1A]/20 bg-[#EFE3D0] p-6 text-[#211D1A] sm:p-8"
    >
      {/* Multi-stage progress bar */}
      <div className="mb-7">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#761E1A]">
          <span>Vendor Enquiry Form</span>
          <span>Stage {stage + 1} of 3</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {STAGE_LABELS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => idx < stage && setStage(idx as 0 | 1 | 2)}
              disabled={idx > stage}
              className={`border-t-2 pt-2 text-left font-mono text-[10px] uppercase tracking-wider transition ${
                idx === stage
                  ? "border-[#761E1A] font-bold text-[#761E1A]"
                  : idx < stage
                    ? "cursor-pointer border-[#C45C43] text-[#211D1A]"
                    : "cursor-default border-[#211D1A]/15 text-[#4E423B]/60"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Honeypot */}
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register("companyFaxTrap")} />

      {/* Stage 1: Business Details */}
      {stage === 0 && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="brandName" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
                Brand / Concept Name <span className="text-[#761E1A]">*</span>
              </label>
              <input
                id="brandName"
                type="text"
                aria-invalid={Boolean(errors.brandName)}
                {...register("brandName")}
                className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm focus:border-[#761E1A] focus:outline-none"
                placeholder="e.g., Brahmaputra Roasters"
              />
              {errors.brandName && (
                <p role="alert" className="mt-1 font-mono text-xs text-[#761E1A]">
                  {errors.brandName.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="companyName" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
                Legal Company Name <span className="text-[#761E1A]">*</span>
              </label>
              <input
                id="companyName"
                type="text"
                aria-invalid={Boolean(errors.companyName)}
                {...register("companyName")}
                className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm focus:border-[#761E1A] focus:outline-none"
                placeholder="e.g., Horizon Hospitality Pvt. Ltd."
              />
              {errors.companyName && (
                <p role="alert" className="mt-1 font-mono text-xs text-[#761E1A]">
                  {errors.companyName.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="businessCategory" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
                Business Category <span className="text-[#761E1A]">*</span>
              </label>
              <select
                id="businessCategory"
                {...register("businessCategory")}
                className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm focus:border-[#761E1A] focus:outline-none"
              >
                <option value="Restaurant / Quick Service">Restaurant / Quick Service</option>
                <option value="Specialty Café & Roastery">Specialty Café & Roastery</option>
                <option value="Bakery & Confectionery">Bakery & Confectionery</option>
                <option value="Regional Culinary Kitchen">Regional Culinary Kitchen</option>
                <option value="Boutique Lifestyle Retail">Boutique Lifestyle Retail</option>
              </select>
              {errors.businessCategory && (
                <p role="alert" className="mt-1 font-mono text-xs text-[#761E1A]">
                  {errors.businessCategory.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="existingOutletsCount" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
                Existing Outlets <span className="text-[#761E1A]">*</span>
              </label>
              <select
                id="existingOutletsCount"
                {...register("existingOutletsCount")}
                className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm focus:border-[#761E1A] focus:outline-none"
              >
                <option value="First Flagship">First Flagship Concept</option>
                <option value="1–3">1–3 Locations</option>
                <option value="4–10">4–10 Locations</option>
                <option value="10+">10+ National / Regional Network</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="websiteOrSocial" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
              Website or Social Profile (Optional)
            </label>
            <input
              id="websiteOrSocial"
              type="text"
              {...register("websiteOrSocial")}
              className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm focus:border-[#761E1A] focus:outline-none"
              placeholder="https://example.com or @brandhandle"
            />
          </div>
        </div>
      )}

      {/* Stage 2: Space Requirements */}
      {stage === 1 && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="preferredUnitId" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
                Preferred Commercial Unit <span className="text-[#761E1A]">*</span>
              </label>
              <select
                id="preferredUnitId"
                value={currentUnitWatch}
                onChange={(e) => {
                  const id = e.target.value as "V01" | "V02" | "V03" | "V04" | "V05";
                  setValue("preferredUnitId", id);
                  onSelectUnit?.(id);
                  const found = COMMERCIAL_UNITS.find((u) => u.unitId === id);
                  if (found) setValue("requiredAreaSqM", found.areaSqM);
                }}
                className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm focus:border-[#761E1A] focus:outline-none"
              >
                {COMMERCIAL_UNITS.map((u) => (
                  <option key={u.unitId} value={u.unitId}>
                    {u.unitId} — {u.title} ({u.areaSqM} m²)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="requiredAreaSqM" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
                Required Floor Area (m²) <span className="text-[#761E1A]">*</span>
              </label>
              <input
                id="requiredAreaSqM"
                type="number"
                aria-invalid={Boolean(errors.requiredAreaSqM)}
                {...register("requiredAreaSqM")}
                className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm focus:border-[#761E1A] focus:outline-none"
              />
              {errors.requiredAreaSqM && (
                <p role="alert" className="mt-1 font-mono text-xs text-[#761E1A]">
                  {errors.requiredAreaSqM.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kitchenRequirements" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
                Kitchen Configuration <span className="text-[#761E1A]">*</span>
              </label>
              <select
                id="kitchenRequirements"
                {...register("kitchenRequirements")}
                className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm"
              >
                <option value="Ventilated Hot Kitchen">Ventilated Hot Kitchen</option>
                <option value="Cold Prep / Café Bar">Cold Prep / Espresso & Assembly</option>
                <option value="Bakery / Deck Oven">Bakery & Confectionery Ovens</option>
                <option value="Dry Retail / Showcase">Dry Lifestyle Retail (No Cooking)</option>
              </select>
            </div>

            <div>
              <label htmlFor="utilityRequirements" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
                Utility Load & Exhaust <span className="text-[#761E1A]">*</span>
              </label>
              <input
                id="utilityRequirements"
                type="text"
                aria-invalid={Boolean(errors.utilityRequirements)}
                {...register("utilityRequirements")}
                className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm"
              />
              {errors.utilityRequirements && (
                <p role="alert" className="mt-1 font-mono text-xs text-[#761E1A]">
                  {errors.utilityRequirements.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="proposedOpeningDate" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
                Proposed Opening Window <span className="text-[#761E1A]">*</span>
              </label>
              <input
                id="proposedOpeningDate"
                type="text"
                aria-invalid={Boolean(errors.proposedOpeningDate)}
                {...register("proposedOpeningDate")}
                className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm"
              />
              {errors.proposedOpeningDate && (
                <p role="alert" className="mt-1 font-mono text-xs text-[#761E1A]">
                  {errors.proposedOpeningDate.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="proposalUpload" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
                Concept Deck (Optional PDF/DOCX ≤ 5 MB)
              </label>
              <input
                id="proposalUpload"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={onFileSelect}
                className="mt-1.5 block min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-2.5 py-2 font-mono text-xs"
              />
              {proposalFilename && (
                <p className="mt-1 flex items-center gap-1 font-mono text-[11px] text-[#761E1A]">
                  <FileText className="h-3 w-3" aria-hidden="true" /> Attached metadata: {proposalFilename}
                </p>
              )}
              {proposalError && (
                <p role="alert" className="mt-1 font-mono text-xs text-[#761E1A]">
                  {proposalError}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="additionalNotes" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
              Additional Fit-Out Notes
            </label>
            <textarea
              id="additionalNotes"
              rows={2}
              {...register("additionalNotes")}
              className="mt-1.5 w-full border border-[#211D1A]/25 bg-[#F2E8D8] p-3 text-sm"
              placeholder="Storefront signage needs, delivery access hours, etc."
            />
          </div>
        </div>
      )}

      {/* Stage 3: Contact & Submission */}
      {stage === 2 && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
                Full Name <span className="text-[#761E1A]">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                aria-invalid={Boolean(errors.fullName)}
                {...register("fullName")}
                className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm"
              />
              {errors.fullName && (
                <p role="alert" className="mt-1 font-mono text-xs text-[#761E1A]">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="businessEmail" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
                Business Email <span className="text-[#761E1A]">*</span>
              </label>
              <input
                id="businessEmail"
                type="email"
                aria-invalid={Boolean(errors.businessEmail)}
                {...register("businessEmail")}
                className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm"
                placeholder="leasing@yourbrand.com"
              />
              {errors.businessEmail && (
                <p role="alert" className="mt-1 font-mono text-xs text-[#761E1A]">
                  {errors.businessEmail.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="phone" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
              Phone Number <span className="text-[#761E1A]">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
              className="mt-1.5 min-h-[44px] w-full border border-[#211D1A]/25 bg-[#F2E8D8] px-3 text-sm"
              placeholder="+91 98000 00000"
            />
            {errors.phone && (
              <p role="alert" className="mt-1 font-mono text-xs text-[#761E1A]">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="message" className="block font-mono text-xs font-semibold uppercase text-[#211D1A]">
              Concept Pitch & Menu Overview <span className="text-[#761E1A]">*</span>
            </label>
            <textarea
              id="message"
              rows={3}
              aria-invalid={Boolean(errors.message)}
              {...register("message")}
              className="mt-1.5 w-full border border-[#211D1A]/25 bg-[#F2E8D8] p-3 text-sm"
              placeholder="Describe how your brand fits THE TERMINAL's 24×7 hospitality concourse..."
            />
            {errors.message && (
              <p role="alert" className="mt-1 font-mono text-xs text-[#761E1A]">
                {errors.message.message}
              </p>
            )}
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 border border-[#211D1A]/15 bg-[#F2E8D8] p-3.5 text-xs text-[#4E423B]">
            <input
              type="checkbox"
              aria-invalid={Boolean(errors.privacyConsent)}
              {...register("privacyConsent")}
              className="mt-0.5 h-4 w-4 accent-[#761E1A]"
            />
            <span>
              I acknowledge the privacy notice and understand this enquiry initiates a concept discussion and does not constitute lease approval. <span className="text-[#761E1A]">*</span>
            </span>
          </label>
          {errors.privacyConsent && (
            <p role="alert" className="font-mono text-xs text-[#761E1A]">
              {errors.privacyConsent.message}
            </p>
          )}
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 border border-[#761E1A] bg-[#761E1A]/10 p-3.5 text-xs text-[#761E1A]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#211D1A]/15 pt-5">
        {stage > 0 ? (
          <button
            type="button"
            onClick={() => setStage((s) => (s > 0 ? ((s - 1) as 0 | 1 | 2) : s))}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[#211D1A]/30 px-4 py-2 font-mono text-xs uppercase text-[#211D1A] hover:border-[#761E1A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Previous
          </button>
        ) : (
          <span className="font-mono text-[11px] text-[#4E423B]">Selected Unit: {currentUnitWatch}</span>
        )}

        {stage < 2 ? (
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 bg-[#761E1A] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#F2E8D8] hover:bg-[#40100F]"
          >
            Next Stage
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 bg-[#761E1A] px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#E6AB3C] hover:bg-[#40100F] disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Submitting Enquiry...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Submit Vendor Enquiry
              </>
            )}
          </button>
        )}
      </div>
    </form>
  );
}
