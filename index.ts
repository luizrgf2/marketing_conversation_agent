import { HumanMessage } from "@langchain/core/messages"
import { model } from "./src/agents"
import { graph } from "./src/workflow"
import fs from 'fs/promises'


async function main() {
  const input = await fs.readFile('conversa_venda.txt', {
    encoding: 'utf-8'
  })

  // Executa o workflow
  const res = await graph.invoke({userInput: input, detailsToAnalize: [
    "Você deve analisar se o atendente foi amigavel",
    "Você deve analisar se o atendente tem uma boa comunicação em termos de palavras e portugues",
    "Você deve analisar se o atendente consegiu vender",
    "Você deve analisar se o cliente vendeu mais de um produto",
    "Você deve analisar se o vendedor foi direto ao ponto"
  ]})

  console.log("Resultado do workflow:", res.results)

}

await main()