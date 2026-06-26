import type { Metadata } from "next";
import { Globe, Users, Award, Newspaper } from "lucide-react";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us",
  description: `Learn more about ${siteConfig.name}, our mission, and our team.`,
};

const stats = [
  { icon: Newspaper, label: "Articles Published", value: "10,000+" },
  { icon: Users, label: "Monthly Readers", value: "2.5M" },
  { icon: Globe, label: "Countries Covered", value: "120+" },
  { icon: Award, label: "Journalism Awards", value: "35" },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <header className="text-center">
        <h1 className="text-4xl font-black">About {siteConfig.name}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
          {siteConfig.description}
        </p>
      </header>

      <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-border bg-card p-6 text-center"
          >
            <s.icon className="mx-auto h-7 w-7 text-accent" />
            <p className="mt-3 text-2xl font-black">{s.value}</p>
            <p className="text-xs text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      <section className="article-body mt-12">
        <h2>Our Mission</h2>
        <p>
          {siteConfig.name} is committed to delivering accurate, timely, and
          unbiased news to readers around the globe. We believe in the power of
          independent journalism to inform, empower, and connect communities.
        </p>
        <h2>What We Cover</h2>
        <p>
          From breaking world events and politics to technology, business,
          science, and culture, our team of dedicated journalists works around
          the clock to bring you stories that matter. Every article is
          fact-checked and held to the highest editorial standards.
        </p>
        <h2>Editorial Independence</h2>
        <p>
          Our newsroom operates independently of commercial and political
          interests. We are accountable only to our readers and to the truth.
        </p>
      </section>
    </div>
  );
}
