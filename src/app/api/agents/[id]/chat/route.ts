import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Mock agent responses for demo
const AGENT_RESPONSES = [
  "I've analyzed the current market conditions. SOL is showing bullish momentum with RSI at 62. I'd recommend holding your current position and setting a take-profit at $185.",
  "Based on my analysis, the DeFi yield landscape has shifted. The best risk-adjusted returns right now are in SOL liquidity pools on Raydium, offering approximately 8.2% APY.",
  "I've detected unusual wallet activity in your monitored list. Three wallets from your watchlist made significant transfers in the last hour. Would you like me to provide detailed transaction breakdowns?",
  "The portfolio rebalancing is complete. I've reduced your exposure to high-volatility meme tokens by 40% and increased your stablecoin allocation to 25% for better risk management.",
  "I've scanned 47 new token launches in the past 24 hours and flagged 3 that match your investment criteria. The most promising one has a fully vested team and verified smart contract.",
  "Your risk parameters have been updated. I've set stop-loss triggers at 5% below current entry points and will automatically notify you if any position drops below the threshold.",
  "I've completed the technical analysis for your watchlist. 4 out of 7 tokens are showing accumulation patterns. The strongest signal is on BONK with increasing volume on 4-hour timeframe.",
];

const TOOL_RESPONSES: string[][] = [
  ['Price Fetcher', 'Analysis Engine'],
  ['Yield Scanner', 'Portfolio Manager'],
  ['Wallet Monitor', 'Alert Engine'],
  ['Trade Executor', 'Risk Analyzer'],
  ['Token Scanner', 'Smart Contract Analyzer'],
  ['Risk Manager', 'Alert Engine'],
  ['Technical Analyzer', 'Volume Tracker'],
];

// POST /api/agents/[id]/chat — send chat message to agent
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { message, userWallet } = body;

    if (!message || !userWallet) {
      return NextResponse.json(
        { error: 'message and userWallet are required' },
        { status: 400 }
      );
    }

    // Verify agent exists
    const agent = await db.agent.findUnique({ where: { id } });
    if (!agent) {
      return NextResponse.json(
        { error: 'Agent not found' },
        { status: 404 }
      );
    }

    // Save user message
    await db.chatMessage.create({
      data: {
        agentId: id,
        role: 'user',
        content: message,
      },
    });

    // Generate mock agent response
    const responseIndex = Math.floor(Math.random() * AGENT_RESPONSES.length);
    const toolIndex = Math.floor(Math.random() * TOOL_RESPONSES.length);
    const responseContent = AGENT_RESPONSES[responseIndex];
    const toolsUsed = TOOL_RESPONSES[toolIndex];

    // Save agent message
    const agentMessage = await db.chatMessage.create({
      data: {
        agentId: id,
        role: 'agent',
        content: responseContent,
        toolsUsed: JSON.stringify(toolsUsed),
      },
    });

    return NextResponse.json({
      response: responseContent,
      toolsUsed,
      messageId: agentMessage.id,
    });
  } catch (error) {
    console.error('POST /api/agents/[id]/chat error:', error);
    return NextResponse.json(
      { error: 'Failed to send chat message' },
      { status: 500 }
    );
  }
}
