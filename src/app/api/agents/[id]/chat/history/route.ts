import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/agents/[id]/chat/history — get chat history for agent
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

    const messages = await db.chatMessage.findMany({
      where: { agentId: id },
      orderBy: { createdAt: 'asc' },
      take: 200,
    });

    const serialized = messages.map((msg) => {
      let toolsUsed: string[] | undefined;
      if (msg.toolsUsed) {
        try {
          toolsUsed = JSON.parse(msg.toolsUsed) as string[];
        } catch {
          toolsUsed = undefined;
        }
      }

      return {
        id: msg.id,
        role: msg.role as 'user' | 'agent',
        content: msg.content,
        toolsUsed,
        timestamp: msg.createdAt.toISOString(),
      };
    });

    return NextResponse.json(serialized);
  } catch (error) {
    console.error('GET /api/agents/[id]/chat/history error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch chat history' },
      { status: 500 }
    );
  }
}
