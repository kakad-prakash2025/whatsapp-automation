/**
 * Skill: Forward Message
 * Forward a message to another chat
 */

import { createClient, WhatsAppClient } from '../src';

interface ForwardMessageInput {
  messageId: string;
  chatId: string;
}

interface ForwardMessageOutput {
  success: boolean;
  messageId?: string;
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
  name: 'forward-message',
  description: 'Forward a message to another chat',

  async execute(input: ForwardMessageInput, context: SkillContext): Promise<ForwardMessageOutput> {
    const client = await getOrCreateClient(context);

    if (!input.messageId || !input.chatId) {
      return {
        success: false,
        error: 'messageId and chatId are required'
      };
    }

    try {
      const result = await client.forwardMessage(input.messageId, input.chatId);
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to forward message'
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