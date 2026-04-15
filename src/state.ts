import { Annotation, MessagesValue, StateSchema } from "@langchain/langgraph";
import {z} from 'zod'

export interface StateInterface {
    messages: string[]
}

// Formato do resultado final para cada critério
export const CriterionResult = z.object({
    criteria: z.string(),
    success: z.boolean(),
    feedback: z.string(),
    score: z.number().optional(), // 0-10, opcional
})

export const GeneralState = new StateSchema({
    userInput: z.string(),
    messages: MessagesValue,
    summaries: z.array(z.string()), // Array de resumos (um por chunk)
    chunkDetails: z.array(z.object({
        chunkIndex: z.number(),
        startIndex: z.number(),
        endIndex: z.number(),
        summary: z.string(),
        messageCount: z.number()
    })).optional(),
    totalChunks: z.number().optional(),
    originalMessageCount: z.number().optional(),
    results: z.array(CriterionResult), // Resultados formatados [{success, feedback}]
    overallScore: z.number().optional(),
    overallFeedback: z.string().optional(),
    detailsToAnalize: z.array(z.string())
})
