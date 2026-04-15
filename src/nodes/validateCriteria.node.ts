import { JsonOutputParser, parsePartialJson } from "@langchain/core/output_parsers";
import { AnalisesAgent } from "../agents";
import type { GeneralState } from "../state";
import { SystemMessage } from "langchain";
import { JsonOutputToolsParser } from "@langchain/core/output_parsers/openai_tools";

interface ChunkAnalysis {
    chunkIndex: number;
    criterionMet: boolean;
    evidence: string;
    score: number; // 0-10
}

interface CriterionAnalysis {
    criteria: string;
    success: boolean;
    feedback: string;
    score: number;
    chunkAnalyses: ChunkAnalysis[];
}

async function analyzeCriterionAcrossChunks(
    criterion: string,
    summaries: string[]
): Promise<CriterionAnalysis> {
    // Analisa cada chunk para este critério
    const chunkAnalyses: ChunkAnalysis[] = [];

    for (let i = 0; i < summaries.length; i++) {
        const summary = summaries[i];

        const analysisPrompt = new SystemMessage(`
        Analyze this part of a sales conversation against the criterion: "${criterion}"

        Conversation part ${i + 1}/${summaries.length}:
        ${summary}

        Provide:
        1. CRITERION_MET: true if this part meets the criterion
        2. EVIDENCE: brief explanation in ONE sentence (max 20 words)
        3. SCORE: 0-10 for this part

        Respond in JSON format:
        {
            "criterionMet": true/false,
            "evidence": "one sentence explanation",
            "score": 0-10
        }
        `);

        try {
            const result = await AnalisesAgent.invoke({
                messages: [analysisPrompt]
            });

            const parser = new JsonOutputParser()
            const response = result.messages[result.messages.length - 1];
            const parsed: any = await parser.invoke(response?.content as string)

            chunkAnalyses.push({
                chunkIndex: i,
                criterionMet: parsed.criterionMet,
                evidence: parsed.evidence,
                score: parsed.score
            });
        } catch (error) {
            console.error(`Error analyzing chunk ${i} for criterion "${criterion}":`, error);
            chunkAnalyses.push({
                chunkIndex: i,
                criterionMet: false,
                evidence: "Failed to analyze",
                score: 0
            });
        }
    }

    // Agrega os resultados de todos os chunks
    const totalScore = chunkAnalyses.reduce((sum, ca) => sum + ca.score, 0);
    const averageScore = totalScore / chunkAnalyses.length;
    const metCount = chunkAnalyses.filter(ca => ca.criterionMet).length;
    const overallMet = metCount > chunkAnalyses.length / 2; // Maioria dos chunks

    // Feedback curto e direto (max 2 frases)
    let feedback = "";
    if (overallMet) {
        const bestChunks = chunkAnalyses
            .filter(ca => ca.criterionMet)
            .slice(0, 2);
        feedback = `Atendido em ${metCount}/${chunkAnalyses.length} partes. ${bestChunks.map(ca => ca.evidence).join(". ")}`;
    } else {
        const worstChunks = chunkAnalyses
            .filter(ca => !ca.criterionMet)
            .slice(0, 2);
        feedback = `Não atendido (${metCount}/${chunkAnalyses.length}). ${worstChunks.map(ca => ca.evidence).join(". ")}`;
    }

    // Trunca se ainda estiver muito longo
    if (feedback.length > 200) {
        feedback = feedback.substring(0, 197) + "...";
    }

    return {
        criteria: criterion,
        success: overallMet,
        feedback,
        score: averageScore,
        chunkAnalyses
    };
}

export async function validateCriteria(state: typeof GeneralState) {
    const summaries = (state as any).summaries as string[];
    const detailsToAnalize = (state as any).detailsToAnalize as string[];

    console.log(`Analyzing ${detailsToAnalize.length} criteria across ${summaries.length} conversation chunks`);

    // Analisa cada critério em paralelo (mas cada critério analisa todos os chunks sequencialmente)
    const results = await Promise.all(
        detailsToAnalize.map(criterion =>
            analyzeCriterionAcrossChunks(criterion, summaries)
        )
    );

    // Calcula score geral
    const overallScore = results.reduce((sum, r) => sum + r.score, 0) / results.length;

    // Feedback geral
    const successCount = results.filter(r => r.success).length;
    const overallFeedback = `${successCount}/${results.length} critérios foram atendidos. Score geral: ${overallScore.toFixed(1)}/10`;

    // Formata resultados no formato [{success, feedback}]
    const formattedResults = results.map(r => ({
        criteria: r.criteria,
        success: r.success,
        feedback: r.feedback,
        score: r.score
    }));

    return {
        results: formattedResults,
        overallScore,
        overallFeedback
    };
}
