/**
 * Basic Usage Example
 * Demonstrates how to use the WhatsApp plugin
 */

import { createClient, WhatsAppClient } from '../src';

async function main() {
  // Create client with custom config
  const client = createClient({
    sessionName: 'my-whatsapp-session',
    puppeteerOptions: {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    },
    autoReconnect: true
  });

  // Listen for events
  client.on('qr', (qr: string) => {
    console.log('\n📱 Scan this QR code with WhatsApp:');
    console.log(qr);
  });

  client.on('ready', () => {
    console.log('\n✅ WhatsApp connected and ready!');
  });

  client.on('authenticated', (session) => {
    console.log('🔐 Authenticated, session saved');
  });

  client.on('auth_failure', (error) => {
    console.error('❌ Authentication failed:', error.message);
  });

  client.on('disconnected', (reason) => {
    console.log('🔌 Disconnected:', reason);
  });

  client.on('message', (message) => {
    console.log(`📨 New message from ${message.from}: ${message.body}`);
  });

  // Initialize the client
  console.log('🚀 Initializing WhatsApp client...');
  await client.initialize();

  // Wait for ready event (with timeout)
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Initialization timeout - make sure to scan QR code'));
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

  // Example: Send a text message
  console.log('\n📤 Sending test message...');
  const sendResult = await client.sendTextMessage({
    phoneNumber: '+1234567890', // Replace with actual number
    message: 'Hello from Cowork WhatsApp Plugin! 👋'
  });

  if (sendResult.success) {
    console.log('✅ Message sent successfully! ID:', sendResult.messageId);
  } else {
    console.error('❌ Failed to send:', sendResult.error);
  }

  // Example: Get chats
  console.log('\n📋 Fetching chats...');
  const chatsResult = await client.getChats({ limit: 10 });
  if (chatsResult.success) {
    console.log(`Found ${chatsResult.chats?.length} chats:`);
    chatsResult.chats?.forEach(chat => {
      console.log(`  - ${chat.name || chat.id} (${chat.isGroup ? 'Group' : 'Individual'})`);
    });
  }

  // Example: Get contacts
  console.log('\n👥 Fetching contacts...');
  const contactsResult = await client.getContacts({ limit: 10 });
  if (contactsResult.success) {
    console.log(`Found ${contactsResult.contacts?.length} contacts:`);
    contactsResult.contacts?.forEach(contact => {
      console.log(`  - ${contact.name || contact.pushname || contact.number}`);
    });
  }

  // Example: Check connection status
  const status = client.getStatus();
  console.log('\n📊 Connection Status:', status);

  // Keep running to receive messages
  console.log('\n🎧 Listening for messages... (Press Ctrl+C to exit)');
}

// Run the example
main().catch(console.error);