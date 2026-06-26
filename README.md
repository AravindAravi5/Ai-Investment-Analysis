# 🧠 AI Investment Research Agent

> An advanced, multi-agent AI investment research pipeline that gathers live financial metrics, analyzes news sentiment, crawls the web for company intelligence, and generates a structured investment thesis with interactive Chart.js visualizations.

Built with **Next.js 15**, **LangGraph**, **LangChain**, and styled with a premium **indigo-slate glassmorphism** Tailwind CSS UI.

🌐 **Live Demo**: [ai-investment-analysis.vercel.app](https://ai-investment-analysis.vercel.app)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture & Pipeline Flow](#architecture--pipeline-flow)
- [Specialized Agents](#specialized-agents)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Local Setup & Execution](#local-setup--execution)
- [Environment Variables](#environment-variables-configuration)
- [Running Tests](#running-tests)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

The AI Investment Research Agent is a full-stack agentic application that automates institutional-grade investment research. Given a company name, the system:

1. Resolves it to a stock ticker
2. Fetches live financial metrics (Finnhub)
3. Analyzes recent news sentiment (NewsAPI)
4. Searches the web for business intelligence (Tavily)
5. Synthesizes everything into a structured investment thesis via an LLM

Real-time progress updates are streamed to the UI via **Server-Sent Events (SSE)**, providing a highly interactive research experience.

---

## Architecture & Pipeline Flow

The agent coordinates multiple specialized nodes using **LangGraph**, running research tasks in parallel and feeding results into a synthesis LLM to produce a structured investment report.

```
              ┌──────────────────────────────┐
              │      User Dashboard (UI)     │
              └──────────────┬───────────────┘
                             │ POST /api/research
                             ▼
              ┌──────────────────────────────┐
              │    Server-Sent Events (SSE)  │
              └──────────────┬───────────────┘
                             │
     ┌───────────────────────┼───────────────────────┐
     │   Parallel Fetching   │   Parallel Fetching   │   Parallel Fetching
     ▼                       ▼                       ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ Financial Agent  │  │    News Agent    │  │   Search Agent   │
│  (Finnhub API)   │  │ (NewsAPI + Sent.)│  │ (Tavily Search)  │
└────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘
         │                     │                     │
         └─────────────────────┼─────────────────────┘
                               │ Gathered State
                               ▼
              ┌──────────────────────────────┐
              │      Synthesis LLM Node      │
              │  (OpenAI / OpenRouter GPT)   │
              └──────────────┬───────────────┘
                             │ Structured Thesis (JSON)
                             ▼
              ┌──────────────────────────────┐
              │   Interactive Dashboard &    │
              │     Chart.js Analytics       │
              └──────────────────────────────┘
```

---

## Specialized Agents

| Agent | Data Source | Responsibility |
|---|---|---|
| **Financial Agent** | Finnhub API | Resolves company → ticker; fetches market cap, P/E, price, 52-week range, and 5-year financials (Revenue, Net Income, Debt, Free Cash Flow) |
| **News Sentiment Agent** | NewsAPI | Gathers recent headlines, performs keyword-based sentiment classification, and calculates an overall sentiment score |
| **Web Search Agent** | Tavily Search API | Crawls the web for business model, key products, competitors, and recent developments |
| **Synthesis LLM Agent** | LangChain + OpenAI | Combines all agent outputs into an institutional-grade investment thesis with score, reasoning, strengths, weaknesses, and risks |

---

## Key Features

- **⚡ Agentic Parallel Execution** — Uses `StateGraph` from LangGraph to concurrently query external APIs, minimizing latency
- **📡 Real-Time Progress Streaming** — Server-Sent Events (SSE) push step-by-step updates to the client ("Fetching financials...", "Synthesizing report...")
- **💎 Premium Glassmorphism UI** — Dark backgrounds, neon-indigo gradients, micro-animations, progress trackers, and structured data tables
- **📊 Dynamic Charts** — 5-year historical financials (Revenue vs. Net Income, Debt vs. Cash Flow) rendered with React-Chartjs-2
- **🛡️ Robust Fallback Handling** — Graceful degradation with descriptive warnings if external APIs hit rate limits
- **🔄 OpenRouter & OpenAI Compatibility** — Works with standard OpenAI credentials as well as OpenRouter out-of-the-box

---

## Tech Stack

| Category | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router, TypeScript) |
| **Styling** | Tailwind CSS |
| **Agent Orchestration** | LangGraph Core (`@langchain/langgraph`) |
| **LLM Orchestration** | LangChain Community & Core (`@langchain/core`, `@langchain/openai`) |
| **External APIs** | Tavily Search, Finnhub, NewsAPI |
| **Charts & Visuals** | Chart.js, React-Chartjs-2 |
| **Testing** | Jest, React Testing Library |
| **Deployment** | Vercel |

---

## Local Setup & Execution

### 1. Prerequisites

Ensure you have the following installed:

- [Node.js](https://nodejs.org) **v18+**
- [Git](https://git-scm.com)

### 2. Clone and Install Dependencies

```bash
git clone https://github.com/AravindAravi5/Ai-Investment-Analysis.git
cd Ai-Investment-Analysis
npm install
```

### 3. Environment Variables Configuration

Create a `.env.local` file in the root of the project and add the following:

```env
# OpenAI Key OR OpenRouter Key (starts with sk-or-)
OPENAI_API_KEY=your_openai_or_openrouter_key

# Optional: Specify model (defaults to gpt-4o)
OPENAI_MODEL=gpt-4o

# Data provider integrations
TAVILY_API_KEY=your_tavily_api_key
FINNHUB_API_KEY=your_finnhub_api_key
NEWS_API_KEY=your_news_api_key
```

> **Get your API keys from:**
> - OpenAI: https://platform.openai.com/api-keys
> - OpenRouter: https://openrouter.ai/keys
> - Tavily: https://app.tavily.com
> - Finnhub: https://finnhub.io/dashboard
> - NewsAPI: https://newsapi.org/account

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Running Tests

```bash
npm test
```

This runs all unit and integration tests via **Jest** and **React Testing Library**.

---

## Project Structure

```
Ai-Investment-Analysis/
├── public/                  # Static assets
├── src/                     # Application source code
│   ├── app/                 # Next.js App Router pages & API routes
│   ├── components/          # React UI components
│   ├── agents/              # LangGraph agent definitions
│   └── lib/                 # Utility functions & API clients
├── .env.local               # Environment variables (create this)
├── AGENTS.md                # Agent architecture documentation
├── CLAUDE.md                # Claude-specific instructions
├── jest.config.js           # Jest configuration
├── next.config.ts           # Next.js configuration
├── tailwind.config.ts       # Tailwind CSS configuration
└── tsconfig.json            # TypeScript configuration
```

---

## Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create a new branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m 'Add your feature'`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">
  <p>Built with ❤️ using Next.js, LangGraph, and LangChain</p>
  <p>
    <a href="https://ai-investment-analysis.vercel.app">Live Demo</a> •
    <a href="https://github.com/AravindAravi5/Ai-Investment-Analysis/issues">Report Bug</a> •
    <a href="https://github.com/AravindAravi5/Ai-Investment-Analysis/issues">Request Feature</a>
  </p>
</div>annual financial metrics (Revenues, Net Income, Total Debt, Free Cash Flow) for the last 5 years.
2. **News Sentiment Agent (NewsAPI)**: Gathers recent headlines and descriptions, performs keyword-based classification, and calculates an overall sentiment score for the target company.
3. **Web Search Agent (Tavily Search API)**: Crawls the web for company descriptions, core business models, key products, competitors, and recent developments.
4. **Synthesis LLM Agent (LangChain)**: Pulls all gathered state details together, analyzes the company’s business, financials, and sentiment, and structures a final institutional-grade report containing an overall investment score, reasoning, strengths, weaknesses, and potential risks.

---

## ⚡ Key Features

- **Agentic Parallel Execution**: Leverages `StateGraph` from **LangGraph** to concurrently query external APIs, minimizing processing latency.
- **Real-Time Progress Streaming**: Uses Server-Sent Events (SSE) to update the client application step-by-step (e.g., "Fetching financial metrics...", "Synthesizing report...") to provide a highly interactive UX.
- **Premium Glassmorphism Interface**: Designed with customized dark backgrounds, neon-indigo gradients, micro-animations, progress trackers, and structured data tables.
- **Dynamic Charts**: Renders historical 5-year financials (Revenue vs. Net Income, Debt vs. Cash Flow) using responsive React-Chartjs-2.
- **Robust Exception/Fallback Handling**: Automatically switches to graceful fallbacks and warning descriptions if specific external endpoints run into rate limit errors.
- **OpenRouter & OpenAI Compatibility**: Supports standard OpenAI models as well as OpenRouter credentials out-of-the-box.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router, Tailwind CSS, TypeScript)
- **Agent Orchestration**: LangGraph Core (`@langchain/langgraph`)
- **LLM Orchestration**: LangChain Community & Core (`@langchain/core`, `@langchain/openai`)
- **External APIs**: Tavily Search, Finnhub, NewsAPI
- **Visuals & Charts**: Chart.js, React-Chartjs-2
- **Testing Suite**: Jest, React Testing Library

---

## 🚀 Local Setup & Execution

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org) (v18+) and [Git](https://git-scm.com) installed.

### 2. Clone and Install Dependencies
```bash
git clone https://github.com/AravindAravi5/Ai-Investment-Analysis.git
cd Ai-Investment-Analysis

# Install packages
npm install
```

### 3. Environment Variables Configuration
Create a `.env.local` file in the root of the project:
```env
# OpenAI Key OR OpenRouter Key (starts with sk-or-)
OPENAI_API_KEY=your_openai_or_openrouter_key

# Optional: Specify model (Defaults to gpt-4o or openai/gpt-4o)
OPENAI_MODEL=gpt-4o

# Data provider integrations
TAVILY_API_KEY=your_tavily_api_key
FINNHUB_API_KEY=your_finnhub_api_key
NEWS_API_KEY=your_news_api_key
```

### 4. Running the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Running Tests
To run unit and integration tests:
```bash
npm test
```

