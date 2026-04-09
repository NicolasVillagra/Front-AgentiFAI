'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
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
import { toast } from 'sonner';

// -----------------------------------------------------------
// Animation variants
// -----------------------------------------------------------
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

// -----------------------------------------------------------
// Component
// -----------------------------------------------------------
export function SettingsContent() {
  const [displayName, setDisplayName] = useState('Alex Johnson');
  const [email, setEmail] = useState('alex@agentfi.dev');
  const [notifications, setNotifications] = useState({
    email: true,
    agentAlerts: true,
    billing: false,
    marketing: false,
  });

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveProfile = () => {
    toast.success('Profile updated successfully');
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Profile section */}
      <motion.div variants={item} className="glass-card p-6">
        <h3 className="text-sm font-semibold text-agentfi-text mb-6">
          Profile
        </h3>
        <div className="space-y-4 max-w-md">
          <div className="space-y-2">
            <Label
              htmlFor="display-name"
              className="text-sm text-agentfi-text-secondary"
            >
              Display Name
            </Label>
            <Input
              id="display-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="bg-agentfi-bg border-agentfi-border text-agentfi-text placeholder:text-agentfi-text-muted focus:border-zinc-500"
              placeholder="Your display name"
            />
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-sm text-agentfi-text-secondary"
            >
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-agentfi-bg border-agentfi-border text-agentfi-text placeholder:text-agentfi-text-muted focus:border-zinc-500"
              placeholder="you@example.com"
            />
          </div>
          <Button
            onClick={handleSaveProfile}
            className="bg-white text-zinc-900 hover:bg-zinc-200 gap-2"
          >
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </motion.div>

      {/* Notifications section */}
      <motion.div variants={item} className="glass-card p-6">
        <h3 className="text-sm font-semibold text-agentfi-text mb-6">
          Notifications
        </h3>
        <div className="space-y-5">
          <NotificationToggle
            id="notif-email"
            label="Email Notifications"
            description="Receive important account updates via email"
            checked={notifications.email}
            onCheckedChange={() => toggleNotification('email')}
          />
          <Separator className="bg-agentfi-border" />
          <NotificationToggle
            id="notif-agents"
            label="Agent Alerts"
            description="Get notified when agents fail or require attention"
            checked={notifications.agentAlerts}
            onCheckedChange={() => toggleNotification('agentAlerts')}
          />
          <Separator className="bg-agentfi-border" />
          <NotificationToggle
            id="notif-billing"
            label="Billing Alerts"
            description="Receive low-balance and spending limit warnings"
            checked={notifications.billing}
            onCheckedChange={() => toggleNotification('billing')}
          />
          <Separator className="bg-agentfi-border" />
          <NotificationToggle
            id="notif-marketing"
            label="Marketing & Product Updates"
            description="Hear about new features and product announcements"
            checked={notifications.marketing}
            onCheckedChange={() => toggleNotification('marketing')}
          />
        </div>
      </motion.div>

      {/* Danger Zone */}
      <motion.div variants={item}>
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-6">
          <h3 className="text-sm font-semibold text-red-400 mb-2">
            Danger Zone
          </h3>
          <p className="text-sm text-agentfi-text-secondary mb-4">
            Permanently delete your account and all associated data, including
            agents, API keys, and execution history. This action cannot be undone.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-400 gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Delete my account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-agentfi-card border-agentfi-border">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-agentfi-text">
                  Are you absolutely sure?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-agentfi-text-secondary">
                  This action cannot be undone. This will permanently delete your
                  account and remove all of your agents, API keys, execution
                  history, and credits from our servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-agentfi-bg border-agentfi-border text-agentfi-text hover:bg-agentfi-border/50 hover:text-agentfi-text">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction className="bg-red-500 text-white hover:bg-red-600">
                  Yes, delete my account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </motion.div>
    </motion.div>
  );
}

// -----------------------------------------------------------
// Notification toggle row
// -----------------------------------------------------------
function NotificationToggle({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="space-y-0.5">
        <Label
          htmlFor={id}
          className="text-sm font-medium text-agentfi-text cursor-pointer"
        >
          {label}
        </Label>
        <p className="text-xs text-agentfi-text-muted">{description}</p>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
    </div>
  );
}
