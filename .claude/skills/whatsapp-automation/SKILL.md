---
name: whatsapp-automation
description: Automate WhatsApp Web messaging, read chats/messages/contacts, manage chats, and authenticate WhatsApp Web via QR code using the whatsapp-plugin CLI. Use when the user asks to send a WhatsApp message, media, location, or contact, read WhatsApp chats or messages, search contacts, forward/delete messages, or check/link WhatsApp Web.
---

# WhatsApp Automation Skill

Use this skill to interact with WhatsApp Web through the local `cowork-whatsapp-plugin` CLI (`dist/src/cli.js`).

## Setup & Prerequisites

1. Locate the plugin directory:
   - If you are inside the `whatsapp-plugin` repository, use the current working directory.
   - Otherwise, use `$WHATSAPP_PLUGIN_DIR` (or ask the user for the path to their cloned `whatsapp-automation` / `whatsapp-plugin` repo).
2. Ensure the project is built (`dist/src/cli.js` exists). If not, run:
   ```bash
   npm install
   npm run build
   ```
3. **First-time authentication (QR code):**
   If no `.whatsapp-session` folder exists yet, run:
   ```bash
   node dist/src/cli.js auth
   ```
   A QR code will print in the terminal. Ask the user to scan it in WhatsApp on their phone (**Settings → Linked Devices → Link a Device**). Session state is saved locally in `.whatsapp-session/`.

## Running Skills

Run any skill with:

```bash
node dist/src/cli.js <skill-name> '<json-input>'
```

On PowerShell, wrap JSON cleanly using single quotes or escaped double quotes:

```powershell
node dist/src/cli.js send-text-message '{"phoneNumber":"+1234567890","message":"Hello!"}'
```

### Available Commands & Skills

| Command / Skill | JSON Input | Description |
|---|---|---|
| `list` | _(none)_ | List all available skills as JSON |
| `auth` | _(none)_ | Initialize WhatsApp Web and wait for QR scan |
| `get-connection-status` | `{}` | Get connection & authentication status |
| `get-qr-code` | `{}` | Get current QR code data (when unauthenticated) |
| `send-text-message` | `{"phoneNumber":"+1...","message":"..."}` | Send a text message (optional `options`: `{linkPreview, quotedMessageId}`) |
| `send-media-message` | `{"phoneNumber":"+1...","mediaPath":"./file.png","caption":"..."}` | Send image, video, document, or audio |
| `send-location` | `{"phoneNumber":"+1...","latitude":37.77,"longitude":-122.41,"description":"..."}` | Send a map location |
| `send-contact` | `{"phoneNumber":"+1...","contactPhoneNumber":"+1..."}` | Share a contact |
| `get-messages` | `{"phoneNumber":"+1...","limit":20}` | Retrieve chat messages (`phoneNumber` or `chatId`, optional `limit`, `before`, `after`) |
| `get-chats` | `{"limit":20,"archived":false,"groupsOnly":false}` | List chats with optional filters |
| `get-contacts` | `{"query":"name","limit":20}` | Search/list WhatsApp contacts |
| `manage-chat` | `{"chatId":"...","action":"archive"}` | Actions: `archive`, `unarchive`, `pin`, `unpin`, `mute`, `unmute`, `mark-read` (optional `duration` in seconds) |
| `delete-message` | `{"messageId":"...","everyone":false}` | Delete a sent message |
| `forward-message` | `{"messageId":"...","chatId":"..."}` | Forward a message to another chat |

## Safety Rules

- **Always confirm with the user before sending, forwarding, or deleting messages** unless the user explicitly specified the exact recipient and message content in their request.
- Use international phone format (`+1234567890`) or full WhatsApp IDs (`1234567890@c.us` for users, `1234567890-123456@g.us` for groups).
- Never commit or expose `.whatsapp-session/` or `config.local.json`.
