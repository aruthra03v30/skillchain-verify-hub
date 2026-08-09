import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ZeroHash } from "ethers";
import { toast } from "sonner";
import { CheckCircle2, FileUp, Loader2, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { WalletConnect } from "@/components/blockchain/WalletConnect";
import { CredentialQr } from "@/components/blockchain/CredentialQr";
import { useWallet } from "@/hooks/useWallet";
import { useIssuerRecord } from "@/hooks/useSkillChainData";
import { supabase } from "@/integrations/supabase/client";
import { describeChainError, getWriteContract } from "@/lib/blockchain/contract";
import { getContractAddress, getExpectedChainId, networkName, verificationUrl } from "@/lib/blockchain/config";
import { sha256File, toBytes32Ref, validateDocument } from "@/lib/blockchain/hash";

export const Route = createFileRoute("/issuer/issue")({
  component: Page,
});

const TYPES = ["internship", "skill", "certificate", "achievement", "course"] as const;

type StudentRow = {
  id: string;
  student_id: string | null;
  institution: string | null;
  profiles: { full_name: string; email: string } | null;
};

function Page() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: issuer } = useIssuerRecord();
  const { address, chainId, getSigner } = useWallet();

  const [studentId, setStudentId] = useState("");
  const [credentialType, setCredentialType] = useState<string>("certificate");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [expiryDate, setExpiryDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [documentHash, setDocumentHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [issued, setIssued] = useState<{ id: string; txHash: string } | null>(null);

  const students = useQuery({
    queryKey: ["issuer-students"],
    queryFn: async (): Promise<StudentRow[]> => {
      const { data, error: err } = await supabase
        .from("students")
        .select("id, student_id, institution, profiles(full_name, email)")
        .order("created_at", { ascending: false });
      if (err) throw err;
      return (data ?? []) as unknown as StudentRow[];
    },
  });

  const selectedStudent = useMemo(
    () => students.data?.find((s) => s.id === studentId) ?? null,
    [students.data, studentId],
  );

  const expectedChain = getExpectedChainId();
  const wrongNetwork = address != null && chainId != null && chainId !== expectedChain;

  async function onFile(f: File | null) {
    setFile(f);
    setDocumentHash(null);
    if (!f) return;
    const err = validateDocument(f);
    if (err) {
      setError(err);
      setFile(null);
      return;
    }
    setError(null);
    setDocumentHash(await sha256File(f));
  }

  const issue = useMutation({
    mutationFn: async () => {
      if (!issuer) throw new Error("Your issuer organisation profile is not loaded yet.");
      if (!studentId) throw new Error("Select a student.");
      if (!title.trim()) throw new Error("Enter a credential title.");
      if (!documentHash) throw new Error("Upload a supporting document first.");
      if (!address) throw new Error("Connect MetaMask first.");
      if (wrongNetwork) throw new Error("Switch MetaMask to the expected network.");
      const contractAddress = getContractAddress();
      if (!contractAddress) throw new Error("No contract address configured (Settings → Blockchain).");
      if (expiryDate && new Date(expiryDate) <= new Date(issueDate)) {
        throw new Error("Expiry date must be after the issue date.");
      }

      const credentialId = crypto.randomUUID();
      const signer = await getSigner();
      const contract = getWriteContract(signer);

      setProgress("Checking issuer authorization on the contract…");
      const authorized = (await contract["isAuthorizedIssuer"]!(address)) as boolean;
      if (!authorized) {
        throw new Error(
          "This wallet is not authorized on the SkillChainCredential contract. Ask the contract owner to run authorizeIssuer for your address.",
        );
      }

      setProgress("Waiting for you to confirm the transaction in MetaMask…");
      const issuedAt = Math.floor(new Date(issueDate).getTime() / 1000);
      const expiry = expiryDate ? Math.floor(new Date(expiryDate).getTime() / 1000) : 0;
      const tx = await contract["issueCredential"]!(
        toBytes32Ref(credentialId),
        documentHash,
        toBytes32Ref(studentId),
        issuedAt,
        expiry,
        credentialType,
      );

      setProgress(`Waiting for blockchain confirmation (tx ${tx.hash.slice(0, 10)}…)`);
      const receipt = await tx.wait();
      if (!receipt || receipt.status !== 1) throw new Error("The blockchain transaction failed.");

      setProgress("Transaction confirmed. Saving credential…");
      const { error: insertError } = await supabase.from("credentials").insert({
        id: credentialId,
        student_id: studentId,
        issuer_id: issuer.id,
        credential_type: credentialType,
        title: title.trim(),
        description: description.trim() || null,
        issue_date: issueDate,
        expiry_date: expiryDate || null,
        status: "valid",
        document_hash: documentHash,
        blockchain_transaction_id: receipt.hash,
        blockchain_network: networkName(chainId),
        chain_id: chainId,
        block_number: receipt.blockNumber,
        contract_address: contractAddress,
        wallet_address: address,
        on_chain_confirmed: true,
        confirmed_at: new Date().toISOString(),
        verification_url: verificationUrl(credentialId),
      });
      if (insertError) throw insertError;

      return { id: credentialId, txHash: receipt.hash };
    },
    onSuccess: (res) => {
      setProgress(null);
      setIssued(res);
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ["issuer-credentials"] });
      toast.success("Credential issued and confirmed on-chain");
    },
    onError: (e) => {
      setProgress(null);
      setError(describeChainError(e));
    },
  });

  if (issued) {
    return (
      <div className="space-y-6">
        <PageHeader title="Credential issued" description="The blockchain transaction is confirmed." />
        <Card className="shadow-none">
          <CardContent className="space-y-5 p-6">
            <div className="flex items-center gap-2 text-success">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-medium">Confirmed on {networkName(chainId)}</span>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase text-muted-foreground">Credential ID</dt>
                <dd className="mt-1 break-all font-mono text-sm">{issued.id}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-muted-foreground">Transaction hash</dt>
                <dd className="mt-1 break-all font-mono text-sm">{issued.txHash}</dd>
              </div>
            </dl>
            <CredentialQr credentialId={issued.id} />
            <div className="flex gap-2">
              <Button onClick={() => navigate({ to: "/issuer/credentials" })}>
                View all credentials
              </Button>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Issue another
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Issue credential"
        description="Register a credential fingerprint on the blockchain and record it in SkillChain."
      />

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="font-display text-lg">1 · Credential details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Student</Label>
            <Select value={studentId} onValueChange={setStudentId}>
              <SelectTrigger className="mt-2">
                <SelectValue placeholder={students.isLoading ? "Loading…" : "Select a student"} />
              </SelectTrigger>
              <SelectContent>
                {(students.data ?? []).map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.profiles?.full_name || s.profiles?.email || s.student_id || s.id.slice(0, 8)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Credential type</Label>
            <Select value={credentialType} onValueChange={setCredentialType}>
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPES.map((t) => (
                  <SelectItem key={t} value={t} className="capitalize">
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              maxLength={140}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-2"
              placeholder="Full Stack Development Internship"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              maxLength={1000}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="issue-date">Issue date</Label>
            <Input
              id="issue-date"
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="expiry-date">Expiry date (optional)</Label>
            <Input
              id="expiry-date"
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="mt-2"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="font-display text-lg">2 · Document & SHA-256 hash</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            onChange={(e) => void onFile(e.target.files?.[0] ?? null)}
          />
          <p className="text-xs text-muted-foreground">
            PDF, PNG, JPEG or WebP up to 10 MB. The document itself is never uploaded to the
            blockchain — only its SHA-256 digest.
          </p>
          {documentHash ? (
            <div className="rounded-md border border-border bg-muted/40 p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                SHA-256 of {file?.name}
              </p>
              <p className="mt-1 break-all font-mono text-xs">{documentHash}</p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="font-display text-lg">3 · Review & wallet</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Row label="Student" value={selectedStudent?.profiles?.full_name ?? "—"} />
            <Row label="Issuer" value={issuer?.organization_name ?? "—"} />
            <Row label="Credential type" value={credentialType} />
            <Row label="Issue date" value={issueDate || "—"} />
            <Row label="Expiry date" value={expiryDate || "No expiry"} />
            <Row label="Document hash" value={documentHash ?? "Not generated"} mono />
            <Row label="Network" value={networkName(expectedChain)} />
            <Row label="Contract" value={getContractAddress() || "Not configured"} mono />
          </dl>

          <WalletConnect />

          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Could not issue credential</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          {progress ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> {progress}
            </div>
          ) : null}

          <Button
            size="lg"
            disabled={issue.isPending || !address || !documentHash || !studentId || !title.trim()}
            onClick={() => issue.mutate()}
          >
            {issue.isPending ? (
              <Loader2 className="mr-1 h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="mr-1 h-4 w-4" />
            )}
            Confirm & submit blockchain transaction
          </Button>
          <p className="text-xs text-muted-foreground">
            The credential is only saved as blockchain verified after the transaction is mined and
            confirmed. Nothing is written to SkillChain before that. Reference hash format:{" "}
            <span className="font-mono">{ZeroHash.slice(0, 10)}…</span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={`mt-1 break-all text-sm capitalize ${mono ? "font-mono normal-case" : ""}`}>
        {value}
      </dd>
    </div>
  );
}
