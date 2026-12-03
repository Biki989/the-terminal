import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy & Enquiry Notice",
  description: "Privacy practices and demonstration data handling policy for THE TERMINAL architectural showcase.",
};

export default function PrivacyPage() {
  return (
    <div className="bg-[#F2E8D8] py-16 text-[#211D1A] sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#761E1A]">
          Legal & Data Transparency
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Privacy & Demonstration Notice</h1>
        <div className="mt-8 space-y-5 text-sm leading-relaxed text-[#4E423B]">
          <p>
            THE TERMINAL website is an interactive architectural and commercial showcase concept. All visitor directories, illustrative brand listings, capacities (40+ outlets, 250 seats, 24×7 operation), and cultural event schedules are conceptual until formal confirmation.
          </p>
          <p>
            When Supabase credentials are configured by the site owner, vendor leasing enquiries and general contact submissions are validated on the server, rate-limited, and stored privately under Row Level Security (RLS) so public visitors cannot query submitted enquiry records.
          </p>
          <p>
            When running in demonstration mode without external database credentials, form submissions run full client and server validation and clearly report demonstration status without claiming live database persistence or lease approval.
          </p>
        </div>
      </div>
    </div>
  );
}
