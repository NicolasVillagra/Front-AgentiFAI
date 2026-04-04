import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/agents/create — create agent from prompt + wallet
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, userWallet } = body;

    if (!prompt || !userWallet) {
      return NextResponse.json(
        { error: 'prompt and userWallet are required' },
        { status: 400 }
      );
    }

    if (typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json(
        { error: 'prompt must be a non-empty string' },
        { status: 400 }
      );
    }

    // Generate a display name from the prompt (truncated)
    const agentName =
      prompt.length > 40 ? prompt.slice(0, 40) + '...' : prompt;

    // Create agent with status 'creating'
    const agent = await db.agent.create({
      data: {
        ownerWallet: userWallet,
        name: agentName,
        description: prompt,
        personality: 'Professional and analytical',
        schedule: '0 */5 * * * *',
        status: 'creating',
        solanaPublicKey: '',
        riskLevel: 'medium',
      },
      include: { tools: true },
    });

    const serialized = {
      ...agent,
      createdAt: agent.createdAt.toISOString(),
      updatedAt: agent.updatedAt.toISOString(),
    };

    return NextResponse.json(
      { agentId: agent.id, agent: serialized },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/agents/create error:', error);
    return NextResponse.json(
      { error: 'Failed to create agent' },
      { status: 500 }
    );
  }
}
