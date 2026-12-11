/**
 * WhatsApp Client - Core class for WhatsApp Web integration
 * Uses whatsapp-web.js library to connect to WhatsApp Web
 */

import { Client as WhatsAppWebClient, LocalAuth } from 'whatsapp-web.js';
import * as qrcode from 'qrcode-terminal';
import * as fs from 'fs-extra';
import { EventEmitter } from 'events';

import {
  WhatsAppPluginConfig,
  WhatsAppMessage,
  WhatsAppChat,
  WhatsAppContact,
  WhatsAppMedia,
  WhatsAppLocation,
  SendMessageOptions,
  SendLocationOptions,
  SendContactOptions,
  GetMessagesInput,
  GetChatsInput,
  GetContactsInput,
  MessageResult,
  ChatResult,
  ContactResult,
  MessagesResult,
  ConnectionStatus,
  WhatsAppEvents,
  QRCodeData,
  MessageType
} from '../types';

// Type definitions for whatsapp-web.js internals
interface WhatsAppMessageInternal {
  id: { _serialized: string };
  from: string;
  to: string;
  body: string;
  type: string;
  timestamp: number;
  hasMedia: boolean;
  fromMe: boolean;
  author?: string;
  mentionedIds?: string[];
  mimetype?: string;
  filename?: string;
  mediaSize?: number;
  width?: number;
  height?: number;
  duration?: number;
  location?: { latitude: number; longitude: number; description?: string };
  contact?: any;
  hasQuotedMsg?: boolean;
  quotedMsg?: any;
}

interface WhatsAppChatInternal {
  id: { _serialized: string };
  name?: string;
  isGroup: boolean;
  unreadCount: number;
  lastMessage?: WhatsAppMessageInternal;
  timestamp: number;
  archived: boolean;
  pinned: boolean;
  muteExpiration?: number;
  participants?: any[];
}

interface WhatsAppContactInternal {
  id: { _serialized: string };
  name?: string;
  pushname?: string;
  number: string;
  formattedName?: string;
  isBusiness?: boolean;
  isEnterprise?: boolean;
  verifiedLevel?: string;
  status?: string;
  labels?: string[];
}

interface WhatsAppClientInfo {
  wid?: { user?: string };
  pushname?: string;
  battery?: number;
  platform?: string;
}

export class WhatsAppClient extends EventEmitter {
  private client: any;
  private config: WhatsAppPluginConfig;
  private isReady: boolean = false;
  private qrCodeData: QRCodeData | null = null;
  private sessionData: any = null;

