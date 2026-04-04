import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/agents/[id]/logs — get execution logs for agent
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
      orderBy: { startedAt: 'desc' },
      take: 100,
    });

    const serialized = logs.map((log) => ({
      id: log.id,
      agentId: log.agentId,
      startedAt: log.startedAt.toISOString(),
      finishedAt: log.finishedAt ? log.finishedAt.toISOString() : null,
      status: log.status,
      actionsTaken: [],
      resultSummary: log.resultSummary,
      error: log.error,
      tokensUsed: log.tokensUsed,
    }));

    return NextResponse.json(serialized);
  } catch (error) {
    console.error('GET /api/agents/[id]/logs error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch execution logs' },
      { status: 500 }
    );
  }
}
