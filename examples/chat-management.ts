/**
 * Chat Management Example
 * Demonstrates chat management features
 */

import { createClient } from '../src';

async function main() {
  const client = createClient({
    sessionName: 'chat-management-session'
  });

  client.on('qr', (qr) => console.log('📱 Scan QR code:', qr));
  client.on('ready', () => console.log('✅ Ready!'));

  await client.initialize();

  // Wait for ready
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Timeout')), 120000);
    client.once('ready', () => { clearTimeout(timeout); resolve(); });
    client.once('auth_failure', (err) => { clearTimeout(timeout); reject(err); });
  });

  // Get all chats
  console.log('\n📋 Getting all chats...');
  const chatsResult = await client.getChats({ limit: 20 });
  if (chatsResult.success && chatsResult.chats) {
    for (const chat of chatsResult.chats) {
      console.log(`\n💬 Chat: ${chat.name || chat.id}`);
      console.log(`   Type: ${chat.isGroup ? 'Group' : 'Individual'}`);
      console.log(`   Unread: ${chat.unreadCount}`);
      console.log(`   Archived: ${chat.archived}`);
      console.log(`   Pinned: ${chat.pinned}`);

      // Demonstrate chat management on first chat
      if (chat === chatsResult.chats[0]) {
        const chatId = chat.id;

        // Archive chat
        console.log('\n📦 Archiving chat...');
        await client.archiveChat(chatId, true);

        // Unarchive chat
        console.log('📤 Unarchiving chat...');
        await client.archiveChat(chatId, false);

        // Pin chat
        console.log('📌 Pinning chat...');
        await client.pinChat(chatId, true);

        // Unpin chat
        console.log('📍 Unpinning chat...');
        await client.pinChat(chatId, false);

        // Mute chat for 1 hour
        console.log('🔇 Muting chat for 1 hour...');
        await client.muteChat(chatId, true, 3600);

        // Unmute chat
        console.log('🔊 Unmuting chat...');
        await client.muteChat(chatId, false);

        // Mark as read
        console.log('✅ Marking as read...');
        await client.markAsRead(chatId);
      }
    }
  }

  // Get only groups
  console.log('\n👥 Getting groups only...');
  const groupsResult = await client.getChats({ groupsOnly: true, limit: 10 });
  if (groupsResult.success) {
    console.log(`Found ${groupsResult.chats?.length} groups`);
  }

  // Get archived chats
  console.log('\n📦 Getting archived chats...');
  const archivedResult = await client.getChats({ archived: true, limit: 10 });
  if (archivedResult.success) {
    console.log(`Found ${archivedResult.chats?.length} archived chats`);
  }

  console.log('\n✅ Chat management demo complete!');
  process.exit(0);
}

main().catch(console.error);