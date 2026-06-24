# 🧠 AI Investment Research Agent

An advanced, multi-agent AI investment research pipeline that gathers live financial metrics, reviews recent news sentiment, crawls the web for general company intelligence, and generates a structured investment thesis with Chart.js visualizations.

Built with **Next.js 15**, **LangGraph**, **LangChain**, and styled using premium **indigo-slate glassmorphism** Tailwind CSS layouts.

---

## 🏗️ Architecture & Pipeline Flow

The agent coordinates multiple specialized nodes using **LangGraph**, which runs research tasks in parallel and feeds their output into a synthesis LLM to construct a professional, structured investment thesis.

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
         │ (Parallel Fetching)   │ (Parallel Fetching)   │ (Parallel Fetching)
         ▼                       ▼                       ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ Financial Agent  │    │    News Agent    │    │   Search Agent   │
│  (Finnhub API)   │    │ (NewsAPI + Sent.)│    │ (Tavily Search)  │
└────────┬─────────┘    └────────┬─────────┘    └────────┬─────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │ Gathered State
                                 ▼
                  ┌──────────────────────────────┐
                  │      Synthesis LLM Node      │
                  │   (OpenAI / OpenRouter GPT)  │
                  └──────────────┬───────────────┘
                                 │ Structured Thesis (JSON)
                                 ▼
                  ┌──────────────────────────────┐
                  │   Interactive Dashboard &    │
                  │     Chart.js analytics       │
                  └──────────────────────────────┘
```

### Specialized Agents:
1. **Financial Agent (Finnhub API)**: Resolves company names to stock tickers, fetches current market caps, P/E ratios, prices, 52-week ranges, and historical annual financial metrics (Revenues, Net Income, Total Debt, Free Cash Flow) for the last 5 years.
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

---

## 📦 Deployment to Vercel

1. Push your updated code to your GitHub Repository:
   ```bash
   git add .
   git commit -m "feat: complete investment research agent with langgraph"
   git push -u origin master
   ```
2. Import the repo into your Vercel Dashboard.
3. Configure the environment variables in Vercel's project settings.
4. Deploy!
