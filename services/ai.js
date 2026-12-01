const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": process.env.CLIENT_URL || "http://localhost:3000",
    "X-Title": "CEFR / IELTS App",
  },
});

function cleanJSON(text) {
  return text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .replace(/^[\s\S]*?({)/, "$1")
    .replace(/}(?![\s\S]*})[\s\S]*$/, "}")
    .trim();
}

function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    try {
      return JSON.parse(cleanJSON(text));
    } catch {
      throw new Error("Invalid JSON response from AI provider");
    }
  }
}

async function requestCompletion(prompt, model = "deepseek/deepseek-chat") {
  const response = await openai.chat.completions.create({
    model,
    messages: [
      { role: "system", content: "Return only JSON." },
      { role: "user", content: prompt },
    ],
    temperature: 0.7,
  });

  return safeParse(response.choices[0].message.content);
}

function buildArticlePrompt(type) {
  return `
You are an IELTS/CEFR English content generator.

Generate a long article.

Requirements:
- Type: ${type}
- Length: 400–800 words
- Style: formal, academic (like IELTS reading passage)
- Structure: multiple paragraphs
- Topic: environment / technology / society

IMPORTANT:
- Write like a real IELTS reading text
- Use logical structure and arguments
- Include some less common vocabulary naturally

- Use a unique and creative introduction
- Do NOT start with phrases like "The rapid advancement" or "In recent years"
- Avoid common clichés and repetitive openings
- Each generated text must start differently
- Vary sentence structures and vocabulary
- Write like a human expert, not like a template

- Start the article with ONE of the following styles (choose randomly):
  - a question
  - a surprising fact
  - a short scenario
  - a statistic

Also provide:

1. Full Uzbek translation of the text

2. Vocabulary (exactly 7 words):
For each word include:
- word
- definition (simple English)
- Uzbek translation
- example sentence from the text
- Uzbek translation of the example

STRICT RULE:
Return ONLY valid JSON.
No markdown.
No explanation.
No text outside JSON.

FORMAT:

{
  "text": "",
  "translation": "",
  "vocabulary": [
    {
      "word": "",
      "definition": "",
      "translation": "",
      "example": "",
      "example_translation": ""
    }
  ]
}
`;
}

function buildFlashcardPrompt(type) {
  return `
You are an English grammar exercise generator.

Generate 5 flashcards for ${type}.

Requirements:
- Each card must have between 1 and 3 gaps.
- Gaps should be randomly placed in the dialogue.
- Each gap must include the base verb in brackets (___ (verb)).
- Use real-life situations.
- Mix tenses: Present, Past, Continuous, etc.

STRICT RULES:
- Return ONLY valid JSON.
- No markdown or text outside JSON.

FORMAT:
{
  "cards": [
    {
      "question": {
        "a": "A: ...",
        "b": "B: ..."
      },
      "answer": {
        "correct": "",
        "translation": "",
        "explanation": ""
      }
    }
  ]
}

IMPORTANT:
- translation must be in Uzbek
- explanation must be short (e.g. "Past Simple", "Present Continuous")
`;
}

function buildGrammarTestPrompt(type) {
  return `
You are an English grammar test generator.

Generate 10 grammar test questions for ${type}.

Each question must include:
- One sentence with EXACTLY one gap (____)
- 4 answer options
- Only ONE correct answer

STRICT RULES:
- No translation
- No explanation
- Return ONLY JSON

FORMAT:
{
  "questions": [
    {
      "question": "",
      "options": ["", "", "", ""],
      "correct": ""
    }
  ]
}
If you include anything except JSON, the answer is incorrect.
`;
}

function buildSpeakingPrompt(type) {
  return `
You are an IELTS/CEFR speaking question generator.

Generate 10 short speaking questions for ${type}.

Each question must:
- Be natural and conversational
- Be similar to IELTS Speaking Part 1
- Be short (1 sentence)

Each question must have a category.

Possible categories:
- Work & Studies
- Home & Accommodation
- Hobbies
- Daily Routine
- Friends & Family
- Food
- Travel

STRICT RULES:
- Return ONLY JSON
- No explanations
- No numbering
- No text outside JSON

FORMAT:
{
  "questions": [
    {
      "question": "",
      "category": ""
    }
  ]
}

If you include anything except JSON, the answer is incorrect.
`;
}

async function generateFlashcards(type) {
  return requestCompletion(buildFlashcardPrompt(type));
}

async function generateArticle(type) {
  return requestCompletion(buildArticlePrompt(type));
}

async function generateGrammarTest(type) {
  return requestCompletion(buildGrammarTestPrompt(type));
}

async function generateSpeakingQuestions(type) {
  return requestCompletion(buildSpeakingPrompt(type), "openai/gpt-4o-mini");
}

module.exports = {
  generateArticle,
  generateFlashcards,
  generateGrammarTest,
  generateSpeakingQuestions,
};
