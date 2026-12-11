/**
 * Skill: Delete Message
 * Delete a sent message
 */

import { createClient, WhatsAppClient } from '../src';

interface DeleteMessageInput {
  messageId: string;
  everyone?: boolean;
}

interface DeleteMessageOutput {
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
  name: 'delete-message',
  description: 'Delete a sent message',

  async execute(input: DeleteMessageInput, context: SkillContext): Promise<DeleteMessageOutput> {
    const client = await getOrCreateClient(context);

    if (!input.messageId) {
      return {
        success: false,
        error: 'messageId is required'
      };
    }

    try {
      const result = await client.deleteMessage(input.messageId, input.everyone ?? false);
      return { success: result };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete message'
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