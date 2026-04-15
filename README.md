# Agente de Chat - LangGraph + LM Studio

Agente de chat simples construído com LangGraph integrado com o LM Studio rodando localmente.

## 🚀 Funcionalidades

- Agente de chat usando LangGraph
- Modelo: google/gemma-4-e4b
- API do LM Studio em `http://192.168.100.3:1234`
- Interface web moderna
- Suporte a sessões de chat
- Histórico de conversas

## 📦 Pré-requisitos

- [Bun](https://bun.sh/) instalado
- [LM Studio](https://lmstudio.ai/) rodando em `192.168.100.3:1234` com o modelo `google/gemma-4-e4b`

## 🛠️ Instalação

```bash
bun install
```

## 🎯 Uso

### Interface Web

```bash
bun run index.ts
```

Acesse: http://localhost:3000

### CLI (Terminal)

```bash
bun run chat.ts
```

## 📁 Estrutura do Projeto

```
├── agent.ts       # Lógica do agente LangGraph
├── index.ts       # Servidor web com API
├── chat.ts        # Interface de linha de comando
├── index.html     # Interface web
├── frontend.tsx   # Lógica da interface web
└── package.json   # Dependências
```

## 🔧 Configuração

Para mudar o endpoint do LM Studio, edite o arquivo `agent.ts`:

```typescript
const llm = new ChatOpenAI({
  modelName: "google/gemma-4-e4b",
  openAIApiKey: "lm-studio",
  configuration: {
    baseURL: "http://SEU_ENDERECO:PORTA/v1",
  },
});
```

## 📚 API Endpoints

### POST /api/chat

Envia uma mensagem para o agente.

**Request:**
```json
{
  "message": "Olá, como você está?"
}
```

**Response:**
```json
{
  "response": "Estou bem, obrigado!"
}
```

### GET /api/health

Verifica o status do servidor.

**Response:**
```json
{
  "status": "ok",
  "model": "google/gemma-4-e4b",
  "provider": "LM Studio",
  "endpoint": "http://192.168.100.3:1234"
}
```

## 📝 Licença

MIT
