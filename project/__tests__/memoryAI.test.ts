import { generateAIResponse } from "@/app/ai/memoryAI";

/* ---- mock supabase ---- */
const mockSelect = jest.fn();

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn(() => ({
      select: mockSelect,
    })),
  },
}));

beforeEach(() => jest.clearAllMocks());

function mockMemory(rows: { key: string; value: string }[]) {
  mockSelect.mockResolvedValue({ data: rows, error: null });
}

function mockMemoryError() {
  mockSelect.mockResolvedValue({
    data: null,
    error: { message: "db error" },
  });
}

/* ---- tests ---- */

describe("generateAIResponse", () => {
  it("returns error message when supabase query fails", async () => {
    mockMemoryError();
    const res = await generateAIResponse("hello");
    expect(res).toBe("AI memory system encountered an issue.");
  });

  // --- greeting ---

  it("returns stored greeting for 'hello'", async () => {
    mockMemory([{ key: "greeting", value: "Hi there!" }]);
    const res = await generateAIResponse("hello");
    expect(res).toBe("Hi there!");
  });

  it("returns stored greeting for 'hi'", async () => {
    mockMemory([{ key: "greeting", value: "Hi there!" }]);
    const res = await generateAIResponse("Hi");
    expect(res).toBe("Hi there!");
  });

  it("returns stored greeting for 'hey'", async () => {
    mockMemory([{ key: "greeting", value: "Hi there!" }]);
    const res = await generateAIResponse("hey");
    expect(res).toBe("Hi there!");
  });

  it("returns default greeting when no memory", async () => {
    mockMemory([]);
    const res = await generateAIResponse("hello");
    expect(res).toContain("Welcome to our business platform");
  });

  // --- pricing ---

  it("returns stored pricing for 'price'", async () => {
    mockMemory([{ key: "pricing", value: "$10/mo" }]);
    const res = await generateAIResponse("What is the price?");
    expect(res).toBe("$10/mo");
  });

  it("returns stored pricing for 'pricing'", async () => {
    mockMemory([{ key: "pricing", value: "$10/mo" }]);
    const res = await generateAIResponse("show pricing");
    expect(res).toBe("$10/mo");
  });

  it("returns stored pricing for 'cost'", async () => {
    mockMemory([{ key: "pricing", value: "$10/mo" }]);
    const res = await generateAIResponse("how much does it cost");
    expect(res).toBe("$10/mo");
  });

  it("returns default pricing when no memory", async () => {
    mockMemory([]);
    const res = await generateAIResponse("What is the price?");
    expect(res).toContain("Pricing depends on the requested service");
  });

  // --- delivery ---

  it("returns stored delivery for 'delivery'", async () => {
    mockMemory([{ key: "delivery", value: "Next day!" }]);
    const res = await generateAIResponse("delivery info");
    expect(res).toBe("Next day!");
  });

  it("matches 'shipping' to greeting branch because it contains 'hi'", async () => {
    mockMemory([
      { key: "greeting", value: "G" },
      { key: "delivery", value: "Next day!" },
    ]);
    // "shipping" contains "hi" → greeting branch wins
    const res = await generateAIResponse("shipping options");
    expect(res).toBe("G");
  });

  it("returns stored delivery for a message with only 'delivery'", async () => {
    mockMemory([{ key: "delivery", value: "Next day!" }]);
    const res = await generateAIResponse("delivery status");
    expect(res).toBe("Next day!");
  });

  it("returns default delivery when no memory", async () => {
    mockMemory([]);
    const res = await generateAIResponse("delivery time");
    expect(res).toContain("2–5 business days");
  });

  // --- support ---

  it("returns stored support for 'support'", async () => {
    mockMemory([{ key: "support", value: "24/7 support" }]);
    const res = await generateAIResponse("support contact");
    expect(res).toBe("24/7 support");
  });

  it("returns stored support for 'help'", async () => {
    mockMemory([{ key: "support", value: "24/7 support" }]);
    const res = await generateAIResponse("I need help");
    expect(res).toBe("24/7 support");
  });

  it("returns default support when no memory", async () => {
    mockMemory([]);
    const res = await generateAIResponse("help please");
    expect(res).toContain("support team is available");
  });

  // --- jobs ---

  it("returns stored jobs for 'job'", async () => {
    mockMemory([{ key: "jobs", value: "We're hiring!" }]);
    const res = await generateAIResponse("any job openings?");
    expect(res).toBe("We're hiring!");
  });

  it("returns stored jobs for 'work'", async () => {
    mockMemory([{ key: "jobs", value: "We're hiring!" }]);
    const res = await generateAIResponse("looking for work");
    expect(res).toBe("We're hiring!");
  });

  it("returns stored jobs for 'career'", async () => {
    mockMemory([{ key: "jobs", value: "We're hiring!" }]);
    const res = await generateAIResponse("career opportunities");
    expect(res).toBe("We're hiring!");
  });

  it("returns default jobs when no memory", async () => {
    mockMemory([]);
    const res = await generateAIResponse("career opportunities");
    expect(res).toContain("Jobs section");
  });

  // --- fallback ---

  it("returns advanced fallback with greeting when memory exists but no keyword match", async () => {
    mockMemory([{ key: "greeting", value: "Hi from Biz!" }]);
    const res = await generateAIResponse("random unrecognized query");
    expect(res).toContain("Hi from Biz!");
    expect(res).toContain("business assistant is here to help");
  });

  it("returns fallback with default welcome when greeting not in memory", async () => {
    mockMemory([{ key: "pricing", value: "$5" }]);
    const res = await generateAIResponse("random unrecognized query");
    expect(res).toContain("Welcome to our business");
    expect(res).toContain("human representative");
  });

  // --- default (empty memory, no keyword) ---

  it("returns default response when no memory and no keyword match", async () => {
    mockMemory([]);
    // avoid words containing 'hi' (e.g. "something" contains "hi")
    const res = await generateAIResponse("lorem ipsum dolor");
    expect(res).toBe(
      "Thank you for contacting us. A representative will respond shortly."
    );
  });

  // --- case-insensitivity ---

  it("matches keywords case-insensitively", async () => {
    mockMemory([{ key: "greeting", value: "Howdy!" }]);
    const res = await generateAIResponse("HELLO THERE");
    expect(res).toBe("Howdy!");
  });

  // --- priority: first matching branch wins ---

  it("greeting takes priority over later branches", async () => {
    mockMemory([
      { key: "greeting", value: "G" },
      { key: "support", value: "S" },
    ]);
    // "hello" matches greeting, "help" matches support — greeting wins
    const res = await generateAIResponse("hello help");
    expect(res).toBe("G");
  });
});
