import { analyzeSentiment } from "@/services/news";

describe("News Sentiment Analyzer", () => {
  it("classifies positive text correctly", () => {
    const result = analyzeSentiment("Tesla reported a record profit and surge in annual growth.");
    expect(result.sentiment).toBe("positive");
    expect(result.score).toBeGreaterThan(0.2);
  });

  it("classifies negative text correctly", () => {
    const result = analyzeSentiment("The company faces a severe lawsuit risk and downgrade.");
    expect(result.sentiment).toBe("negative");
    expect(result.score).toBeLessThan(-0.2);
  });

  it("classifies neutral text correctly", () => {
    const result = analyzeSentiment("The company announced its regular scheduled board meeting.");
    expect(result.sentiment).toBe("neutral");
    expect(result.score).toBe(0);
  });

  it("handles mixed keywords dynamically", () => {
    const result = analyzeSentiment("While they had profit, they also faced a lawsuit and layoff.");
    expect(result.score).toBeDefined();
  });
});
