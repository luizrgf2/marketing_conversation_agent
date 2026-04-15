import { ChatOpenAI } from "@langchain/openai";
import { createAgent } from "langchain";

export const model = new ChatOpenAI({
    model: "google/gemma-4-e4b",
    apiKey: "",
    configuration: {
        baseURL: "http://192.168.100.3:1234/v1"
    },
    temperature: 0.7,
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
