/**
 * Skill: Get Chats
 * List WhatsApp chats with optional filters
 */

import { createClient, WhatsAppClient } from '../src';

interface GetChatsInput {
  limit?: number;
  archived?: boolean;
  groupsOnly?: boolean;
}

interface GetChatsOutput {
  success: boolean;
  chats?: any[];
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
  name: 'get-chats',
  description: 'List WhatsApp chats with optional filters',

  async execute(input: GetChatsInput, context: SkillContext): Promise<GetChatsOutput> {
    const client = await getOrCreateClient(context);

    try {
      const result = await client.getChats({
        limit: input.limit,
        archived: input.archived,
        groupsOnly: input.groupsOnly
      });
      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get chats'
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