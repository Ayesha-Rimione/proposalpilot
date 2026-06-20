import { createFileRoute, useParams, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { getProject, createDocument, extractRequirements } from "@/lib/api.functions";
import { Button } from "@/components/ui/button";
import { Upload, FileText, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/projects/$id/documents")({
  component: DocumentsPage,
});

function DocumentsPage() {
  const { id } = useParams({ from: "/_authenticated/projects/$id" });
  const { T } = useLang();
  const get = useServerFn(getProject);
  const createDoc = useServerFn(createDocument);
  const extract = useServerFn(extractRequirements);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { data } = useQuery({ queryKey: ["project", id], queryFn: () => get({ data: { id } }) });
  const docs: any[] = data?.documents ?? [];

  const onFile = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      setStatus("Reading PDF…");
      const pdfjs = await import("pdfjs-dist");
      const workerSrc = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
      pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

      const buf = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: buf }).promise;
      const pageCount = pdf.numPages;
      let text = "";
      for (let i = 1; i <= pageCount; i++) {
        setStatus(`Reading page ${i}/${pageCount}…`);
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text +=
          `\n\n[Page ${i}]\n` +
          content.items.map((it) => ("str" in it ? (it as { str: string }).str : "")).join(" ");
      }

      setStatus("Saving…");
      const { document, ok } = await createDoc({
        data: { project_id: id, file_name: file.name, extracted_text: text, page_count: pageCount },
      });
      if (!ok) {
        setError("PDF appears image-based. Try a text-searchable PDF.");
        setUploading(false);
        return;
      }

      setStatus("AI extracting requirements…");
      await extract({ data: { document_id: document!.id } });

      setStatus("");
      queryClient.invalidateQueries({ queryKey: ["project", id] });
      queryClient.invalidateQueries({ queryKey: ["requirements", id] });
      queryClient.invalidateQueries({ queryKey: ["readiness", id] });
      navigate({ to: "/projects/$id/requirements", params: { id } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const statusLabel = (s: string) =>
    s === "complete" ? T.statusComplete :
    s === "processing" ? T.statusProcessing :
    s === "failed" ? T.statusFailed : T.statusPending;

  return (
    <div className="space-y-6">
      <div
        className="border-2 border-dashed rounded-lg p-10 text-center space-y-4"
        style={{ borderColor: "#CBD5E1", background: "#F8FAFF" }}
      >
        <Upload className="h-10 w-10 mx-auto" style={{ color: "#64748B" }} />
        <div>
          <h3 style={{ fontWeight: 600, color: "#0F172A" }}>{T.uploadRFP}</h3>
          <p className="text-sm mt-1" style={{ color: "#64748B" }}>{T.uploadSub}</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
          }}
        />
        <Button onClick={() => inputRef.current?.click()} disabled={uploading}>
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" /> {status || T.processingBtn}
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" /> {T.uploadBtn}
            </>
          )}
        </Button>
        {error && (
          <p className="text-sm flex items-center justify-center gap-1" style={{ color: "#DC2626" }}>
            <AlertCircle className="h-4 w-4" /> {error}
          </p>
        )}
      </div>

      {docs.length === 0 ? (
        <div className="text-center text-sm py-6" style={{ color: "#64748B" }}>
          {T.noDocsUpload}
        </div>
      ) : (
        <div className="space-y-2">
          <h3 className="text-sm" style={{ fontWeight: 600, color: "#0F172A" }}>{T.docsHeading}</h3>
          {docs.map((d) => (
            <div
              key={d.id}
              className="flex items-center justify-between p-3 rounded-md bg-white text-sm"
              style={{ border: "1px solid #E2E8F0" }}
            >
              <span className="flex items-center gap-2">
                <FileText className="h-4 w-4" style={{ color: "#64748B" }} />
                <span style={{ color: "#0F172A" }}>{d.file_name}</span>
                {d.page_count && (
                  <span className="text-xs" style={{ color: "#64748B" }}>· {d.page_count} {T.page}</span>
                )}
              </span>
              <DocStatus status={d.processing_status} error={d.error_message} label={statusLabel(d.processing_status)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DocStatus({ status, error, label }: { status: string; error?: string | null; label: string }) {
  if (status === "complete")
    return (
      <span className="flex items-center gap-1 text-xs" style={{ color: "#15803D" }}>
        <CheckCircle2 className="h-3.5 w-3.5" /> {label}
      </span>
    );
  if (status === "processing")
    return (
      <span className="flex items-center gap-1 text-xs" style={{ color: "#92400E" }}>
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> {label}
      </span>
    );
  if (status === "failed")
    return <span className="text-xs" style={{ color: "#DC2626" }}>{error || label}</span>;
  return <span className="text-xs" style={{ color: "#64748B" }}>{label}</span>;
}
