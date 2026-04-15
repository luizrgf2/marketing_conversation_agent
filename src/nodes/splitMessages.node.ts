import { HumanMessage } from "@langchain/core/messages";
import type { GeneralState } from "../state";

export function splitMessages(state: typeof GeneralState) {
    const messages = (state as any).userInput.split("\n") as string[]
    return {
        messages: messages.map(m=> new HumanMessage(m))
    }
}