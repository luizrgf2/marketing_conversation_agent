import { END, START, StateGraph } from "@langchain/langgraph";
import { GeneralState } from "./state";
import { splitMessages } from "./nodes/splitMessages.node";
import { summarizeConversation } from "./nodes/summaryConversation.node";
import { validateCriteria } from "./nodes/validateCriteria.node";
import { AnalisesMessage } from "./nodes/analisesConversation.node";

export const graph = new StateGraph(GeneralState)
    .addNode("split_message", splitMessages)
    .addNode("summarize_conversation", summarizeConversation)
    .addNode("validate_criteria", validateCriteria)
    .addEdge(START, 'split_message')
    .addEdge('split_message', 'summarize_conversation')
    .addEdge('summarize_conversation', 'validate_criteria')
    .addEdge('validate_criteria', END)
    .compile()

