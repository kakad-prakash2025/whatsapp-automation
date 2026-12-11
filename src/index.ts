/**
 * WhatsApp Cowork Plugin - Main Entry Point
 * Provides a clean API for interacting with WhatsApp Web
 */

import { WhatsAppClient } from './client';
import { ConfigManager, createConfigManager } from './config';
import { WebhookHandler, createWebhookHandler } from './webhook';
import {
  WhatsAppPluginConfig,
  WhatsAppMessage,
  WhatsAppChat,
  WhatsAppContact,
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
  QRCodeData,
  PluginManifest,
  SkillManifest,
  ConfigManifest
} from '../types';

// Re-export types
export * from '../types';

// Re-export client
export { WhatsAppClient } from './client';

// Re-export config and webhook
export { ConfigManager, createConfigManager } from './config';
export { WebhookHandler, createWebhookHandler } from './webhook';

/**
 * Plugin Manifest - Defines the plugin for Cowork
 */
export const manifest: PluginManifest = {
  name: 'cowork-whatsapp-plugin',
  version: '1.0.0',
  description: 'WhatsApp Web integration plugin for Cowork - send/receive messages, manage chats and contacts',
  author: 'Cowork Community',
  license: 'MIT',
  main: 'dist/index.js',
  skills: [
    {
      name: 'send-text-message',
      description: 'Send a text message to a WhatsApp contact or group',
      inputSchema: {
        type: 'object',
        properties: {
          phoneNumber: { type: 'string', description: 'Phone number in international format (e.g., +1234567890)' },
          message: { type: 'string', description: 'Text message to send' },
          options: {
            type: 'object',
            properties: {
              linkPreview: { type: 'boolean', description: 'Enable link preview' },
              quotedMessageId: { type: 'string', description: 'Quote a specific message' }
            }
          }
        },
        required: ['phoneNumber', 'message']
      },
      outputSchema: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          messageId: { type: 'string' },
          error: { type: 'string' }
        }
      }
    },
    {
      name: 'send-media-message',
      description: 'Send media (image, video, document, audio) to a WhatsApp contact or group',
      inputSchema: {
        type: 'object',
        properties: {
          phoneNumber: { type: 'string', description: 'Phone number in international format' },
          mediaPath: { type: 'string', description: 'Local file path or URL to media file' },
          caption: { type: 'string', description: 'Optional caption for the media' },
          options: {
            type: 'object',
            properties: {
              sendAudioAsVoice: { type: 'boolean', description: 'Send audio as voice message' },
              sendVideoAsGif: { type: 'boolean', description: 'Send video as GIF' },
              quotedMessageId: { type: 'string', description: 'Quote a specific message' }
            }
          }
        },
        required: ['phoneNumber', 'mediaPath']
      },
      outputSchema: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          messageId: { type: 'string' },
          error: { type: 'string' }
        }
      }
    },
    {
      name: 'send-location',
      description: 'Send a location to a WhatsApp contact or group',
      inputSchema: {
        type: 'object',
        properties: {
          phoneNumber: { type: 'string', description: 'Phone number in international format' },
          latitude: { type: 'number', description: 'Latitude coordinate' },
          longitude: { type: 'number', description: 'Longitude coordinate' },
          description: { type: 'string', description: 'Optional location description' }
        },
        required: ['phoneNumber', 'latitude', 'longitude']
      },
      outputSchema: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          messageId: { type: 'string' },
          error: { type: 'string' }
        }
      }
    },
    {
      name: 'send-contact',
      description: 'Share a contact with a WhatsApp contact or group',
      inputSchema: {
        type: 'object',
        properties: {
          phoneNumber: { type: 'string', description: 'Phone number to send contact to' },
          contactPhoneNumber: { type: 'string', description: 'Phone number of the contact to share' }
        },
        required: ['phoneNumber', 'contactPhoneNumber']
      },
      outputSchema: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          messageId: { type: 'string' },
          error: { type: 'string' }
        }
      }
    },
    {
      name: 'get-messages',
      description: 'Retrieve messages from a WhatsApp chat',
      inputSchema: {
        type: 'object',
        properties: {
          phoneNumber: { type: 'string', description: 'Phone number to get messages from' },
          chatId: { type: 'string', description: 'Direct chat ID (alternative to phoneNumber)' },
          limit: { type: 'number', description: 'Maximum number of messages to retrieve', default: 50 },
          before: { type: 'string', format: 'date-time', description: 'Get messages before this date' },
          after: { type: 'string', format: 'date-time', description: 'Get messages after this date' }
        }
      },
      outputSchema: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          messages: {
            type: 'array',
            items: { type: 'object' }
          },
          error: { type: 'string' }
        }
      }
    },
    {
      name: 'get-chats',
      description: 'List WhatsApp chats with optional filters',
      inputSchema: {
        type: 'object',
        properties: {
          limit: { type: 'number', description: 'Maximum number of chats to retrieve', default: 50 },
          archived: { type: 'boolean', description: 'Filter by archived status' },
          groupsOnly: { type: 'boolean', description: 'Only return group chats' }
        }
      },
      outputSchema: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          chats: {
            type: 'array',
            items: { type: 'object' }
          },
          error: { type: 'string' }
        }
      }
    },
    {
      name: 'get-contacts',
      description: 'Search and retrieve WhatsApp contacts',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query for contacts' },
          limit: { type: 'number', description: 'Maximum number of contacts to retrieve', default: 50 }
        }
      },
      outputSchema: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          contacts: {
            type: 'array',
            items: { type: 'object' }
          },
          error: { type: 'string' }
        }
      }
    },
    {
      name: 'get-connection-status',
      description: 'Get the current WhatsApp connection status',
      inputSchema: {
        type: 'object',
        properties: {}
      },
      outputSchema: {
        type: 'object',
        properties: {
          connected: { type: 'boolean' },
          authenticated: { type: 'boolean' },
          phoneNumber: { type: 'string' },
          pushname: { type: 'string' },
          battery: { type: 'number' },
          platform: { type: 'string' }
        }
      }
    },
    {
      name: 'get-qr-code',
      description: 'Get the QR code for WhatsApp Web authentication',
      inputSchema: {
        type: 'object',
        properties: {}
      },
      outputSchema: {
        type: 'object',
        properties: {
          qr: { type: 'string' },
          expiresAt: { type: 'number' }
        }
      }
    },
    {
      name: 'manage-chat',
      description: 'Manage chat settings (archive, pin, mute, mark as read)',
      inputSchema: {
        type: 'object',
        properties: {
          chatId: { type: 'string', description: 'Chat ID to manage' },
          action: {
            type: 'string',
            enum: ['archive', 'unarchive', 'pin', 'unpin', 'mute', 'unmute', 'mark-read'],
            description: 'Action to perform'
          },
          duration: { type: 'number', description: 'Mute duration in seconds (for mute action)' }
        },
        required: ['chatId', 'action']
      },
      outputSchema: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          error: { type: 'string' }
        }
      }
    },
    {
      name: 'delete-message',
      description: 'Delete a sent message',
      inputSchema: {
        type: 'object',
        properties: {
          messageId: { type: 'string', description: 'Message ID to delete' },
          everyone: { type: 'boolean', description: 'Delete for everyone (not just me)', default: false }
        },
        required: ['messageId']
      },
      outputSchema: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          error: { type: 'string' }
        }
      }
    },
    {
      name: 'forward-message',
      description: 'Forward a message to another chat',
      inputSchema: {
        type: 'object',
        properties: {
          messageId: { type: 'string', description: 'Message ID to forward' },
          chatId: { type: 'string', description: 'Target chat ID' }
        },
        required: ['messageId', 'chatId']
      },
      outputSchema: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          messageId: { type: 'string' },
          error: { type: 'string' }
        }
      }
    }
  ],
  config: [
    {
      key: 'sessionName',
      type: 'string',
      description: 'Name for the WhatsApp session (used for session storage)',
      required: false,
      default: 'cowork-whatsapp-session'
    },
    {
      key: 'authStrategy',
      type: 'string',
      description: 'Authentication strategy: local (file-based) or remote',
      required: false,
      default: 'local'
    },
    {
      key: 'dataPath',
      type: 'string',
      description: 'Path to store session data',
      required: false,
      default: '.whatsapp-session'
    },
    {
      key: 'puppeteerOptions.headless',
      type: 'boolean',
      description: 'Run Puppeteer in headless mode',
      required: false,
      default: true
    },
    {
      key: 'webhookUrl',
      type: 'string',
      description: 'Webhook URL for receiving events',
      required: false
    },
    {
      key: 'webhookSecret',
      type: 'string',
      description: 'Secret for webhook signature verification',
      required: false
    },
    {
      key: 'autoReconnect',
      type: 'boolean',
      description: 'Automatically reconnect on disconnection',
      required: false,
      default: true
    },
    {
      key: 'reconnectInterval',
      type: 'number',
      description: 'Reconnection interval in milliseconds',
      required: false,
      default: 30000
    }
  ],
  permissions: [
    'whatsapp:send',
    'whatsapp:receive',
    'whatsapp:contacts:read',
    'whatsapp:chats:read',
    'whatsapp:chats:manage',
    'whatsapp:media:send'
  ]
};

/**
 * Create a new WhatsApp client instance
 */
export function createClient(config?: WhatsAppPluginConfig): WhatsAppClient {
  return new WhatsAppClient(config);
}

/**
 * Default export for plugin loading
 */
export default {
  manifest,
  createClient,
  WhatsAppClient,
  ConfigManager,
  createConfigManager,
  WebhookHandler,
  createWebhookHandler
};