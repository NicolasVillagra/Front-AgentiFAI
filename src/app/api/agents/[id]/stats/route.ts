import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/agents/[id]/stats — get aggregated stats for agent
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Verify agent exists
    const agent = await db.agent.findUnique({ where: { id } });
    if (!agent) {
      return NextResponse.json(
        { error: 'Agent not found' },
        { status: 404 }
      );
    }

    const logs = await db.executionLog.findMany({
      where: { agentId: id },
    });

    const totalExecutions = logs.length;
    const successCount = logs.filter((l) => l.status === 'success').length;
    const successRate = totalExecutions > 0 ? Math.round((successCount / totalExecutions) * 100) : 0;
    const totalTokensUsed = logs.reduce((sum, l) => sum + (l.tokensUsed || 0), 0);

    // Estimate SOL spent: mock rate of 0.000001 SOL per token
    const totalSolSpent = totalTokensUsed * 0.000001;

    const stats = {
      totalExecutions,
      successRate,
      totalTokensUsed,
      totalSolSpent,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('GET /api/agents/[id]/stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch agent stats' },
      { status: 500 }
    );
  }
}
