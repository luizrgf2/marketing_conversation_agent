import { graph } from "./src/workflow";

interface AnalyzeRequest {
  conversation: string;
  criteria: string[];
}

interface AnalyzeResponse {
  success: boolean;
  processingTime?: number;
  results?: any[];
  overallScore?: number;
  overallFeedback?: string;
  metadata?: {
    chunksProcessed?: number;
    originalMessages?: number;
  };
  error?: string;
}

const PORT = 3000;

// Serve o arquivo HTML da interface
const htmlFile = Bun.file("api-client.html");

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);

    // CORS
    if (req.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        }
      });
    }

    // Serve interface HTML
    if (url.pathname === "/" && req.method === "GET") {
      return new Response(htmlFile);
    }

    // Health check
    if (url.pathname === "/health" && req.method === "GET") {
      return Response.json({
        status: "ok",
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage()
      });
    }

    // Analisar conversa
    if (url.pathname === "/api/analyze" && req.method === "POST") {
      try {
        const body = await req.json() as AnalyzeRequest;

        // Validação básica
        if (!body.conversation || !body.criteria || !Array.isArray(body.criteria)) {
          return Response.json({
            success: false,
            error: "Missing required fields: conversation (string) and criteria (array)"
          } as AnalyzeResponse, { status: 400 });
        }

        console.log(`📊 Analisando conversa com ${body.criteria.length} critérios...`);

        const startTime = Date.now();

        // Executa o workflow
        const result = await graph.invoke({
          userInput: body.conversation,
          detailsToAnalize: body.criteria
        });

        const processingTime = Date.now() - startTime;

        console.log(`✅ Análise concluída em ${processingTime}ms`);
        console.log(`📈 Score geral: ${result.overallScore?.toFixed(1)}/10`);

        return Response.json({
          success: true,
          processingTime,
          results: result.results,
          overallScore: result.overallScore,
          overallFeedback: result.overallFeedback,
          metadata: {
            chunksProcessed: result.totalChunks,
            originalMessages: result.originalMessageCount
          }
        } as AnalyzeResponse);

      } catch (error) {
        console.error("❌ Erro na análise:", error);

        return Response.json({
          success: false,
          error: error instanceof Error ? error.message : "Unknown error"
        } as AnalyzeResponse, { status: 500 });
      }
    }

    // 404
    return Response.json({
      success: false,
      error: "Not Found"
    } as AnalyzeResponse, { status: 404 });
  }
});

console.log(`
🚀 API REST do Agente de Análise de Conversas

📍 Interface Web: http://localhost:${PORT}
📍 API Endpoint: POST http://localhost:${PORT}/api/analyze
📍 Health Check: GET http://localhost:${PORT}/health

💡 Para testar:
   1. Abra http://localhost:${PORT} no navegador
   2. Cole a conversa e adicione critérios
   3. Clique em "Analisar Conversa"

📡 Servidor rodando em http://localhost:${PORT}
`);

export { server };
