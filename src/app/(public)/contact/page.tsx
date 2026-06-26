import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Get in touch with the ${siteConfig.name} team.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <header className="text-center">
        <h1 className="text-4xl font-black">Contact Us</h1>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          Have a tip, question, or feedback? We&apos;d love to hear from you.
        </p>
      </header>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="space-y-6">
          <ContactInfo
            icon={<Mail className="h-5 w-5 text-accent" />}
            title="Email"
            value="newsroom@newswire.example"
          />
          <ContactInfo
            icon={<Phone className="h-5 w-5 text-accent" />}
            title="Phone"
            value="+1 (555) 123-4567"
          />
          <ContactInfo
            icon={<MapPin className="h-5 w-5 text-accent" />}
            title="Office"
            value="123 Press Avenue, New York, NY 10001"
          />
        </div>

        <ContactForm />
      </div>
    </div>
  );
}

function ContactInfo({
  icon,
  title,
  value,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
        {icon}
      </span>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-sm text-muted">{value}</p>
      </div>
    </div>
  );
}
