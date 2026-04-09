import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

interface ClarificationQuestion {
  id: string;
  question: string;
  suggestions: string[];
}

interface AnalyzeResponse {
  questions: ClarificationQuestion[];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt } = body as { prompt?: string };

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json(
        { error: 'A non-empty prompt string is required.' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const systemMessage = `You are an AI agent creation assistant for a Solana-based autonomous AI agent platform called AgentFi.

Analyze the user's prompt for creating a Solana-based autonomous AI agent.

If the prompt is vague, ambiguous, or missing important details (such as specific tokens, price thresholds, schedules, risk levels, actions, notification preferences, or wallet addresses), generate 1-3 clarifying questions to help refine the agent configuration.

Each question should have:
- An "id" field (e.g., "q1", "q2", "q3")
- A "question" field with a clear, concise question
- A "suggestions" field with 2-4 example answers as clickable options

If the prompt is clear enough and has sufficient detail, return an empty questions array.

Respond ONLY in valid JSON format — no markdown, no code fences, no extra text:
{ "questions": [{ "id": "q1", "question": "...", "suggestions": ["option1", "option2", "option3"] }] }`;

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: systemMessage },
        { role: 'user', content: `Analyze this prompt for creating an AI agent:\n\n"${prompt.trim()}"` },
      ],
      thinking: { type: 'disabled' },
    });

    const raw = completion.choices?.[0]?.message?.content ?? '';

    // Extract JSON from response — handle possible markdown fences or extra text
    let jsonStr = raw.trim();
    const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonStr = jsonMatch[0];
    }

    let parsed: AnalyzeResponse;
    try {
      parsed = JSON.parse(jsonStr);
    } catch {
      // If parsing fails, treat as clear prompt with no questions
      return NextResponse.json({ questions: [] });
    }

    // Validate structure
    const questions: ClarificationQuestion[] = Array.isArray(parsed.questions)
      ? parsed.questions.filter(
          (q) =>
            typeof q.id === 'string' &&
            typeof q.question === 'string' &&
            Array.isArray(q.suggestions)
        )
      : [];

    return NextResponse.json({ questions });
  } catch (error) {
    console.error('POST /api/analyze-prompt error:', error);
    // On any error, let the user proceed without clarification
    return NextResponse.json({ questions: [] });
  }
}
