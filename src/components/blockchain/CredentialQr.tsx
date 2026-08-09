import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { verificationUrl } from "@/lib/blockchain/config";

/** QR code holding only the public verification URL — no private data. */
export function CredentialQr({
  credentialId,
  size = 160,
  showActions = true,
}: {
  credentialId: string;
  size?: number;
  showActions?: boolean;
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const url = verificationUrl(credentialId);

  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(url, { width: size * 2, margin: 1 }).then((d) => {
      if (active) setDataUrl(d);
    });
    return () => {
      active = false;
    };
  }, [url, size]);

  if (!dataUrl) return <div className="rounded-md bg-muted" style={{ width: size, height: size }} />;

  return (
    <div className="flex flex-col items-center gap-2">
      <img
        src={dataUrl}
        alt={`QR code linking to the public verification page for credential ${credentialId}`}
        width={size}
        height={size}
        className="rounded-md border border-border bg-white p-2"
      />
      {showActions ? (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const a = document.createElement("a");
              a.href = dataUrl;
              a.download = `skillchain-${credentialId}.png`;
              a.click();
            }}
          >
            <Download className="mr-1 h-3.5 w-3.5" /> QR
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void navigator.clipboard.writeText(url);
              toast.success("Verification link copied");
            }}
          >
            <Copy className="mr-1 h-3.5 w-3.5" /> Link
          </Button>
        </div>
      ) : null}
    </div>
  );
}
