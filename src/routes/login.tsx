import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { fetchRole } from "@/hooks/useAuth";
import { ROLE_HOME } from "@/lib/types";
import { authErrorMessage, classifyAuthError } from "@/lib/auth-errors";


export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — SkillChain" },
      { name: "description", content: "Log in to your SkillChain student, issuer or recruiter workspace." },
      { property: "og:title", content: "Log in — SkillChain" },
      { property: "og:description", content: "Access your SkillChain workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  ssr: false,
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const role = await fetchRole(data.user.id);
        if (role) void navigate({ to: ROLE_HOME[role], replace: true });
      }
    })();
  }, [navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Enter your email and password.");
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      const kind = classifyAuthError(error);
      setNeedsConfirmation(kind === "email_not_confirmed");
      toast.error(authErrorMessage(error));
      return;
    }
    setNeedsConfirmation(false);
    const role = data.user ? await fetchRole(data.user.id) : null;
    toast.success("Welcome back.");
    void navigate({ to: role ? ROLE_HOME[role] : "/", replace: true });
  }

  async function resendConfirmation() {
    setResending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    setResending(false);
    if (error) {
      toast.error(authErrorMessage(error));
      return;
    }
    toast.success("Confirmation email sent. Check your inbox.");
  }


  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-md flex-col px-4 py-16">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="font-display text-2xl">Log in</CardTitle>
            <CardDescription>Access your SkillChain workspace.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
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
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Signing in…" : "Log in"}
              </Button>
            </form>
            {needsConfirmation ? (
              <div className="mt-4 rounded-md border border-border bg-muted/40 p-3">
                <p className="text-sm">
                  Please verify your email before logging in. We sent a confirmation link to{" "}
                  <span className="font-medium">{email}</span>.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => void resendConfirmation()}
                  disabled={resending}
                >
                  {resending ? "Sending…" : "Resend confirmation email"}
                </Button>
              </div>
            ) : null}

            <p className="mt-6 text-center text-sm text-muted-foreground">
              New to SkillChain?{" "}
              <Link to="/register" className="text-primary hover:underline">
                Create an account
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
