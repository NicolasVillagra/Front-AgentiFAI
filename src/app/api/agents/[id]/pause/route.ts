import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/agents/[id]/pause — set agent status to 'paused'
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const agent = await db.agent.findUnique({ where: { id } });
    if (!agent) {
      return NextResponse.json(
        { error: 'Agent not found' },
        { status: 404 }
      );
    }

    if (agent.status === 'paused') {
      return NextResponse.json(
        { error: 'Agent is already paused' },
        { status: 400 }
      );
    }

    const updated = await db.agent.update({
      where: { id },
      data: { status: 'paused' },
    });

    const serialized = {
      ...updated,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };

    return NextResponse.json(serialized);
  } catch (error) {
    console.error('POST /api/agents/[id]/pause error:', error);
    return NextResponse.json(
      { error: 'Failed to pause agent' },
      { status: 500 }
    );
  }
}
