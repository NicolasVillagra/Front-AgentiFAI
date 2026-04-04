import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/marketplace/use — "use" a marketplace agent
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { agentId, userWallet } = body;

    if (!agentId || !userWallet) {
      return NextResponse.json(
        { error: 'agentId and userWallet are required' },
        { status: 400 }
      );
    }

    // Verify agent exists
    const agent = await db.agent.findUnique({ where: { id: agentId } });
    if (!agent) {
      return NextResponse.json(
        { error: 'Agent not found' },
        { status: 404 }
      );
    }

    // Log the usage as an execution log
    await db.executionLog.create({
      data: {
        agentId,
        status: 'success',
        resultSummary: `Agent used by wallet ${userWallet.slice(0, 8)}...${userWallet.slice(-4)}`,
        tokensUsed: Math.floor(200 + Math.random() * 800),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('POST /api/marketplace/use error:', error);
    return NextResponse.json(
      { error: 'Failed to use marketplace agent' },
      { status: 500 }
    );
  }
}
