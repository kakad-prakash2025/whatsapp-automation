#!/usr/bin/env node
/**
 * CLI Runner for WhatsApp Cowork Plugin Skills
 * Allows Claude Skills (SKILL.md) and terminal users to execute plugin skills.
 */

import * as fs from 'fs-extra';
import * as path from 'path';
import { ConfigManager } from './config';
import { WhatsAppPluginConfig } from '../types';
import type { WhatsAppClient } from './client';

export interface SkillDefinition {
  name: string;
  description: string;
  execute: (input: any, context: any) => Promise<any>;
}

export const SKILL_DESCRIPTIONS: Record<string, string> = {
  'send-text-message': 'Send a text message to a WhatsApp contact or group',
  'send-media-message': 'Send media (image, video, document, audio) to a WhatsApp contact or group',
  'send-location': 'Send a location to a WhatsApp contact or group',
  'send-contact': 'Share a contact with a WhatsApp contact or group',
  'get-messages': 'Retrieve messages from a WhatsApp chat',
  'get-chats': 'List WhatsApp chats with optional filters',
  'get-contacts': 'Search and retrieve WhatsApp contacts',
  'get-connection-status': 'Get the current WhatsApp connection status',
  'get-qr-code': 'Get the QR code for WhatsApp Web authentication',
  'manage-chat': 'Manage chat settings (archive, pin, mute, mark as read)',
  'delete-message': 'Delete a sent message',
  'forward-message': 'Forward a message to another chat'
};

function loadSkills(): Record<string, SkillDefinition> {
  // Lazy-load skills so `list`/`help` avoid initializing Puppeteer via whatsapp-web.js
  const skills = require('../skills/__init__');
  return {
    'send-text-message': skills.sendTextMessage,
    'send-media-message': skills.sendMediaMessage,
    'send-location': skills.sendLocation,
    'send-contact': skills.sendContact,
    'get-messages': skills.getMessages,
    'get-chats': skills.getChats,
    'get-contacts': skills.getContacts,
    'get-connection-status': skills.getConnectionStatus,
    'get-qr-code': skills.getQRCode,
    'manage-chat': skills.manageChat,
    'delete-message': skills.deleteMessage,
    'forward-message': skills.forwardMessage
  };
}

export function parseJsonInput(raw?: string): Record<string, any> {
  if (!raw || raw.trim() === '') {
    return {};
  }
  const parsed = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Input JSON must be an object');
  }
  return parsed;
}

export async function loadPluginConfig(baseDir: string): Promise<WhatsAppPluginConfig> {
  const localConfigPath = path.join(baseDir, 'config.local.json');
  const defaultConfigPath = path.join(baseDir, 'config', 'default.json');
  const configPath = (await fs.pathExists(localConfigPath)) ? localConfigPath : defaultConfigPath;

  const manager = new ConfigManager({ configPath });
  await manager.load();
  const loaded = manager.getConfig() as Record<string, any>;
  const whatsappSection = (loaded.whatsapp && typeof loaded.whatsapp === 'object') ? loaded.whatsapp : {};

  const merged: WhatsAppPluginConfig = {
    ...loaded,
    ...whatsappSection
  };

  if (merged.dataPath && !path.isAbsolute(merged.dataPath)) {
    merged.dataPath = path.resolve(baseDir, merged.dataPath);
  }

  return merged;
}

function createSkillContext(config: WhatsAppPluginConfig) {
  const storeMap = new Map<string, any>();
  return {
    store: {
      has: (key: string) => storeMap.has(key),
      get: <T>(key: string) => storeMap.get(key) as T,
      set: (key: string, value: any) => {
        storeMap.set(key, value);
      }
    },
    config: { whatsapp: { ...config, autoReconnect: false } }
  };
}

async function findRepoRoot(startDir: string): Promise<string> {
  let current = startDir;
  for (let i = 0; i < 4; i++) {
    if (await fs.pathExists(path.join(current, 'package.json'))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return path.resolve(startDir, '..', '..');
}

async function runAuth(config: WhatsAppPluginConfig): Promise<void> {
  const { createClient } = require('./index');
  const client: WhatsAppClient = createClient({ ...config, autoReconnect: false });
  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('WhatsApp authentication timed out after 120 seconds'));
      }, 120000);

      client.once('ready', () => {
        clearTimeout(timeout);
        const status = client.getStatus();
        console.log(JSON.stringify({ success: true, authenticated: true, status }, null, 2));
        resolve();
      });

      client.once('auth_failure', (err: Error) => {
        clearTimeout(timeout);
        reject(err);
      });

      client.initialize().catch((err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });
  } finally {
    await client.disconnect().catch(() => {});
  }
}

function printHelp(): void {
  const skillList = Object.entries(SKILL_DESCRIPTIONS)
    .map(([name, description]) => `  ${name.padEnd(24)} ${description}`)
    .join('\n');
  console.log(
    `Usage: whatsapp-skill <command|skill-name> ['<json-input>']\n\n` +
      `Commands:\n` +
      `  list                     List all available skills as JSON\n` +
      `  auth                     Initialize WhatsApp Web and wait for QR scan\n` +
      `  help                     Show this help message\n\n` +
      `Skills:\n${skillList}\n`
  );
}

export async function runCli(argv: string[]): Promise<number> {
  const [command, rawInput] = argv;
  const repoRoot = await findRepoRoot(__dirname);

  if (!command || command === 'help' || command === '--help' || command === '-h') {
    printHelp();
    return 0;
  }

  if (command === 'list') {
    const list = Object.entries(SKILL_DESCRIPTIONS).map(([name, description]) => ({
      name,
      description
    }));
    console.log(JSON.stringify({ skills: list }, null, 2));
    return 0;
  }

  if (command !== 'auth' && !(command in SKILL_DESCRIPTIONS)) {
    console.error(JSON.stringify({ success: false, error: `Unknown skill or command: ${command}` }));
    return 1;
  }

  const config = await loadPluginConfig(repoRoot);

  if (command === 'auth') {
    await runAuth(config);
    return 0;
  }

  const skills = loadSkills();
  const skill = skills[command];

  const input = parseJsonInput(rawInput);
  const context = createSkillContext(config);

  try {
    const result = await skill.execute(input, context);
    console.log(JSON.stringify(result, null, 2));
    return result && result.success === false ? 1 : 0;
  } finally {
    if (context.store.has('whatsapp-client')) {
      const client = context.store.get<WhatsAppClient>('whatsapp-client');
      await client.disconnect().catch(() => {});
    }
  }
}

if (require.main === module) {
  runCli(process.argv.slice(2))
    .then((code) => process.exit(code))
    .catch((err) => {
      console.error(
        JSON.stringify({
          success: false,
          error: err instanceof Error ? err.message : String(err)
        })
      );
      process.exit(1);
    });
}
