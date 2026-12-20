import type { Metadata } from "next";
import { BreadcrumbSchema } from "@/components/Breadcrumbs";
import Brief from "@/components/Brief";
import { PageHead } from "@/components/Page";

export const metadata: Metadata = {
  alternates: { canonical: "/contact/" },
  title: "Contact",
  description:
    "Send a campaign brief to TELES ADS. Share your niche, destination link, target countries, objective and budget.",
};

export default function ContactPage() {
  return (
    <>
      <BreadcrumbSchema items={[{ name: "Contact", path: "/contact" }]} />
      <PageHead
        index="06"
        kicker="Contact"
        title={<>Tell us what<br />you&rsquo;re <span className="serif text-accent">growing</span></>}
        lede="Pricing depends on niche, audience, duration, platforms, creative requirements and objective. Share the details and we'll review your requirements and recommend a suitable advertising approach."
        meta={[
          ["Response", "Via Telegram or email"],
          ["Stage one", "Discovery"],
          ["Stored data", "None"],
        ]}
      />
      <Brief />
    </>
  );
}
