// ============================================
// Unit Tests for Services (Finance, News, Search)
// ============================================

import { resolveTickerSymbol } from "@/services/finance";

// Mocking Axios globally
jest.mock("axios", () => {
  return {
    create: jest.fn(() => ({
      get: jest.fn().mockImplementation((url) => {
        if (url === "/search") {
          return Promise.resolve({
            data: {
              result: [
                { symbol: "TSLA", type: "Common Stock" }
              ]
            }
          });
        }
        return Promise.resolve({ data: {} });
      })
    })),
    post: jest.fn().mockResolvedValue({
      data: {
        results: [
          { title: "Test competitor", url: "https://test.com", content: "Competes with Apple" }
        ],
        answer: "Test answer"
      }
    }),
    get: jest.fn().mockResolvedValue({
      data: {
        status: "ok",
        articles: [
          { title: "Tesla stock news", description: "Tesla shares soar on record profit", url: "https://news.com", source: { name: "Reuters" }, publishedAt: "2026-01-01" }
        ]
      }
    })
  };
});

describe("Finance Service", () => {
  it("resolves company name to ticker symbol", async () => {
    // Should resolve known ticker Apple directly
    const symbolApple = await resolveTickerSymbol("Apple");
    expect(symbolApple).toBe("AAPL");

    // Should resolve Tesla
    const symbolTesla = await resolveTickerSymbol("Tesla");
    expect(symbolTesla).toBe("TSLA");
  });
});
