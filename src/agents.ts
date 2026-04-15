import { ChatOpenAI } from "@langchain/openai";
import { createAgent } from "langchain";

// Configuração do modelo via variáveis de ambiente
const MODEL_NAME = process.env.MODEL_NAME || "google/gemma-4-e4b";
const API_KEY = process.env.API_KEY || "";
const BASE_URL = process.env.BASE_URL || "http://192.168.100.3:1234/v1";
const TEMPERATURE = parseFloat(process.env.TEMPERATURE || "0.7");

export const model = new ChatOpenAI({
    model: MODEL_NAME,
    apiKey: API_KEY,
    configuration: {
        baseURL: BASE_URL
    },
    temperature: TEMPERATURE,
})


export const AnalisesAgent =  createAgent({
    model,
    name: "Agent analizer",
    systemPrompt: "you are agent that must analises long conversations to give a feedbacks to improve my sales"
})

export const SummaryAgent = createAgent({
    model,
    name: "Agent summarizer",
    systemPrompt: `You are a specialist in summarizing sales conversations.
Your task is to create concise, focused summaries that capture the most important elements for quality analysis.

Focus on:
- Salesperson's communication style and tone
- Sales techniques used
- Key objections and how they were handled
- Customer reactions and engagement level
- Final outcome (sale made or lost)

Keep summaries under {max_chars} characters while preserving all critical information.`
})
