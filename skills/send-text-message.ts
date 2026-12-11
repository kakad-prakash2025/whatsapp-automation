/**
 * Skill: Send Text Message
 * Send a text message to a WhatsApp contact or group
 */

import { createClient, WhatsAppClient } from '../src';

interface SendTextMessageInput {
  phoneNumber: string;
  message: string;
  options?: {
    linkPreview?: boolean;
    quotedMessageId?: string;
  };
}

interface SendTextMessageOutput {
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
  name: 'send-text-message',
  description: 'Send a text message to a WhatsApp contact or group',

  async execute(input: SendTextMessageInput, context: SkillContext): Promise<SendTextMessageOutput> {
    const client = await getOrCreateClient(context);

    if (!input.phoneNumber || !input.message) {
      return {
        success: false,
        error: 'phoneNumber and message are required'
      };
    }

    try {
      const result = await client.sendTextMessage({
        phoneNumber: input.phoneNumber,
        message: input.message,
        options: input.options
      });
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send message'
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