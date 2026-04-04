// ============================================================
// AgentFi — WebSocket Manager with Auto-Reconnect
// ============================================================
import type { WSCreationMessage, WSDashboardMessage, WSChatMessage } from '@/types';

type WSMessageType = WSCreationMessage | WSDashboardMessage | WSChatMessage;
type WSConnectionState = 'connecting' | 'connected' | 'disconnected' | 'failed';

type MessageHandler<T extends WSMessageType> = (message: T) => void;
type StateHandler = (state: WSConnectionState) => void;

const MAX_RETRIES = 5;
const BASE_DELAY = 1000;

export class WebSocketManager<T extends WSMessageType = WSMessageType> {
  private ws: WebSocket | null = null;
  private url: string;
  private retries = 0;
  private _state: WSConnectionState = 'disconnected';
  private messageHandlers: Set<MessageHandler<T>> = new Set();
  private stateHandlers: Set<StateHandler> = new Set();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private intentionalClose = false;

  constructor(url: string) {
    this.url = url;
  }

  get state(): WSConnectionState {
    return this._state;
  }

  private setState(state: WSConnectionState): void {
    this._state = state;
    this.stateHandlers.forEach((handler) => handler(state));
  }

  private getReconnectDelay(): number {
    return BASE_DELAY * Math.pow(2, this.retries);
  }

  connect(): void {
    this.intentionalClose = false;
    this.setState('connecting');

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        this.retries = 0;
        this.setState('connected');
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as T;
          this.messageHandlers.forEach((handler) => handler(data));
        } catch {
          // Ignore malformed messages
        }
      };

      this.ws.onclose = () => {
        this.setState('disconnected');
        if (!this.intentionalClose) {
          this.scheduleReconnect();
        }
      };

      this.ws.onerror = () => {
        this.setState('failed');
      };
    } catch {
      this.setState('failed');
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.retries >= MAX_RETRIES) {
      this.setState('failed');
      return;
    }

    const delay = this.getReconnectDelay();
    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  disconnect(): void {
    this.intentionalClose = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.setState('disconnected');
  }

  send(data: unknown): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  onMessage(handler: MessageHandler<T>): () => void {
    this.messageHandlers.add(handler);
    return () => {
      this.messageHandlers.delete(handler);
    };
  }

  onStateChange(handler: StateHandler): () => void {
    this.stateHandlers.add(handler);
    return () => {
      this.stateHandlers.delete(handler);
    };
  }
}

// -----------------------------------------------------------
// Connection URL builder
// -----------------------------------------------------------
const WS_BASE = process.env.NEXT_PUBLIC_WS_URL || '';

export function buildCreationWSUrl(): string {
  return `${WS_BASE}/ws/create-agent`;
}

export function buildDashboardWSUrl(agentId: string): string {
  return `${WS_BASE}/ws/dashboard/${agentId}`;
}

export function buildChatWSUrl(agentId: string): string {
  return `${WS_BASE}/ws/chat/${agentId}`;
}
