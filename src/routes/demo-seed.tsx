import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { seedDemo } from "@/lib/seed.functions";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/demo-seed")({
  ssr: false,
  component: SeedPage,
});

function SeedPage() {
  const run = useServerFn(seedDemo);
  const [result, setResult] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await run());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-lg space-y-4">
        <h1 className="text-xl font-bold">Demo seed</h1>
        <p className="text-sm text-muted-foreground">
          Creates demo user <code className="px-1 bg-muted">sarah@proposalpilot.demo</code> /{" "}
          <code className="px-1 bg-muted">Demo1234!</code> with a fully populated HUD CDBG project
          (31 requirements, compliance matrix, readiness score ~62). Idempotent.
        </p>
        <Button onClick={go} disabled={loading}>
          {loading ? "Seeding…" : "Run seed"}
        </Button>
        {error && <pre className="text-xs text-destructive whitespace-pre-wrap">{error}</pre>}
        {result != null && (
          <pre className="text-xs bg-muted p-3 rounded overflow-auto">{JSON.stringify(result, null, 2)}</pre>
        )}
      </div>
    </div>
  );
}
