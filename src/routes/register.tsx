import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { supabase } from "@/integrations/supabase/client";
import { ROLE_HOME, type AppRole } from "@/lib/types";
import { authErrorMessage } from "@/lib/auth-errors";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create your SkillChain account" },
      {
        name: "description",
        content:
          "Register as a student, issuing organisation or recruiter to start building and verifying credentials on SkillChain.",
      },
      { property: "og:title", content: "Create your SkillChain account" },
      { property: "og:description", content: "Register as a student, issuer or recruiter." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  ssr: false,
  component: RegisterPage,
});

const ROLE_OPTIONS: { value: Exclude<AppRole, "admin">; label: string; hint: string }[] = [
  { value: "student", label: "Student", hint: "Build a verified skill and credential profile." },
  { value: "issuer", label: "Issuer", hint: "College, university, institute or company." },
  { value: "recruiter", label: "Recruiter", hint: "Search and verify candidate credentials." },
];

function RegisterPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Exclude<AppRole, "admin">>("student");
  const [fullName, setFullName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      toast.error("Enter your full name.");
      return;
    }
    if (role !== "student" && orgName.trim().length < 2) {
      toast.error(
        role === "issuer" ? "Enter your organisation name." : "Enter your company name.",
      );
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: fullName.trim(),
          role,
          organization_name: role === "issuer" ? orgName.trim() : null,
          company_name: role === "recruiter" ? orgName.trim() : null,
        },
      },
    });
    setLoading(false);

    if (error) {
      toast.error(authErrorMessage(error));
      return;
    }
    if (!data.session) {
      setSent(true);
      toast.success("Account created. Please verify your email before logging in.");
      return;
    }
    toast.success("Account created.");
    void navigate({ to: ROLE_HOME[role], replace: true });
  }

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-lg flex-col px-4 py-16">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="font-display text-2xl">Create your account</CardTitle>
            <CardDescription>
              Admin accounts are assigned directly by the platform team and cannot be selected here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sent ? (
              <div className="space-y-4">
                <p className="text-sm">
                  We sent a confirmation link to <span className="font-medium">{email}</span>.
                  Confirm your email address, then log in.
                </p>
                <Button asChild className="w-full">
                  <Link to="/login">Go to login</Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-5">
                <div>
                  <Label>I am a</Label>
                  <RadioGroup
                    value={role}
                    onValueChange={(v) => setRole(v as Exclude<AppRole, "admin">)}
                    className="mt-2 grid gap-2"
                  >
                    {ROLE_OPTIONS.map((option) => (
                      <label
                        key={option.value}
                        htmlFor={`role-${option.value}`}
                        className="flex cursor-pointer items-start gap-3 rounded-md border border-border p-3 transition-colors hover:bg-muted/50 has-[button[data-state=checked]]:border-primary has-[button[data-state=checked]]:bg-primary/5"
                      >
                        <RadioGroupItem
                          id={`role-${option.value}`}
                          value={option.value}
                          className="mt-0.5"
                        />
                        <span>
                          <span className="block text-sm font-medium">{option.label}</span>
                          <span className="block text-xs text-muted-foreground">{option.hint}</span>
                        </span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>

                <div>
                  <Label htmlFor="full-name">Full name</Label>
                  <Input
                    id="full-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-2"
                    required
                  />
                </div>

                {role !== "student" ? (
                  <div>
                    <Label htmlFor="org">
                      {role === "issuer" ? "Organisation name" : "Company name"}
                    </Label>
                    <Input
                      id="org"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      className="mt-2"
                      required
                    />
                  </div>
                ) : null}

                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-2"
                    required
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-2"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="confirm">Confirm password</Label>
                    <Input
                      id="confirm"
                      type="password"
                      autoComplete="new-password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      className="mt-2"
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Creating account…" : "Create account"}
                </Button>
              </form>
            )}
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already registered?{" "}
              <Link to="/login" className="text-primary hover:underline">
                Log in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
