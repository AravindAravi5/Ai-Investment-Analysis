import { extractIndustry } from "@/services/search";

describe("Search Industry Extractor", () => {
  it("extracts specific industries correctly based on keywords", () => {
    const electricVehicles = extractIndustry("Our company manufactures electric vehicle models and batteries.");
    expect(electricVehicles).toBe("Electric Vehicles & Clean Energy");

    const banking = extractIndustry("We provide banking services and digital wealth management.");
    expect(banking).toBe("Banking & Finance");
  });

  it("extracts Artificial Intelligence when the standalone word AI is present", () => {
    const aiIndustry = extractIndustry("The firm specializes in advanced AI algorithms.");
    expect(aiIndustry).toBe("Artificial Intelligence");
  });

  it("does not extract Artificial Intelligence from words containing the substring 'ai'", () => {
    // 'retail' contains 'ai'
    const retailIndustry = extractIndustry("The business is a major retail apparel brand.");
    expect(retailIndustry).not.toBe("Artificial Intelligence");
    expect(retailIndustry).toBe("Retail");

    // 'container' contains 'ai'
    const unknownIndustry = extractIndustry("This is a container shipping enterprise.");
    expect(unknownIndustry).toBe("Technology"); // fallback
  });
});
