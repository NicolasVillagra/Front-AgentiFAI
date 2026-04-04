'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Badge } from '@/components/ui/badge';
import type { ChatMessage } from '@/types';
import { generateId } from '@/lib/utils';

// Simulated agent responses
const AGENT_RESPONSES: { content: string; toolsUsed: string[] }[] = [
  {
    content:
      'Based on my latest analysis, SOL is currently trading at $142.50 with a 2.3% increase over the last 24 hours. The momentum indicators suggest continued upward movement. I\'ve checked the funding rates and they\'re within normal range.',
    toolsUsed: ['fetch_price', 'analyze_sentiment'],
  },
  {
    content:
      'I\'ve completed the risk assessment for the current portfolio allocation. All protocols are within acceptable risk parameters. Marinade Finance has the lowest risk score at 0.12, while the newer pools on Raydium score 0.45. I recommend maintaining current positions.',
    toolsUsed: ['evaluate_risk', 'check_liquidity'],
  },
  {
    content:
      'The DeFi sentiment on Solana has shifted bullish over the past 6 hours. Key metrics: Total TVL increased by 4.2%, daily active addresses up 12%, and DEX volume hit $890M. I\'ll continue monitoring and alert you if any significant changes occur.',
    toolsUsed: ['analyze_sentiment', 'get_wallet_activity'],
  },
  {
    content:
      'I detected an unusual transaction pattern on one of the monitored wallets. 3 large SOL transfers totaling 4,200 SOL were made within 10 minutes. This could indicate whale movement. I\'ve flagged it for further observation.',
    toolsUsed: ['get_wallet_activity', 'send_notification'],
  },
  {
    content:
      'The price alert for SOL at $140 has been triggered. Current price is $142.50. Based on the technical analysis, the support level at $138 held well. I suggest setting the next alert at $150 for the resistance test.',
    toolsUsed: ['fetch_price', 'send_notification'],
  },
  {
    content:
      'Your agent is operating optimally. In the last cycle, I processed 5 tool calls with 100% success rate, consuming 1,247 tokens. Total SOL spent this session: 0.000312. Everything is within budget parameters.',
    toolsUsed: ['evaluate_risk'],
  },
];

interface AgentChatProps {
  agentId: string;
}

export default function AgentChat({ agentId }: AgentChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: generateId(),
      role: 'agent',
      content:
        'Hello! I\'m your SOL Price Guardian agent. I\'m currently monitoring the market and will alert you to significant price changes. How can I help you?',
      toolsUsed: ['fetch_price'],
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const handleSend = () => {
    if (!input.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate agent thinking
    setTimeout(() => {
      const responseIndex = Math.floor(Math.random() * AGENT_RESPONSES.length);
      const response = AGENT_RESPONSES[responseIndex];

      const agentMessage: ChatMessage = {
        id: generateId(),
        role: 'agent',
        content: response.content,
        toolsUsed: response.toolsUsed,
        timestamp: new Date().toISOString(),
      };

      setIsTyping(false);
      setMessages((prev) => [...prev, agentMessage]);
    }, 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <motion.div
      className="glass-card p-0 flex flex-col h-[400px]"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25, ease: 'easeOut' }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 p-4 border-b border-agentfi-border">
        <Bot className="size-4 text-agentfi-purple" />
        <h2 className="text-sm font-semibold text-agentfi-text">
          Chat with Agent
        </h2>
        <span className="text-xs text-agentfi-text-muted ml-auto">
          {messages.length} messages
        </span>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
        <AnimatePresence mode="popLayout">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.2 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                {/* Role indicator */}
                <div className="flex items-center gap-1.5 mb-1">
                  {msg.role === 'user' ? (
                    <User className="size-3 text-agentfi-text-muted" />
                  ) : (
                    <Bot className="size-3 text-agentfi-purple" />
                  )}
                  <span className="text-xs text-agentfi-text-muted">
                    {msg.role === 'user' ? 'You' : 'Agent'}
                  </span>
                </div>

                {/* Message bubble */}
                <div
                  className={`p-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-purple-600/20 border border-purple-600/30 rounded-br-md text-agentfi-text'
                      : 'bg-agentfi-bg border border-agentfi-border rounded-bl-md text-agentfi-text'
                  }`}
                >
                  {msg.content}
                </div>

                {/* Tools used (collapsible for agent messages) */}
                {msg.role === 'agent' && msg.toolsUsed && msg.toolsUsed.length > 0 && (
                  <Collapsible className="mt-1">
                    <CollapsibleTrigger className="flex items-center gap-1 text-xs text-agentfi-text-muted hover:text-agentfi-text-secondary transition-colors py-0.5 group">
                      <Sparkles className="size-3" />
                      <span>
                        {msg.toolsUsed.length} tool
                        {msg.toolsUsed.length > 1 ? 's' : ''} used
                      </span>
                      <ChevronDown className="size-3 transition-transform group-data-[state=open]:rotate-180" />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {msg.toolsUsed.map((tool) => (
                          <Badge
                            key={tool}
                            variant="secondary"
                            className="text-[10px] px-1.5 py-0 bg-agentfi-card border-agentfi-border text-agentfi-cyan"
                          >
                            {tool}
                          </Badge>
                        ))}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )}

                {/* Timestamp */}
                <span className="text-[10px] text-agentfi-text-muted mt-0.5">
                  {new Date(msg.timestamp).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex justify-start"
          >
            <div className="max-w-[80%]">
              <div className="flex items-center gap-1.5 mb-1">
                <Bot className="size-3 text-agentfi-purple" />
                <span className="text-xs text-agentfi-text-muted">Agent</span>
              </div>
              <div className="bg-agentfi-bg border border-agentfi-border rounded-2xl rounded-bl-md p-3 flex items-center gap-1.5">
                <motion.span
                  className="size-2 rounded-full bg-agentfi-text-muted"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                />
                <motion.span
                  className="size-2 rounded-full bg-agentfi-text-muted"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                />
                <motion.span
                  className="size-2 rounded-full bg-agentfi-text-muted"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                />
                <span className="text-xs text-agentfi-text-muted ml-1">
                  Agent is thinking...
                </span>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="flex gap-2 p-4 border-t border-agentfi-border">
        <Input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask your agent..."
          disabled={isTyping}
          className="flex-1 rounded-xl bg-agentfi-bg border-agentfi-border text-agentfi-text placeholder:text-agentfi-text-muted text-sm focus-visible:ring-agentfi-purple/30 focus-visible:border-agentfi-purple/50"
        />
        <Button
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          className="rounded-xl bg-agentfi-purple hover:bg-agentfi-purple/90 text-white px-4"
          size="icon"
        >
          <Send className="size-4" />
        </Button>
      </div>
    </motion.div>
  );
}
