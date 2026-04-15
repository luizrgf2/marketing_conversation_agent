import { createAgentExecutor } from "@langchain/langgraph/prebuilt";
import { AnalisesAgent, model } from "../agents";
import type { GeneralState } from "../state";
import { HumanMessage, SystemMessage } from "langchain";

export async function AnalisesMessage(state: typeof GeneralState) {
    const messages = (state as any).messages as HumanMessage[]

    const res = await AnalisesAgent.invoke(state as any)

    return {
        output: res.messages
    }
}