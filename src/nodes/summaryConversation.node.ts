import { SummaryAgent } from "../agents";
import type { GeneralState } from "../state";
import { HumanMessage, SystemMessage } from "langchain";

const CHUNK_SIZE = 10; // Número de mensagens por chunk
const MAX_CHARS_PER_SUMMARY = 500; // Máximo de caracteres por resumo de chunk

interface ChunkSummary {
    chunkIndex: number;
    startIndex: number;
    endIndex: number;
    summary: string;
    messageCount: number;
}

async function summarizeChunk(
    messages: HumanMessage[],
    chunkIndex: number,
    startIndex: number
): Promise<ChunkSummary> {
    const chunkText = messages
        .map((msg, i) => `[${startIndex + i + 1}] ${msg.type}: ${msg.content}`)
        .join('\n\n');

    const summaryPrompt = new SystemMessage(`
    Summarize this part of a sales conversation (messages ${startIndex + 1} to ${startIndex + messages.length}).

    IMPORTANT: Keep under ${MAX_CHARS_PER_SUMMARY} characters.

    Focus on:
    - Salesperson's behavior in this segment
    - Key topics discussed
    - Customer reactions
    - Any objections or concerns raised
    - Progress toward sale

    Conversation segment:
    ${chunkText}
    `);

    const result = await SummaryAgent.invoke({
        messages: [summaryPrompt]
    });

    const summary = (result.messages[result.messages.length - 1] as any).content;

    // Trunca se exceder o limite
    const truncatedSummary = summary.length > MAX_CHARS_PER_SUMMARY
        ? summary.substring(0, MAX_CHARS_PER_SUMMARY - 3) + "..."
        : summary;

    return {
        chunkIndex,
        startIndex,
        endIndex: startIndex + messages.length - 1,
        summary: truncatedSummary,
        messageCount: messages.length
    };
}

export async function summarizeConversation(state: typeof GeneralState) {
    const messages = (state as any).messages as HumanMessage[];

    // Divide em chunks de CHUNK_SIZE mensagens
    const chunks: HumanMessage[][] = [];
    for (let i = 0; i < messages.length; i += CHUNK_SIZE) {
        chunks.push(messages.slice(i, i + CHUNK_SIZE));
    }

    console.log(`Processing ${messages.length} messages in ${chunks.length} chunks of ${CHUNK_SIZE} messages each`);

    // Processa cada chunk em paralelo
    const summaries = await Promise.all(
        chunks.map((chunk, index) =>
            summarizeChunk(chunk, index, index * CHUNK_SIZE)
        )
    );

    const summaryArray = summaries.map(s => s.summary);

    return {
        summaries: summaryArray,
        chunkDetails: summaries,
        totalChunks: summaries.length,
        originalMessageCount: messages.length
    };
}
