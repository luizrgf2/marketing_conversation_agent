# 🤖 Agente de Análise de Conversas de Vendas

Sistema automatizado para analisar conversas de vendas usando IA, com processamento inteligente em chunks e validação por múltiplos critérios personalizados.

## 🎯 O que é?

Este agente utiliza **LangGraph** e **LLMs** para analisar automaticamente conversas de vendas e avaliar se os atendentes seguem determinados critérios de qualidade, como:

- ✅ Ser amigável e educado
- ✅ Ter boa comunicação
- ✅ Conseguir fechar vendas
- ✅ Tratar objeções adequadamente
- ✅ Seguir script de vendas

Ou qualquer critério personalizado que você definir!

## 🏗️ Como Funciona

```
Conversa Completa (ex: 30 mensagens)
    ↓
[1] Divide em chunks de 10 mensagens
    ↓
[2] Resume cada chunk (máx 500 caracteres)
    ↓
[3] Analisa cada critério em todos os resumos
    ↓
[4] Retorna {success, feedback} para cada critério
```

### Economia de Tokens

| Abordagem | Tokens | Economia |
|-----------|--------|----------|
| Conversa completa (30 msgs) | ~4.500 | - |
| Com resumos em chunks | ~750 | **83%** |

## 📦 Instalação

```bash
# Clone o repositório
git clone <repo-url>
cd marketing_conversation_agent

# Instala dependências
bun install
```

## ⚙️ Configuração

Crie um arquivo `.env` na raiz do projeto:

```bash
cp .env.example .env
```

Edite o `.env` com suas configurações:

```env
# Modelo de IA
MODEL_NAME=google/gemma-4-e4b

# API Key (vazio para LM Studio local)
API_KEY=

# Base URL
BASE_URL=http://192.168.100.3:1234/v1

# Temperatura (0.0 - 1.0)
TEMPERATURE=0.7
```

### Modelos Compatíveis

- **LM Studio** (local): `http://localhost:1234/v1`
- **Ollama** (local): `http://localhost:11434/v1`
- **OpenAI**: `https://api.openai.com/v1` + API key
- **Anthropic**: Via SDK
- **Qualquer provedor OpenAI-compatible**

## 🚀 Como Testar

### Opção 1: Interface Web (Mais Fácil)

```bash
# Inicia o servidor com interface web
bun run server
```

Abra no navegador: **http://localhost:3000**

1. Cole a conversa no campo de texto
2. Adicione os critérios de análise
3. Clique em "Analisar Conversa"
4. Veja os resultados em tempo real

### Opção 2: API REST

```bash
# Inicia o servidor
bun run server
```

```bash
# Faz uma requisição de análise
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "conversation": "Atendente: Olá! Bom dia!\nCliente: Oi, queria saber sobre o plano premium.\nAtendente: Claro! O plano premium oferece suporte 24/7.\nCliente: Quanto custa?\nAtendente: R$ 99,90 por mês com 50% off no primeiro trimestre!\nCliente: Hmm, vou pensar.\nAtendente: Sem problemas! Promoção válida até sexta.",
    "criteria": [
      "Você deve analisar se o atendente foi amigável",
      "Você deve analisar se o atendente tem boa comunicação"
    ]
  }'
```

### Opção 3: Teste Direto

Use os arquivos de exemplo:

```bash
# Conversa de vendas BEM-SUCEDIDA
bun test < conversa_venda.txt

# Conversa de vendas MAL-SUCEDIDA
bun test < conversa_venda_falha.txt
```

## 📊 Formato da Resposta

```json
{
  "success": true,
  "processingTime": 5234,
  "results": [
    {
      "criteria": "Você deve analisar se o atendente foi amigável",
      "success": true,
      "feedback": "Atendido em 2/3 partes. Atendente receptivo. Manteve tom cordial.",
      "score": 7.5
    },
    {
      "criteria": "Você deve analisar se o atendente conseguiu vender",
      "success": false,
      "feedback": "Não atendido (1/3). Não apresentou demo. Não fechou venda.",
      "score": 3.0
    }
  ],
  "overallScore": 5.25,
  "overallFeedback": "1/2 critérios foram atendidos. Score geral: 5.3/10",
  "metadata": {
    "chunksProcessed": 3,
    "originalMessages": 30
  }
}
```

## 📁 Estrutura do Projeto

```
├── src/
│   ├── agents.ts              # Agentes (Summary, Analysis)
│   ├── state.ts               # Schema do estado
│   ├── workflow.ts            # Grafo LangGraph
│   └── nodes/
│       ├── summaryConversation.node.ts   # Resumo em chunks
│       ├── validateCriteria.node.ts      # Validação de critérios
│       └── analisesConversation.node.ts  # Análise completa
├── server.ts                  # API + Interface Web
├── api-client.html            # Interface web
├── .env.example               # Exemplo de configuração
├── conversa_venda.txt         # Exemplo: venda bem-sucedida
├── conversa_venda_falha.txt   # Exemplo: venda mal-sucedida
└── package.json
```

## 🔧 Personalização

### Alterar Tamanho dos Chunks

Edite `src/nodes/summaryConversation.node.ts`:

```typescript
const CHUNK_SIZE = 10; // Mensagens por chunk
const MAX_CHARS_PER_SUMMARY = 500; // Máximo por resumo
```

### Adicionar Novos Critérios

Simplesmente adicione no array `criteria`:

```typescript
criteria: [
  "Você deve analisar se o atendente foi amigável",
  "Você deve analisar se o atendente mencionou a demo",
  "Você deve analisar se o atendente tratou objeções de preço",
  // ... seus critérios personalizados
]
```

### Alterar Comportamento dos Agents

Edite `src/agents.ts` para customizar os system prompts.

## 🧪 Exemplos de Conversas

### Conversa de Venda Bem-Sucedida

Veja `conversa_venda.txt` - Exemplo de atendimento:
- ✅ Amigável e educado
- ✅ Boa comunicação
- ✅ Fechou a venda
- ✅ Tratou objeções adequadamente

### Conversa de Venda Mal-Sucedida

Veja `conversa_venda_falha.txt` - Exemplo de atendimento:
- ❌ Grosseiro e agressivo
- ❌ Má comunicação
- ❌ Perdeu a venda
- ❌ Não tratou objeções

## 📈 Endpoints da API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/` | Interface web |
| GET | `/health` | Health check |
| POST | `/api/analyze` | Analisar conversa |

## 🐛 Troubleshooting

### Erro: "Model not found"
- Verifique se `MODEL_NAME` no `.env` está correto
- Confirme que o modelo está disponível no seu provedor

### Erro: "Connection refused"
- Verifique se `BASE_URL` no `.env` está correta
- Confirme que o provedor está rodando

### Resultados muito lentos
- Tente reduzir `CHUNK_SIZE` (mais chunks menores)
- Use um modelo mais rápido
- Considere usar provedor com API mais rápida

## 📝 Licença

MIT

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues e pull requests.

---

**Desenvolvido com ❤️ usando LangGraph + Bun**
