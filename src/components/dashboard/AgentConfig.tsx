'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Pencil,
  Save,
  X,
  Trash2,
  Shield,
  Clock,
  Wrench,
  MessageSquare,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { getRiskColor, cronToHuman } from '@/lib/utils';

// ============================================================
// Types
// ============================================================

export interface AgentToolConfig {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

export interface AgentConfigData {
  prompt: string;
  tools: AgentToolConfig[];
  riskLevel: string;
  schedule: string;
}

interface AgentConfigProps {
  agentName: string;
  config: AgentConfigData;
  onUpdateConfig: (config: AgentConfigData) => void;
}

// ============================================================
// Component
// ============================================================

export function AgentConfig({
  agentName,
  config,
  onUpdateConfig,
}: AgentConfigProps) {
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);
  const [editedPrompt, setEditedPrompt] = useState(config.prompt);
  const [toolsExpanded, setToolsExpanded] = useState(true);

  const activeToolsCount = config.tools.filter((t) => t.enabled).length;

  // ---- Prompt handlers ----

  const handleEditPrompt = useCallback(() => {
    setEditedPrompt(config.prompt);
    setIsEditingPrompt(true);
  }, [config.prompt]);

  const handleSavePrompt = useCallback(() => {
    onUpdateConfig({ ...config, prompt: editedPrompt });
    setIsEditingPrompt(false);
  }, [config, editedPrompt, onUpdateConfig]);

  const handleCancelPrompt = useCallback(() => {
    setEditedPrompt(config.prompt);
    setIsEditingPrompt(false);
  }, [config.prompt]);

  // ---- Tool handlers ----

  const handleToggleTool = useCallback(
    (toolId: string) => {
      const updatedTools = config.tools.map((t) =>
        t.id === toolId ? { ...t, enabled: !t.enabled } : t,
      );
      onUpdateConfig({ ...config, tools: updatedTools });
    },
    [config, onUpdateConfig],
  );

  const handleDeleteTool = useCallback(
    (toolId: string) => {
      const updatedTools = config.tools.filter((t) => t.id !== toolId);
      onUpdateConfig({ ...config, tools: updatedTools });
    },
    [config, onUpdateConfig],
  );

  // ---- Render ----

