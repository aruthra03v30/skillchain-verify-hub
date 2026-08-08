import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  FileCheck2,
  GraduationCap,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import heroImage from "@/assets/hero-credentials.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkillChain — Verify Skills. Trust Credentials. Build Careers." },
      {
        name: "description",
        content:
          "SkillChain connects students, verified organizations and recruiters through trusted digital credentials, internship verification and evidence-based skill profiles.",
      },
      { property: "og:title", content: "SkillChain — Student Credential Verification Platform" },
      {
        property: "og:description",
        content:
          "Trusted digital credentials, internship verification and evidence-based skill profiles for students, issuers and recruiters.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Tamper-Evident Credentials",
    body: "Credentials carry a document hash field so integrity can be checked once the credential infrastructure is live.",
  },
  {
    icon: BadgeCheck,
    title: "Verified Skills",
    body: "Every skill records where it came from and whether an authorised issuer has verified it.",
  },
  {
    icon: Briefcase,
    title: "Internship Verification",
    body: "Students log internships; the issuing organisation confirms role, duration and skills used.",
  },
  {
    icon: UserCheck,
    title: "Recruiter-Friendly Profiles",
    body: "Recruiters see a structured profile that separates verified evidence from self-declared claims.",
  },
  {
    icon: QrCode,
    title: "QR-Based Verification",
    body: "Each credential is designed around a verification URL and credential ID ready for QR lookup.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Skill Matching",
    body: "Planned: extract requirements from a job description and match them against verified skills.",
  },
];

const STEPS = [
  { icon: GraduationCap, title: "Student", body: "Builds a profile with skills, education, projects and internships." },
  { icon: Building2, title: "Issuer", body: "An authorised college or company confirms the student's record." },
  { icon: FileCheck2, title: "Credential", body: "A credential is created with issue date, status and document hash." },
  { icon: Search, title: "Verification", body: "Anyone can look up a credential ID and see its authoritative status." },
  { icon: Briefcase, title: "Recruiter", body: "Hiring teams review verified evidence instead of unverified claims." },
];

function LandingPage() {
  return (
    <PublicLayout>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <Badge variant="outline" className="border-accent/40 bg-accent/10 text-accent">
              Student credential infrastructure
            </Badge>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl">
              Verify Skills. Trust Credentials. Build Careers.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
              SkillChain connects students, verified organizations, and recruiters through trusted
              digital credentials, internship verification, and evidence-based skill profiles.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/register">
                  Get Started <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/verify">Verify a Credential</Link>
              </Button>
            </div>
            <p className="mt-6 text-xs text-muted-foreground">
              Blockchain anchoring of credentials is part of the planned credential infrastructure
              and is not active yet.
            </p>
          </div>
          <div className="overflow-hidden rounded-xl border border-border shadow-card">
            <img
              src={heroImage}
              alt="Illustration of a verified digital credential network"
              className="h-full w-full object-cover"
              width={1280}
              height={960}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display text-3xl font-semibold">Why SkillChain?</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          A single record of what a student can actually prove — and who confirmed it.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className="shadow-none">
              <CardContent className="p-6">
                <span className="inline-grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-display text-3xl font-semibold">How It Works</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-5">
            {STEPS.map((s, i) => (
              <div key={s.title} className="surface-panel p-5">
                <span className="text-xs font-semibold text-muted-foreground">Step {i + 1}</span>
                <s.icon className="mt-3 h-6 w-6 text-accent" />
                <p className="mt-3 font-semibold">{s.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 max-w-3xl text-sm text-muted-foreground">
            Blockchain verification will be implemented as part of the credential infrastructure in
            a later phase. Until a smart contract is connected, SkillChain reports only what the
            issuing organisation has confirmed in the platform database.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="shadow-none">
            <CardContent className="p-6">
              <GraduationCap className="h-6 w-6 text-primary" />
              <h3 className="mt-4 font-display text-xl font-semibold">For Students</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Keep education, skills, projects, internships and certificates in one place. Show
                recruiters exactly which parts of your profile an organisation has verified, and
                share a public profile when you are ready.
              </p>
              <Button asChild variant="link" className="mt-3 px-0">
                <Link to="/register">Create a student account</Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="shadow-none">
            <CardContent className="p-6">
              <Building2 className="h-6 w-6 text-primary" />
              <h3 className="mt-4 font-display text-xl font-semibold">For Issuers</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Colleges, universities, training institutes and companies can confirm internships
                and issue credentials with an issue date, expiry date and revocation status that
                stays under the issuer's control.
              </p>
              <Button asChild variant="link" className="mt-3 px-0">
                <Link to="/register">Register your organisation</Link>
              </Button>
            </CardContent>
          </Card>
          <Card className="shadow-none">
            <CardContent className="p-6">
              <Briefcase className="h-6 w-6 text-primary" />
              <h3 className="mt-4 font-display text-xl font-semibold">For Recruiters</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Search public student profiles, check a credential by ID, and see verified skills
                separated from self-declared ones so shortlisting is based on evidence.
              </p>
              <Button asChild variant="link" className="mt-3 px-0">
                <Link to="/verify">Verify a credential</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
