import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { FileUp, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErrorState } from "@/components/common/States";
import { VerificationResult } from "@/components/blockchain/VerificationResult";
import { sha256File, validateDocument } from "@/lib/blockchain/hash";
import { verifyByCredentialId, verifyByDocumentHash } from "@/lib/blockchain/verify";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function VerifyPanel({ initialCredentialId = "" }: { initialCredentialId?: string }) {
  const [credentialId, setCredentialId] = useState(initialCredentialId);
  const [file, setFile] = useState<File | null>(null);
  const [uploadHash, setUploadHash] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const verify = useMutation({
    mutationFn: async (input: { id?: string | undefined; hash?: string | null | undefined }) => {
      if (input.id) return verifyByCredentialId(input.id, input.hash ?? null);
      return verifyByDocumentHash(input.hash!);
    },
  });

  useEffect(() => {
    if (initialCredentialId && UUID_RE.test(initialCredentialId)) {
      verify.mutate({ id: initialCredentialId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCredentialId]);

  async function onFile(f: File | null) {
    setFile(f);
    setUploadHash(null);
    if (!f) return;
    const err = validateDocument(f);
    if (err) {
      setFormError(err);
      setFile(null);
      return;
    }
    setFormError(null);
    setUploadHash(await sha256File(f));
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-none">
        <CardContent className="p-6">
          <Tabs defaultValue="id">
            <TabsList>
              <TabsTrigger value="id">Credential ID</TabsTrigger>
              <TabsTrigger value="document">Document upload</TabsTrigger>
            </TabsList>

            <TabsContent value="id" className="pt-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const value = credentialId.trim();
                  if (!UUID_RE.test(value)) {
                    setFormError("A SkillChain credential ID is 8-4-4-4-12 hexadecimal characters.");
                    return;
                  }
                  setFormError(null);
                  verify.mutate({ id: value, hash: uploadHash });
                }}
                className="flex flex-col gap-4 sm:flex-row sm:items-end"
              >
                <div className="flex-1">
                  <Label htmlFor="credential-id">Credential ID</Label>
                  <Input
                    id="credential-id"
                    value={credentialId}
                    onChange={(e) => setCredentialId(e.target.value)}
                    placeholder="00000000-0000-0000-0000-000000000000"
                    className="mt-2 font-mono"
                  />
                </div>
                <Button type="submit" disabled={verify.isPending} className="sm:w-40">
                  <Search className="mr-1 h-4 w-4" />
                  {verify.isPending ? "Checking…" : "Verify"}
                </Button>
              </form>
              <p className="mt-3 text-xs text-muted-foreground">
                Optionally also upload the document in the next tab to check its integrity against
                the on-chain SHA-256 hash.
              </p>
            </TabsContent>

            <TabsContent value="document" className="space-y-4 pt-5">
              <div>
                <Label htmlFor="verify-doc">Certificate / document</Label>
                <Input
                  id="verify-doc"
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp"
                  className="mt-2"
                  onChange={(e) => void onFile(e.target.files?.[0] ?? null)}
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  The file never leaves your browser — only its SHA-256 hash is compared.
                </p>
              </div>
              {uploadHash ? (
                <div className="rounded-md border border-border bg-muted/40 p-3">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    SHA-256 of {file?.name}
                  </p>
                  <p className="mt-1 break-all font-mono text-xs">{uploadHash}</p>
                </div>
              ) : null}
              <Button
                disabled={!uploadHash || verify.isPending}
                onClick={() => {
                  const id = credentialId.trim();
                  if (UUID_RE.test(id)) verify.mutate({ id, hash: uploadHash! });
                  else verify.mutate({ hash: uploadHash! });
                }}
              >
                <FileUp className="mr-1 h-4 w-4" />
                {verify.isPending ? "Checking…" : "Verify document"}
              </Button>
            </TabsContent>
          </Tabs>

          {formError ? <p className="mt-3 text-sm text-destructive">{formError}</p> : null}
        </CardContent>
      </Card>

      {verify.isError ? <ErrorState message="The credential lookup failed. Please try again." /> : null}
      {verify.data ? <VerificationResult result={verify.data} /> : null}
    </div>
  );
}