  return (
    <motion.div
      className="glass-card p-0 flex flex-col"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2, ease: 'easeOut' }}
    >
      {/* ---- Header ---- */}
      <div className="flex items-center gap-2 p-4 pb-3">
        <Wrench className="size-4 text-zinc-400" />
        <h2 className="text-sm font-semibold text-agentfi-text">
          Agent Configuration
        </h2>
        <span className="text-xs text-agentfi-text-muted ml-auto truncate max-w-[160px]">
          {agentName}
        </span>
      </div>

      <Separator className="bg-agentfi-border" />

      {/* ---- System Prompt Section ---- */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-agentfi-text-muted uppercase tracking-wider">
            System Prompt
          </span>
          {!isEditingPrompt && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEditPrompt}
              className="h-7 gap-1.5 px-2 text-agentfi-text-muted hover:text-agentfi-text"
            >
              <Pencil className="size-3" />
              <span className="text-xs">Edit</span>
            </Button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {isEditingPrompt ? (
            <motion.div
              key="editing"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              <Textarea
                value={editedPrompt}
                onChange={(e) => setEditedPrompt(e.target.value)}
                rows={5}
                className="bg-agentfi-bg border-agentfi-border text-agentfi-text text-sm leading-relaxed resize-none focus-visible:ring-zinc-600 focus-visible:border-zinc-600 placeholder:text-agentfi-text-muted"
                placeholder="Enter system prompt..."
              />
              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelPrompt}
                  className="h-8 gap-1.5 px-3 text-agentfi-text-secondary hover:text-agentfi-text"
                >
                  <X className="size-3.5" />
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSavePrompt}
                  className="h-8 gap-1.5 px-3 bg-white text-zinc-900 hover:bg-zinc-200"
                >
                  <Save className="size-3.5" />
                  Save
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="viewing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <p className="text-sm text-agentfi-text-secondary leading-relaxed line-clamp-4">
                {config.prompt}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Separator className="bg-agentfi-border" />

      {/* ---- Tools Section ---- */}
      <div className="p-4">
        <button
          type="button"
          onClick={() => setToolsExpanded((prev) => !prev)}
          className="flex items-center gap-2 w-full group"
        >
          <span className="text-xs text-agentfi-text-muted uppercase tracking-wider">
            Tools
          </span>
          <Badge
            variant="secondary"
            className="text-[10px] px-1.5 py-0 bg-zinc-800 border-zinc-700 text-zinc-400"
          >
            {activeToolsCount} active
          </Badge>
          {toolsExpanded ? (
            <ChevronUp className="size-3.5 text-agentfi-text-muted ml-auto group-hover:text-agentfi-text-secondary transition-colors" />
          ) : (
            <ChevronDown className="size-3.5 text-agentfi-text-muted ml-auto group-hover:text-agentfi-text-secondary transition-colors" />
          )}
        </button>

        <AnimatePresence initial={false}>
          {toolsExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="mt-3 space-y-2">
                {config.tools.length === 0 ? (
                  <div className="py-6 text-center">
                    <Wrench className="size-6 text-agentfi-text-muted mx-auto mb-2" />
                    <p className="text-sm text-agentfi-text-muted">
                      No tools configured
                    </p>
                  </div>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {config.tools.map((tool) => (
                      <motion.div
                        key={tool.id}
                        layout
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-start gap-3 p-3 rounded-lg bg-agentfi-bg border border-agentfi-border group"
                      >
                        {/* Toggle */}
                        <Switch
                          checked={tool.enabled}
                          onCheckedChange={() => handleToggleTool(tool.id)}
                          className="mt-0.5 shrink-0"
                        />

                        {/* Tool info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-sm font-medium ${
                                tool.enabled
                                  ? 'text-agentfi-text'
                                  : 'text-agentfi-text-muted'
                              }`}
                            >
                              {tool.name}
                            </span>
                            {!tool.enabled && (
                              <Badge
                                variant="secondary"
                                className="text-[9px] px-1 py-0 bg-zinc-800 border-zinc-700 text-zinc-500"
                              >
                                disabled
                              </Badge>
                            )}
                          </div>
                          <p
                            className={`text-xs mt-0.5 leading-relaxed ${
                              tool.enabled
                                ? 'text-agentfi-text-secondary'
                                : 'text-agentfi-text-muted'
                            }`}
                          >
                            {tool.description}
                          </p>
                        </div>

                        {/* Delete */}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteTool(tool.id)}
                          className="size-7 shrink-0 text-agentfi-text-muted opacity-0 group-hover:opacity-100 hover:text-red-400 transition-opacity"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Separator className="bg-agentfi-border" />

      {/* ---- Quick Stats ---- */}
      <div className="p-4">
        <div className="grid grid-cols-3 gap-3">
          {/* Risk Level */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5">
              <Shield className="size-3.5 text-agentfi-text-muted" />
              <span className="text-[10px] text-agentfi-text-muted uppercase tracking-wider">
                Risk
              </span>
            </div>
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded border w-fit ${getRiskColor(config.riskLevel)}`}
            >
              {config.riskLevel.charAt(0).toUpperCase() +
                config.riskLevel.slice(1)}
            </span>
          </div>

          {/* Schedule */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5">
              <Clock className="size-3.5 text-agentfi-text-muted" />
              <span className="text-[10px] text-agentfi-text-muted uppercase tracking-wider">
                Schedule
              </span>
            </div>
            <span className="text-xs text-agentfi-text-secondary">
              {cronToHuman(config.schedule)}
            </span>
          </div>

          {/* Active Tools */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5">
              <Wrench className="size-3.5 text-agentfi-text-muted" />
              <span className="text-[10px] text-agentfi-text-muted uppercase tracking-wider">
                Tools
              </span>
            </div>
            <span className="text-xs text-agentfi-text-secondary">
              {activeToolsCount}
              <span className="text-agentfi-text-muted">
                {' '}
                / {config.tools.length}
              </span>
            </span>
          </div>
        </div>
      </div>

      <Separator className="bg-agentfi-border" />

      {/* ---- Hint ---- */}
      <div className="px-4 py-3 flex items-start gap-2 bg-agentfi-bg-secondary rounded-b-xl">
        <MessageSquare className="size-3.5 text-agentfi-text-muted mt-0.5 shrink-0" />
        <p className="text-xs text-agentfi-text-muted leading-relaxed">
          Use the chat to modify your agent&apos;s configuration with natural
          language.
        </p>
      </div>
    </motion.div>
  );
}

export default AgentConfig;
