/**
 * Skill: Manage Chat
 * Manage chat settings (archive, pin, mute, mark as read)
 */

import { createClient, WhatsAppClient } from '../src';

type ChatAction = 'archive' | 'unarchive' | 'pin' | 'unpin' | 'mute' | 'unmute' | 'mark-read';

interface ManageChatInput {
  chatId: string;
  action: ChatAction;
  duration?: number;
}

interface ManageChatOutput {
  success: boolean;
  error?: string;
}

interface SkillContext {
  store: {
    has: (key: string) => boolean;
    get: <T>(key: string) => T;
    set: (key: string, value: any) => void;
  };
  config?: { whatsapp?: any };
  emit?: (event: string, data?: any) => void;
  once?: (event: string, callback: (...args: any[]) => void) => void;
  on?: (event: string, callback: (...args: any[]) => void) => void;
}

const skill = {
  name: 'manage-chat',
  description: 'Manage chat settings (archive, pin, mute, mark as read)',

  async execute(input: ManageChatInput, context: SkillContext): Promise<ManageChatOutput> {
    const client = await getOrCreateClient(context);

    if (!input.chatId || !input.action) {
      return {
        success: false,
        error: 'chatId and action are required'
      };
    }

    try {
      let result: boolean;

      switch (input.action) {
        case 'archive':
          result = await client.archiveChat(input.chatId, true);
          break;
        case 'unarchive':
          result = await client.archiveChat(input.chatId, false);
          break;
        case 'pin':
          result = await client.pinChat(input.chatId, true);
          break;
        case 'unpin':
          result = await client.pinChat(input.chatId, false);
          break;
        case 'mute':
          result = await client.muteChat(input.chatId, true, input.duration);
          break;
        case 'unmute':
          result = await client.muteChat(input.chatId, false);
          break;
        case 'mark-read':
          result = await client.markAsRead(input.chatId);
          break;
        default:
          return {
            success: false,
            error: `Unknown action: ${input.action}`
          };
      }

      return { success: result };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to manage chat'
      };
    }
  }
};

async function getOrCreateClient(context: SkillContext): Promise<WhatsAppClient> {
  if (context.store.has('whatsapp-client')) {
    return context.store.get('whatsapp-client');
  }

  const config = context.config?.whatsapp || {};
  const client = createClient(config);

  const status = client.getStatus();
  if (!status.authenticated) {
    await client.initialize();
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('WhatsApp client initialization timeout'));
      }, 120000);

      client.once('ready', () => {
        clearTimeout(timeout);
        resolve();
      });
      client.once('auth_failure', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });
  }

  context.store.set('whatsapp-client', client);
  return client;
}

export default skill;