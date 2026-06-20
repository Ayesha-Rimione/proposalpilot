import { createFileRoute } from "@tanstack/react-router";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export const Route = createFileRoute("/api/projects/$id/export-compliance")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const projectId = params.id;
        if (!/^[0-9a-f-]{36}$/i.test(projectId)) {
          return new Response("Bad request", { status: 400 });
        }

        const authHeader = request.headers.get("authorization") ?? "";
        const cookie = request.headers.get("cookie") ?? "";

        // Try bearer token first, then cookie-based token from supabase.auth on the browser
        let token: string | null = null;
        if (authHeader.startsWith("Bearer ")) token = authHeader.slice(7);
        if (!token) {
          const m = cookie.match(/sb-[^=]+-auth-token=([^;]+)/);
          if (m) {
            try {
              const decoded = decodeURIComponent(m[1]);
              const parsed = decoded.startsWith("base64-")
                ? JSON.parse(Buffer.from(decoded.slice(7), "base64").toString())
                : JSON.parse(decoded);
              token = parsed?.access_token ?? null;
            } catch {
              /* ignore */
            }
          }
        }
        if (!token) return new Response("Unauthorized", { status: 401 });

        const SUPABASE_URL = process.env.SUPABASE_URL!;
        const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY!;
        const { createClient } = await import("@supabase/supabase-js");
        const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
          global: { headers: { Authorization: `Bearer ${token}` } },
          auth: { persistSession: false, autoRefreshToken: false },
        });

        const { data: project } = await supabase
          .from("projects")
          .select("name, funder, grant_amount")
          .eq("id", projectId)
          .single();
        if (!project) return new Response("Not found", { status: 404 });

        const { data: rows } = await supabase
          .from("extracted_requirements")
          .select("requirement_text, category, is_mandatory, page_reference, compliance_checks(status, evidence)")
          .eq("project_id", projectId);

        // Sanitize all text (WinAnsi only)
        const sanitize = (s: string) =>
          (s ?? "").replace(/[^\x20-\x7E\n]/g, "?").replace(/\s+/g, " ").trim();

        const pdf = await PDFDocument.create();
        const font = await pdf.embedFont(StandardFonts.Helvetica);
        const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
        const pageWidth = 612;
        const pageHeight = 792;
        const margin = 36;

        let page = pdf.addPage([pageWidth, pageHeight]);
        let y = pageHeight - margin;

        const wrap = (text: string, maxWidth: number, size: number, f = font) => {
          const words = text.split(" ");
          const lines: string[] = [];
          let line = "";
          for (const w of words) {
            const test = line ? `${line} ${w}` : w;
            if (f.widthOfTextAtSize(test, size) > maxWidth) {
              if (line) lines.push(line);
              line = w;
            } else line = test;
          }
          if (line) lines.push(line);
          return lines;
        };

        // Header
        page.drawText(sanitize(`Compliance Matrix — ${project.name}`), {
          x: margin, y, size: 14, font: bold, color: rgb(0, 0, 0),
        });
        y -= 18;
        page.drawText(sanitize(`Generated ${new Date().toLocaleDateString("en-US", { dateStyle: "long" })}`), {
          x: margin, y, size: 9, font, color: rgb(0.4, 0.4, 0.4),
        });
        y -= 24;

        const statusColors: Record<string, [number, number, number]> = {
          MET: [0.85, 0.96, 0.85],
          PARTIAL: [1.0, 0.95, 0.78],
          MISSING: [1.0, 0.86, 0.86],
        };

        for (const r of rows ?? []) {
          const status = r.compliance_checks?.[0]?.status ?? "MISSING";
          const evidence = r.compliance_checks?.[0]?.evidence ?? "";

          const reqLines = wrap(sanitize(r.requirement_text), pageWidth - 2 * margin - 90, 9);
          const metaLine = sanitize(`${r.category} · ${r.is_mandatory ? "mandatory" : "optional"} · ${r.page_reference}`);
          const evLines = evidence ? wrap(sanitize(`Evidence: ${evidence}`), pageWidth - 2 * margin - 90, 8) : [];
          const blockHeight = reqLines.length * 11 + 12 + evLines.length * 10 + 14;

          if (y - blockHeight < margin) {
            page = pdf.addPage([pageWidth, pageHeight]);
            y = pageHeight - margin;
          }

          // Status pill
          const [rC, gC, bC] = statusColors[status];
          page.drawRectangle({
            x: pageWidth - margin - 70,
            y: y - 12,
            width: 70,
            height: 16,
            color: rgb(rC, gC, bC),
          });
          page.drawText(status, {
            x: pageWidth - margin - 70 + 12,
            y: y - 9,
            size: 9,
            font: bold,
            color: rgb(0.15, 0.15, 0.15),
          });

          for (const line of reqLines) {
            page.drawText(line, { x: margin, y, size: 9, font });
            y -= 11;
          }
          y -= 2;
          page.drawText(metaLine, { x: margin, y, size: 8, font, color: rgb(0.45, 0.45, 0.45) });
          y -= 10;
          for (const line of evLines) {
            page.drawText(line, { x: margin, y, size: 8, font, color: rgb(0.3, 0.3, 0.3) });
            y -= 10;
          }
          y -= 6;
        }

        // Footer on last page
        page.drawText(
          sanitize(`ProposalPilot — ${project.funder ?? ""}${project.grant_amount ? ` — Grant value: $${Number(project.grant_amount).toLocaleString()}` : ""}`),
          { x: margin, y: 20, size: 8, font, color: rgb(0.5, 0.5, 0.5) },
        );

        const bytes = await pdf.save();
        return new Response(new Uint8Array(bytes), {
          status: 200,
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="compliance-${projectId}.pdf"`,
          },
        });
      },
    },
  },
});
