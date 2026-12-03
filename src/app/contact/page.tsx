"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { generalEnquirySchema, type GeneralEnquiryInput } from "@/lib/schemas";

export default function ContactPage() {
  const [done, setDone] = useState<{ referenceId: string; notice?: string } | null>(null);
  const [serverErr, setServerErr] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<GeneralEnquiryInput>({
    resolver: zodResolver(generalEnquirySchema) as never,
    defaultValues: {
      fullName: "",
      email: "",
      topic: "Visitor Information",
      message: "",
      consent: undefined,
      honeypot: "",
    },
  });

  const onSubmit = async (data: GeneralEnquiryInput) => {
    setServerErr(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setServerErr(json.error || "Unable to send message. Please check inputs.");
        return;
      }
      setDone(json);
    } catch {
      setServerErr("Connection error occurred. Please retry.");
    }
  };

  return (
    <div className="bg-[#F2EDF9] text-[#140A1C]">
      <section className="bg-[#170D20] py-14 text-[#EEF2F8] sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#F2A72C]">
            Concierge Desk · General Enquiries
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Reach THE TERMINAL team.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#EEF2F8]/84 sm:text-base">
            For visitor guidance, cultural deck programming, architectural press requests, or showcase feedback. For retail and food-hall unit enquiries, please visit our Leasing desk.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        {done ? (
          <div role="status" className="border-2 border-[#532B78] bg-[#E6DEF5] p-8">
            <CheckCircle2 className="h-8 w-8 text-[#532B78]" aria-hidden="true" />
            <h2 className="mt-3 text-2xl font-bold">Enquiry Recorded ({done.referenceId})</h2>
            <p className="mt-2 text-sm text-[#3D2B4F]">
              {done.notice || "Thank you for contacting THE TERMINAL."}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 border border-[#140A1C]/15 bg-[#E6DEF5] p-6 sm:p-8">
            <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register("honeypot")} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="c-name" className="block font-mono text-xs font-semibold uppercase">
                  Full Name *
                </label>
                <input
                  id="c-name"
                  type="text"
                  {...register("fullName")}
                  className="mt-1.5 min-h-[44px] w-full border border-[#140A1C]/25 bg-[#F2EDF9] px-3 text-sm"
                />
                {errors.fullName && <p role="alert" className="mt-1 font-mono text-xs text-[#532B78]">{errors.fullName.message}</p>}
              </div>

              <div>
                <label htmlFor="c-email" className="block font-mono text-xs font-semibold uppercase">
                  Email Address *
                </label>
                <input
                  id="c-email"
                  type="email"
                  {...register("email")}
                  className="mt-1.5 min-h-[44px] w-full border border-[#140A1C]/25 bg-[#F2EDF9] px-3 text-sm"
                />
                {errors.email && <p role="alert" className="mt-1 font-mono text-xs text-[#532B78]">{errors.email.message}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="c-topic" className="block font-mono text-xs font-semibold uppercase">
                Topic *
              </label>
              <select
                id="c-topic"
                {...register("topic")}
                className="mt-1.5 min-h-[44px] w-full border border-[#140A1C]/25 bg-[#F2EDF9] px-3 text-sm"
              >
                <option value="Visitor Information">Visitor Information</option>
                <option value="Events & Cultural Deck">Events & Cultural Deck</option>
                <option value="Media & Architecture">Media & Architecture</option>
                <option value="General">General</option>
              </select>
            </div>

            <div>
              <label htmlFor="c-msg" className="block font-mono text-xs font-semibold uppercase">
                Message *
              </label>
              <textarea
                id="c-msg"
                rows={4}
                {...register("message")}
                className="mt-1.5 w-full border border-[#140A1C]/25 bg-[#F2EDF9] p-3 text-sm"
              />
              {errors.message && <p role="alert" className="mt-1 font-mono text-xs text-[#532B78]">{errors.message.message}</p>}
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#3D2B4F]">
              <input type="checkbox" {...register("consent")} className="mt-0.5 h-4 w-4 accent-[#532B78]" />
              <span>I understand this is a showcase enquiry interface and acknowledge the privacy notice. *</span>
            </label>
            {errors.consent && <p role="alert" className="font-mono text-xs text-[#532B78]">{errors.consent.message}</p>}

            {serverErr && (
              <div role="alert" className="flex items-center gap-2 border border-[#532B78] bg-[#170D20]/10 p-3 text-xs text-[#532B78]">
                <AlertCircle className="h-4 w-4" aria-hidden="true" /> {serverErr}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 bg-[#170D20] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#F2A72C]"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              Send General Enquiry
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
