'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface AgentControlsProps {
  status: string;
  onPause: () => void;
  onResume: () => void;
  onDelete: () => void;
}

export default function AgentControls({
  status,
  onPause,
  onResume,
  onDelete,
}: AgentControlsProps) {
  const isRunning = status === 'running';
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  return (
    <motion.div
      className="flex items-center gap-2"
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Pause / Resume Toggle */}
      <Button
        variant="ghost"
        size="sm"
        onClick={isRunning ? onPause : onResume}
        className={`gap-2 ${
          isRunning
            ? 'text-amber-400 hover:text-amber-300 hover:bg-amber-400/10'
            : 'text-emerald-400 hover:text-emerald-300 hover:bg-emerald-400/10'
        }`}
      >
        {isRunning ? (
          <>
            <Pause className="size-4" />
            <span className="hidden sm:inline">Pause</span>
          </>
        ) : (
          <>
            <Play className="size-4" />
            <span className="hidden sm:inline">Resume</span>
          </>
        )}
      </Button>

      {/* Delete Button */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-red-400 hover:text-red-300 hover:bg-red-400/10"
          >
            <Trash2 className="size-4" />
            <span className="hidden sm:inline">Delete</span>
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="glass-card border-red-500/20">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-agentfi-text">
              Delete Agent
            </AlertDialogTitle>
            <AlertDialogDescription className="text-agentfi-text-secondary">
              Are you sure you want to delete this agent? This action cannot be
              undone. All associated data, logs, and configurations will be
              permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="border-agentfi-border text-agentfi-text-secondary hover:bg-agentfi-bg-secondary"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={() => {
                onDelete();
                setShowDeleteDialog(false);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
