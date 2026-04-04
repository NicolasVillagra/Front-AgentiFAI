import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Mock marketplace enrichment data
const MOCK_MARKETPLACE_DATA: Record<string, {
  usageCount: number;
  rating: number;
  pricePerUse: number;
  tags: string[];
  category: string;
}> = {
  default: {
    usageCount: Math.floor(100 + Math.random() * 5000),
    rating: 4.0 + Math.random() * 1.0,
    pricePerUse: 0.005 + Math.random() * 0.05,
    tags: ['trading', 'solana'],
    category: 'trading',
  },
};

// GET /api/marketplace — get marketplace agents with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const sort = searchParams.get('sort') || 'most_used';
    const verified = searchParams.get('verified') === 'true';

    // Fetch all agents from DB
    const agents = await db.agent.findMany({
      where: {
        status: { in: ['running', 'paused'] },
        ...(search
          ? {
              OR: [
                { name: { contains: search } },
                { description: { contains: search } },
              ],
            }
          : {}),
      },
      include: { tools: true },
      orderBy: { updatedAt: 'desc' },
    });

    // Enrich agents with marketplace data
    let enriched = agents.map((agent) => {
      const mockData = MOCK_MARKETPLACE_DATA.default;
      // Create deterministic-ish enrichment based on agent ID
      const hash = agent.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const usageCount = 100 + (hash % 5000);
      const rating = Math.round((40 + (hash % 10)) / 10 * 10) / 10;
      const pricePerUse = Math.round((5 + (hash % 50)) * 100) / 10000;

      return {
        ...agent,
        createdAt: agent.createdAt.toISOString(),
        updatedAt: agent.updatedAt.toISOString(),
        usageCount,
        rating: Math.min(5.0, Math.max(3.0, rating)),
        pricePerUse,
        creatorWallet: agent.ownerWallet,
        tags: ['trading', 'solana', 'autonomous'],
        category: category || 'trading',
      };
    });

    // Filter by category
    if (category && category !== 'all') {
      enriched = enriched.filter(
        (agent) =>
          agent.category === category ||
          agent.tags.some((tag) => tag.toLowerCase() === category.toLowerCase())
      );
    }

    // Sort
    switch (sort) {
      case 'most_used':
        enriched.sort((a, b) => b.usageCount - a.usageCount);
        break;
      case 'highest_rated':
        enriched.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        enriched.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'lowest_price':
        enriched.sort((a, b) => a.pricePerUse - b.pricePerUse);
        break;
      default:
        enriched.sort((a, b) => b.usageCount - a.usageCount);
    }

    // If no agents from DB, return empty array (hooks have mock fallback)
    return NextResponse.json(enriched);
  } catch (error) {
    console.error('GET /api/marketplace error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch marketplace agents' },
      { status: 500 }
    );
  }
}
