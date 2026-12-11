# Cowork WhatsApp Plugin

A comprehensive WhatsApp Web integration plugin for Cowork, built with TypeScript and [whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js).

## Features

- 📱 **Send text messages** to individuals or groups
- 📎 **Send media** (images, videos, documents, audio, stickers)
- 📍 **Send locations** with coordinates and descriptions
- 👤 **Share contacts** from your address book
- 💬 **Retrieve messages** from chats with filtering options
- 📋 **List chats** with filters (archived, groups only, etc.)
- 👥 **Search contacts** by name, number, or query
- 🔗 **Manage chats** (archive, pin, mute, mark as read)
- 🗑️ **Delete messages** (for me or everyone)
- ➡️ **Forward messages** between chats
- 📊 **Connection status** monitoring
- 📱 **QR code authentication** for WhatsApp Web
- 🔄 **Auto-reconnection** on disconnect

## Installation

```bash
npm install cowork-whatsapp-plugin
```

Or build from source:

```bash
git clone <repository>
cd whatsapp-plugin
npm install
npm run build
```

## Configuration

Create a `config.json` file or pass configuration when creating the client:

```json
{
  "whatsapp": {
    "sessionName": "cowork-whatsapp-session",
    "authStrategy": "local",
    "dataPath": ".whatsapp-session",
    "puppeteerOptions": {
      "headless": true,
      "args": [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage"
      ]
    },
    "autoReconnect": true,
    "reconnectInterval": 30000
  }
}
```

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `sessionName` | string | `cowork-whatsapp-session` | Session identifier for storage |
| `authStrategy` | `local` \| `remote` | `local` | Authentication storage strategy |
| `dataPath` | string | `.whatsapp-session` | Path to store session data |
| `puppeteerOptions.headless` | boolean | `true` | Run browser in headless mode |
| `puppeteerOptions.args` | string[] | [...] | Chrome launch arguments |
| `webhookUrl` | string | - | Webhook URL for events |
| `webhookSecret` | string | - | Secret for webhook verification |
| `autoReconnect` | boolean | `true` | Auto-reconnect on disconnect |
| `reconnectInterval` | number | `30000` | Reconnect interval (ms) |

## Usage

### Basic Usage

```typescript
import { createClient } from 'cowork-whatsapp-plugin';

const client = createClient({
  sessionName: 'my-session',
  puppeteerOptions: { headless: true }
});

// Initialize and wait for QR code
await client.initialize();

// Get QR code for authentication
const qr = client.getQRCode();
console.log('Scan this QR code with WhatsApp:', qr?.qr);

// Wait for ready
client.once('ready', async () => {
  console.log('WhatsApp connected!');

  // Send a text message
  const result = await client.sendTextMessage({
    phoneNumber: '+1234567890',
    message: 'Hello from Cowork!'
  });
  console.log('Message sent:', result);
});
```

### Using Skills (Cowork Integration)

```typescript
import { sendTextMessage, getMessages, getChats } from 'cowork-whatsapp-plugin/skills';

// In a Cowork skill context
const result = await sendTextMessage.execute({
  phoneNumber: '+1234567890',
  message: 'Hello from Cowork skill!'
}, context);

// Get recent messages
const messages = await getMessages.execute({
  phoneNumber: '+1234567890',
  limit: 10
}, context);
```

### Available Skills

| Skill | Description |
|-------|-------------|
| `send-text-message` | Send a text message |
| `send-media-message` | Send media (image, video, document, audio) |
| `send-location` | Send a location |
| `send-contact` | Share a contact |
| `get-messages` | Retrieve messages from a chat |
| `get-chats` | List chats with filters |
| `get-contacts` | Search contacts |
| `get-connection-status` | Get connection status |
| `get-qr-code` | Get QR code for auth |
| `manage-chat` | Archive, pin, mute, mark as read |
| `delete-message` | Delete a message |
| `forward-message` | Forward a message |

## Events

The client emits the following events:

```typescript
client.on('ready', () => {});
client.on('qr', (qr: string) => {});
client.on('authenticated', (session) => {});
client.on('auth_failure', (error) => {});
client.on('disconnected', (reason) => {});
client.on('message', (message) => {});
client.on('message_create', (message) => {});
client.on('message_revoke', (message) => {});
client.on('message_ack', (message, ack) => {});
client.on('media_uploaded', (media) => {});
client.on('group_join', (chat, participant) => {});
client.on('group_leave', (chat, participant) => {});
client.on('group_update', (chat) => {});
client.on('contact_changed', (contact) => {});
client.on('chat_archived', (chat) => {});
client.on('chat_unarchived', (chat) => {});
client.on('chat_pinned', (chat) => {});
client.on('chat_unpinned', (chat) => {});
client.on('loading_screen', (percent, message) => {});
```

## Webhook Integration

Configure a webhook to receive events:

```typescript
const client = createClient({
  webhookUrl: 'https://your-server.com/webhook',
  webhookSecret: 'your-secret-key'
});
```

Webhook payload format:
```json
{
  "event": "message",
  "data": { ... },
  "timestamp": 1234567890,
  "signature": "sha256=..."
}
```

## Authentication

The plugin uses **WhatsApp Web** authentication via QR code:

1. Run the client
2. A QR code will be displayed in the terminal
3. Open WhatsApp on your phone → Settings → Linked Devices → Link a Device
4. Scan the QR code
5. You're connected!

Session data is stored locally (by default in `.whatsapp-session/`) so you only need to scan once.

## Requirements

- Node.js 18+
- Chrome/Chromium (for Puppeteer)
- WhatsApp account with WhatsApp Web access

## Notes & Limitations

⚠️ **Important**: This plugin uses the unofficial WhatsApp Web API. Consider:
- Not officially supported by Meta/WhatsApp
- May break when WhatsApp updates their web client
- Rate limits apply (don't spam)
- Use responsibly and respect WhatsApp's Terms of Service

For production use with high volume, consider the official [WhatsApp Business API](https://developers.facebook.com/docs/whatsapp).

## License

MIT