/**
 * Type definitions for the WhatsApp Cowork Plugin
 */

// Plugin Configuration
export interface WhatsAppPluginConfig {
  sessionName?: string;
  authStrategy?: 'local' | 'remote';
  dataPath?: string;
  puppeteerOptions?: {
    headless?: boolean;
    args?: string[];
    executablePath?: string;
  };
  webhookUrl?: string;
  webhookSecret?: string;
  autoReconnect?: boolean;
  reconnectInterval?: number;
}

// Message Types
export interface WhatsAppMessage {
  id: string;
  from: string;
  to: string;
  body: string;
  type: MessageType;
  timestamp: number;
  hasMedia: boolean;
  media?: WhatsAppMedia;
  fromMe: boolean;
  isGroup: boolean;
  author?: string; // For group messages
  quotedMessage?: WhatsAppMessage;
  mentionedIds?: string[];
  location?: WhatsAppLocation;
  contact?: WhatsAppContact;
}

export type MessageType =
  | 'text'
  | 'image'
  | 'video'
  | 'audio'
  | 'document'
  | 'sticker'
  | 'location'
  | 'contact'
  | 'call_log'
  | 'system'
  | 'unknown';

export interface WhatsAppMedia {
  mimetype: string;
  filename?: string;
  data?: Buffer | string; // base64 or buffer
  url?: string; // For downloading
  size?: number;
  width?: number;
  height?: number;
  duration?: number; // For audio/video
}

export interface WhatsAppLocation {
  latitude: number;
  longitude: number;
  description?: string;
}

export interface WhatsAppContact {
  id: string;
  name?: string;
  pushname?: string;
  number: string;
  formattedName?: string;
  isBusiness?: boolean;
  isEnterprise?: boolean;
  verifiedLevel?: string;
  profilePicUrl?: string;
  status?: string;
  labels?: string[];
}

export interface WhatsAppChat {
  id: string;
  name?: string;
  isGroup: boolean;
  participants?: WhatsAppParticipant[];
  unreadCount: number;
  lastMessage?: WhatsAppMessage;
  timestamp: number;
  archived: boolean;
  pinned: boolean;
  muteExpiration?: number;
}

export interface WhatsAppParticipant {
  id: string;
  isAdmin: boolean;
  isSuperAdmin: boolean;
}

// Send Message Options
export interface SendMessageOptions {
  chatId: string;
  content: string | Buffer | WhatsAppMedia;
  options?: {
    linkPreview?: boolean;
    quotedMessageId?: string;
    mentions?: string[];
    sendAudioAsVoice?: boolean;
    sendVideoAsGif?: boolean;
    caption?: string;
    parseVCards?: boolean;
  };
}

export interface SendLocationOptions {
  chatId: string;
  latitude: number;
  longitude: number;
  description?: string;
}

export interface SendContactOptions {
  chatId: string;
  contactId: string;
}

// Event Types
export interface WhatsAppEvents {
  'ready': () => void;
  'authenticated': (session: any) => void;
  'auth_failure': (error: Error) => void;
  'disconnected': (reason: string) => void;
  'message': (message: WhatsAppMessage) => void;
  'message_create': (message: WhatsAppMessage) => void;
  'message_revoke': (message: WhatsAppMessage) => void;
  'message_ack': (message: WhatsAppMessage, ack: number) => void;
  'media_uploaded': (media: WhatsAppMedia) => void;
  'group_join': (chat: WhatsAppChat, participant: WhatsAppParticipant) => void;
  'group_leave': (chat: WhatsAppChat, participant: WhatsAppParticipant) => void;
  'group_update': (chat: WhatsAppChat) => void;
  'contact_changed': (contact: WhatsAppContact) => void;
  'chat_archived': (chat: WhatsAppChat) => void;
  'chat_unarchived': (chat: WhatsAppChat) => void;
  'chat_pinned': (chat: WhatsAppChat) => void;
  'chat_unpinned': (chat: WhatsAppChat) => void;
  'qr': (qr: string) => void;
  'loading_screen': (percent: number, message: string) => void;
}

// Skill Input/Output Types
export interface SendTextMessageInput {
  phoneNumber: string;
  message: string;
  options?: {
    linkPreview?: boolean;
    quotedMessageId?: string;
  };
}

export interface SendMediaMessageInput {
  phoneNumber: string;
  mediaPath: string; // Local file path or URL
  caption?: string;
  options?: {
    sendAudioAsVoice?: boolean;
    sendVideoAsGif?: boolean;
    quotedMessageId?: string;
  };
}

export interface SendLocationInput {
  phoneNumber: string;
  latitude: number;
  longitude: number;
  description?: string;
}

export interface SendContactInput {
  phoneNumber: string;
  contactPhoneNumber: string;
}

export interface GetMessagesInput {
  phoneNumber?: string;
  chatId?: string;
  limit?: number;
  before?: Date;
  after?: Date;
}

export interface GetChatsInput {
  limit?: number;
  archived?: boolean;
  groupsOnly?: boolean;
}

export interface GetContactsInput {
  query?: string;
  limit?: number;
}

export interface MessageResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface ChatResult {
  success: boolean;
  chats?: WhatsAppChat[];
  error?: string;
}

export interface ContactResult {
  success: boolean;
  contacts?: WhatsAppContact[];
  error?: string;
}

export interface MessagesResult {
  success: boolean;
  messages?: WhatsAppMessage[];
  error?: string;
}

export interface ConnectionStatus {
  connected: boolean;
  authenticated: boolean;
  phoneNumber?: string;
  pushname?: string;
  battery?: number;
  platform?: string;
}

// Webhook Types
export interface WebhookPayload {
  event: keyof WhatsAppEvents;
  data: any;
  timestamp: number;
  signature?: string;
}

// QR Code Auth
export interface QRCodeData {
  qr: string;
  expiresAt: number;
}

// Plugin Manifest
export interface PluginManifest {
  name: string;
  version: string;
  description: string;
  author: string;
  license: string;
  main: string;
  skills: SkillManifest[];
  config: ConfigManifest[];
  permissions: string[];
}

export interface SkillManifest {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
  outputSchema: Record<string, any>;
}

export interface ConfigManifest {
  key: string;
  type: 'string' | 'number' | 'boolean' | 'object';
  description: string;
  required: boolean;
  default?: any;
}