  constructor(config: WhatsAppPluginConfig = {}) {
    super();
    this.config = {
      sessionName: 'cowork-whatsapp-session',
      authStrategy: 'local',
      dataPath: '.whatsapp-session',
      puppeteerOptions: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--single-process',
          '--disable-gpu'
        ]
      },
      autoReconnect: true,
      reconnectInterval: 30000,
      ...config
    };

    this.client = this.createClient();
    this.setupEventHandlers();
  }

  private createClient(): any {
    const authStrategy = this.config.authStrategy === 'local'
      ? new LocalAuth({
          clientId: this.config.sessionName,
          dataPath: this.config.dataPath
        })
      : undefined;

    return new WhatsAppWebClient({
      authStrategy,
      puppeteer: this.config.puppeteerOptions,
      webVersionCache: {
        type: 'remote',
        remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2412.54.html'
      }
    });
  }

  private setupEventHandlers(): void {
    // QR Code generation
    this.client.on('qr', (qr: string) => {
      this.qrCodeData = {
        qr,
        expiresAt: Date.now() + 60000
      };
      qrcode.generate(qr, { small: true });
      this.emit('qr', qr);
    });

    this.client.on('authenticated', (session: any) => {
      this.sessionData = session;
      this.emit('authenticated', session);
    });

    this.client.on('auth_failure', (error: Error) => {
      this.emit('auth_failure', error);
    });

    this.client.on('ready', () => {
      this.isReady = true;
      this.emit('ready');
    });

    this.client.on('disconnected', (reason: string) => {
      this.isReady = false;
      this.emit('disconnected', reason);

      if (this.config.autoReconnect) {
        setTimeout(() => {
          this.initialize().catch(() => {});
        }, this.config.reconnectInterval);
      }
    });

    this.client.on('message', (message: WhatsAppMessageInternal) => {
      this.emit('message', this.transformMessage(message));
    });

    this.client.on('message_create', (message: WhatsAppMessageInternal) => {
      this.emit('message_create', this.transformMessage(message));
    });

    this.client.on('message_revoke', (message: WhatsAppMessageInternal) => {
      this.emit('message_revoke', this.transformMessage(message));
    });

    this.client.on('message_ack', (message: WhatsAppMessageInternal, ack: number) => {
      this.emit('message_ack', this.transformMessage(message), ack);
    });

    this.client.on('media_uploaded', (media: any) => {
      this.emit('media_uploaded', this.transformMedia(media));
    });

    this.client.on('group_join', (chat: any, participant: any) => {
      this.emit('group_join', this.transformChat(chat), this.transformParticipant(participant));
    });

    this.client.on('group_leave', (chat: any, participant: any) => {
      this.emit('group_leave', this.transformChat(chat), this.transformParticipant(participant));
    });

    this.client.on('group_update', (chat: any) => {
      this.emit('group_update', this.transformChat(chat));
    });

    this.client.on('contact_changed', (contact: any) => {
      this.emit('contact_changed', this.transformContact(contact));
    });

    this.client.on('chat_archived', (chat: any) => {
      this.emit('chat_archived', this.transformChat(chat));
    });

    this.client.on('chat_unarchived', (chat: any) => {
      this.emit('chat_unarchived', this.transformChat(chat));
    });

    this.client.on('chat_pinned', (chat: any) => {
      this.emit('chat_pinned', this.transformChat(chat));
    });

    this.client.on('chat_unpinned', (chat: any) => {
      this.emit('chat_unpinned', this.transformChat(chat));
    });

    this.client.on('loading_screen', (percent: number, message: string) => {
      this.emit('loading_screen', percent, message);
    });
  }

  async initialize(): Promise<void> {
    await this.client.initialize();
  }

  getStatus(): ConnectionStatus {
    const info: WhatsAppClientInfo = this.client.info;
    return {
      connected: this.isReady,
      authenticated: !!this.client.pupPage,
      phoneNumber: info?.wid?.user,
      pushname: info?.pushname,
      battery: info?.battery,
      platform: info?.platform
    };
  }

  getQRCode(): QRCodeData | null {
    return this.qrCodeData;
  }

  async sendTextMessage(input: { phoneNumber: string; message: string; options?: any }): Promise<MessageResult> {
    try {
      const chatId = this.formatPhoneNumber(input.phoneNumber);
      const sentMessage = await this.client.sendMessage(chatId, input.message, {
        linkPreview: input.options?.linkPreview ?? false,
        quotedMessageId: input.options?.quotedMessageId
      });

      return {
        success: true,
        messageId: sentMessage.id._serialized
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async sendMediaMessage(input: {
    phoneNumber: string;
    mediaPath: string;
    caption?: string;
    options?: any
  }): Promise<MessageResult> {
    try {
      const { MessageMedia } = require('whatsapp-web.js');
      const chatId = this.formatPhoneNumber(input.phoneNumber);
      const media = await MessageMedia.fromFilePath(input.mediaPath);

      const sentMessage = await this.client.sendMessage(chatId, media, {
        caption: input.caption,
        sendAudioAsVoice: input.options?.sendAudioAsVoice ?? false,
        sendVideoAsGif: input.options?.sendVideoAsGif ?? false,
        quotedMessageId: input.options?.quotedMessageId
      });

      return {
        success: true,
        messageId: sentMessage.id._serialized
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async sendLocation(input: SendLocationOptions): Promise<MessageResult> {
    try {
      const chatId = this.formatPhoneNumber(input.chatId);
      const sentMessage = await this.client.sendMessage(chatId, {
        latitude: input.latitude,
        longitude: input.longitude,
        name: input.description || 'Location'
      });

      return {
        success: true,
        messageId: sentMessage.id._serialized
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async sendContact(input: SendContactOptions): Promise<MessageResult> {
    try {
      const chatId = this.formatPhoneNumber(input.chatId);
      const contactId = this.formatPhoneNumber(input.contactId);
      const contact = await this.client.getContactById(contactId);
      const sentMessage = await this.client.sendMessage(chatId, contact);

      return {
        success: true,
        messageId: sentMessage.id._serialized
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async getMessages(input: GetMessagesInput): Promise<MessagesResult> {
    try {
      let chat: any;

      if (input.chatId) {
        chat = await this.client.getChatById(input.chatId);
      } else if (input.phoneNumber) {
        const chatId = this.formatPhoneNumber(input.phoneNumber);
        chat = await this.client.getChatById(chatId);
      } else {
        return { success: false, error: 'Either chatId or phoneNumber is required' };
      }

      const messages = await chat.fetchMessages({
        limit: input.limit ?? 50
      });

      let filteredMessages = messages.map((m: any) => this.transformMessage(m as any));

      if (input.before) {
        filteredMessages = filteredMessages.filter((m: any) => m.timestamp < input.before!.getTime());
      }
      if (input.after) {
        filteredMessages = filteredMessages.filter((m: any) => m.timestamp > input.after!.getTime());
      }

      return {
        success: true,
        messages: filteredMessages
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async getChats(input: GetChatsInput = {}): Promise<ChatResult> {
    try {
      let chats = await this.client.getChats();

      if (input.archived !== undefined) {
        chats = chats.filter((c: any) => c.archived === input.archived);
      }
      if (input.groupsOnly) {
        chats = chats.filter((c: any) => c.isGroup);
      }
      if (input.limit) {
        chats = chats.slice(0, input.limit);
      }

      return {
        success: true,
        chats: chats.map((c: any) => this.transformChat(c))
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async getContacts(input: GetContactsInput = {}): Promise<ContactResult> {
    try {
      let contacts = await this.client.getContacts();

      if (input.query) {
        const query = input.query.toLowerCase();
        contacts = contacts.filter((c: any) =>
          (c.name && c.name.toLowerCase().includes(query)) ||
          (c.pushname && c.pushname.toLowerCase().includes(query)) ||
          c.number.includes(query)
        );
      }
      if (input.limit) {
        contacts = contacts.slice(0, input.limit);
      }

      return {
        success: true,
        contacts: contacts.map((c: any) => this.transformContact(c))
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async getChat(chatIdOrPhone: string): Promise<WhatsAppChat | null> {
    try {
      const chatId = this.formatPhoneNumber(chatIdOrPhone);
      const chat = await this.client.getChatById(chatId);
      return this.transformChat(chat);
    } catch {
      return null;
    }
  }

  async getContact(contactIdOrPhone: string): Promise<WhatsAppContact | null> {
    try {
      const contactId = this.formatPhoneNumber(contactIdOrPhone);
      const contact = await this.client.getContactById(contactId);
      return this.transformContact(contact);
    } catch {
      return null;
    }
  }

  async markAsRead(chatId: string): Promise<boolean> {
    try {
      const chat = await this.client.getChatById(chatId);
      await chat.sendSeen();
      return true;
    } catch {
      return false;
    }
  }

  async archiveChat(chatId: string, archive: boolean = true): Promise<boolean> {
    try {
      const chat = await this.client.getChatById(chatId);
      if (archive) {
        await chat.archive();
      } else {
        await chat.unarchive();
      }
      return true;
    } catch {
      return false;
    }
  }

  async pinChat(chatId: string, pin: boolean = true): Promise<boolean> {
    try {
      const chat = await this.client.getChatById(chatId);
      if (pin) {
        await chat.pin();
      } else {
        await chat.unpin();
      }
      return true;
    } catch {
      return false;
    }
  }

  async muteChat(chatId: string, mute: boolean = true, duration?: number): Promise<boolean> {
    try {
      const chat = await this.client.getChatById(chatId);
      if (mute && duration) {
        await chat.mute(duration);
      } else if (mute) {
        // Default 1 week mute
        await chat.mute(7 * 24 * 60 * 60);
      } else {
        await chat.unmute();
      }
      return true;
    } catch {
      return false;
    }
  }

  async deleteMessage(messageId: string, everyone: boolean = false): Promise<boolean> {
    try {
      const message = await this.client.getMessageById(messageId);
      if (message) {
        await message.delete(everyone);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async forwardMessage(messageId: string, chatId: string): Promise<MessageResult> {
    try {
      const message = await this.client.getMessageById(messageId);
      const chat = await this.client.getChatById(chatId);
      await message.forward(chat);

      return {
        success: true,
        messageId: messageId
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async disconnect(): Promise<void> {
    await this.client.destroy();
    this.isReady = false;
  }

  async logout(): Promise<void> {
    await this.client.logout();
    this.isReady = false;
    this.qrCodeData = null;
  }

  private formatPhoneNumber(input: string): string {
    const digits = input.replace(/\D/g, '');

    if (input.includes('@')) {
      return input;
    }

    return `${digits}@c.us`;
  }

  private transformMessage(message: WhatsAppMessageInternal): WhatsAppMessage {
    const baseMessage: WhatsAppMessage = {
      id: message.id._serialized,
      from: message.from,
      to: message.to,
      body: message.body,
      type: this.mapMessageType(message.type),
      timestamp: message.timestamp * 1000,
      hasMedia: message.hasMedia,
      fromMe: message.fromMe,
      isGroup: message.from.includes('@g.us'),
      author: message.author,
      mentionedIds: message.mentionedIds
    };

    if (message.hasMedia) {
      baseMessage.media = {
        mimetype: message.mimetype || 'application/octet-stream',
        filename: message.filename,
        size: message.mediaSize,
        width: message.width,
        height: message.height,
        duration: message.duration
      };
    }

    if (message.location) {
      baseMessage.location = message.location;
    }

    if ((message as any).contact) {
      baseMessage.contact = this.transformContact((message as any).contact);
    }

    if (message.hasQuotedMsg && message.quotedMsg) {
      baseMessage.quotedMessage = this.transformMessage(message.quotedMsg);
    }

    return baseMessage;
  }

  private transformChat(chat: any): WhatsAppChat {
    return {
      id: chat.id._serialized,
      name: chat.name,
      isGroup: chat.isGroup,
      participants: chat.participants ? chat.participants.map((p: any) => this.transformParticipant(p)) : undefined,
      unreadCount: chat.unreadCount,
      lastMessage: chat.lastMessage ? this.transformMessage(chat.lastMessage) : undefined,
      timestamp: chat.timestamp * 1000,
      archived: chat.archived,
      pinned: chat.pinned,
      muteExpiration: chat.muteExpiration
    };
  }

  private transformContact(contact: any): WhatsAppContact {
    return {
      id: contact.id._serialized,
      name: contact.name,
      pushname: contact.pushname,
      number: contact.number,
      formattedName: contact.formattedName,
      isBusiness: contact.isBusiness,
      isEnterprise: contact.isEnterprise,
      verifiedLevel: contact.verifiedLevel,
      profilePicUrl: contact.profilePicUrl,
      status: contact.status,
      labels: contact.labels
    };
  }

  private transformParticipant(participant: any): any {
    return {
      id: participant.id._serialized,
      isAdmin: participant.isAdmin,
      isSuperAdmin: participant.isSuperAdmin
    };
  }

  private transformMedia(media: any): WhatsAppMedia {
    return {
      mimetype: media.mimetype,
      filename: media.filename,
      data: media.data,
      size: media.size,
      width: media.width,
      height: media.height,
      duration: media.duration
    };
  }

  private mapMessageType(type: string): MessageType {
    const typeMap: Record<string, MessageType> = {
      'chat': 'text',
      'image': 'image',
      'video': 'video',
      'audio': 'audio',
      'document': 'document',
      'sticker': 'sticker',
      'location': 'location',
      'contact': 'contact',
      'call_log': 'call_log',
      'system': 'system'
    };
    return typeMap[type] || 'unknown';
  }
}

export default WhatsAppClient;