import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/agents — list all agents (optional wallet filter via ?wallet=xxx)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const wallet = searchParams.get('wallet');

    const agents = await db.agent.findMany({
      where: wallet ? { ownerWallet: wallet } : undefined,
      include: { tools: true },
      orderBy: { updatedAt: 'desc' },
    });

    // Map Prisma dates to ISO strings for JSON compatibility
    const serialized = agents.map((agent) => ({
      ...agent,
      createdAt: agent.createdAt.toISOString(),
      updatedAt: agent.updatedAt.toISOString(),
    }));

    return NextResponse.json(serialized);
  } catch (error) {
    console.error('GET /api/agents error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch agents' },
      { status: 500 }
    );
  }
}

// POST /api/agents — create a new agent
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, personality, schedule, ownerWallet, riskLevel, solanaPublicKey, nftMintAddress, status } = body;

    if (!name || !ownerWallet) {
      return NextResponse.json(
        { error: 'name and ownerWallet are required' },
        { status: 400 }
      );
    }

    const agent = await db.agent.create({
      data: {
        name,
        description: description || '',
        personality: personality || 'professional',
        schedule: schedule || '*/30 * * * * *',
        ownerWallet,
        riskLevel: riskLevel || 'medium',
        solanaPublicKey: solanaPublicKey || '',
        nftMintAddress: nftMintAddress || null,
        status: status || 'creating',
      },
    });

    const serialized = {
      ...agent,
      createdAt: agent.createdAt.toISOString(),
      updatedAt: agent.updatedAt.toISOString(),
    };

    return NextResponse.json(serialized, { status: 201 });
  } catch (error) {
    console.error('POST /api/agents error:', error);
    return NextResponse.json(
      { error: 'Failed to create agent' },
      { status: 500 }
    );
  }
}
