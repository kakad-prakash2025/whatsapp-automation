/**
 * Skill: Get Messages
 * Retrieve messages from a WhatsApp chat
 */

import { createClient, WhatsAppClient } from '../src';

interface GetMessagesInput {
  phoneNumber?: string;
  chatId?: string;
  limit?: number;
  before?: string;
  after?: string;
}

interface GetMessagesOutput {
  success: boolean;
  messages?: any[];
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
  name: 'get-messages',
  description: 'Retrieve messages from a WhatsApp chat',

  async execute(input: GetMessagesInput, context: SkillContext): Promise<GetMessagesOutput> {
    const client = await getOrCreateClient(context);

    if (!input.phoneNumber && !input.chatId) {
      return {
        success: false,
        error: 'Either phoneNumber or chatId is required'
      };
    }

    try {
      const result = await client.getMessages({
        phoneNumber: input.phoneNumber,
        chatId: input.chatId,
        limit: input.limit,
        before: input.before ? new Date(input.before) : undefined,
        after: input.after ? new Date(input.after) : undefined
      });
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get messages'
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