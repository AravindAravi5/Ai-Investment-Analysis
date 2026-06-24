// ============================================
// API Route — /api/research (SSE Streaming via LangGraph)
// ============================================

import { NextRequest } from "next/server";
import { investmentAgent } from "@/lib/agent";
import { InvestmentReport } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body || !body.company || typeof body.company !== "string") {
      return new Response(JSON.stringify({ error: "Missing or invalid company name" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const company = body.company.trim();

    // Create a readable stream for Server-Sent Events
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (data: { type: string; step?: string; report?: InvestmentReport; message?: string }) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        };

        try {
          // Start the LangGraph workflow streaming
          const eventStream = await investmentAgent.stream({
            company,
            financialData: null,
            newsData: null,
            companyResearch: null,
            report: null,
            errors: [],
          }, { streamMode: "updates" });

          // Send initial step progress
          sendEvent({ type: "progress", step: "fetching_financials" });

          let resolvedFetches = 0;
          let finalReport: InvestmentReport | null = null;

          for await (const chunk of eventStream) {
            // Check if any of the three parallel fetch nodes completed
            if (chunk.fetchFinancials || chunk.fetchNews || chunk.fetchResearch) {
              resolvedFetches++;
              if (resolvedFetches === 1) {
                sendEvent({ type: "progress", step: "fetching_news" });
              } else if (resolvedFetches === 2) {
                sendEvent({ type: "progress", step: "researching_company" });
              } else if (resolvedFetches === 3) {
                sendEvent({ type: "progress", step: "generating_report" });
              }
            }

            if (chunk.generateReport) {
              finalReport = chunk.generateReport.report;
            }
          }

          if (finalReport) {
            sendEvent({ type: "complete", report: finalReport });
          } else {
            throw new Error("Research workflow failed to produce a final report.");
          }
          controller.close();
        } catch (error: unknown) {
          console.error("Stream execution error:", error);
          const errorMessage = error instanceof Error ? error.message : String(error);
          sendEvent({ type: "error", message: errorMessage || "Internal Agent Error" });
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error: unknown) {
    console.error("[API] POST Route failed:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ error: errorMessage || "Internal Server Error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}


