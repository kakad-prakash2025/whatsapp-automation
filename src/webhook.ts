/**
 * Webhook Handler
 * Handles sending WhatsApp events to configured webhook URLs
 */

import * as crypto from 'crypto';
import * as axios from 'axios';
import { WhatsAppPluginConfig, WhatsAppEvents, WebhookPayload } from '../types';

export interface WebhookOptions {
  url: string;
  secret?: string;
  timeout?: number;
  retryAttempts?: number;
  retryDelay?: number;
}

export interface WebhookEvent {
  event: keyof WhatsAppEvents;
  data: any;
}

export class WebhookHandler {
  private options: WebhookOptions;
  private queue: WebhookEvent[] = [];
  private processing: boolean = false;

  constructor(options: WebhookOptions) {
    this.options = {
      timeout: 10000,
      retryAttempts: 3,
      retryDelay: 1000,
      ...options
    };
  }

  /**
   * Send an event to the webhook
   */
  async send(event: keyof WhatsAppEvents, data: any): Promise<boolean> {
    const payload: WebhookPayload = {
      event,
      data,
      timestamp: Date.now()
    };

    // Add signature if secret is configured
    if (this.options.secret) {
      payload.signature = this.generateSignature(payload);
    }

    // Add to queue for processing
    this.queue.push({ event, data });

    // Process queue if not already processing
    if (!this.processing) {
      this.processQueue();
    }

    return true;
  }

  /**
   * Process the webhook queue
   */
  private async processQueue(): Promise<void> {
    if (this.queue.length === 0) {
      this.processing = false;
      return;
    }

    this.processing = true;

    while (this.queue.length > 0) {
      const webhookEvent = this.queue.shift()!;
      await this.deliverWithRetry(webhookEvent);
    }

    this.processing = false;
  }

  /**
   * Deliver a webhook with retry logic
   */
  private async deliverWithRetry(event: WebhookEvent): Promise<void> {
    const payload: WebhookPayload = {
      event: event.event,
      data: event.data,
      timestamp: Date.now()
    };

    if (this.options.secret) {
      payload.signature = this.generateSignature(payload);
    }

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= (this.options.retryAttempts ?? 3); attempt++) {
      try {
        await axios.default.post(this.options.url, payload, {
          timeout: this.options.timeout,
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'Cowork-WhatsApp-Plugin/1.0'
          }
        });

        // Success
        return;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // Don't retry on 4xx errors (client errors)
        if (axios.isAxiosError(error) && error.response && error.response.status >= 400 && error.response.status < 500) {
          console.error(`Webhook delivery failed (client error): ${error.response.status}`, error.response.data);
          return;
        }

        // Wait before retry
        if (attempt < (this.options.retryAttempts ?? 3)) {
          await this.sleep(this.options.retryDelay ?? 1000 * (attempt + 1));
        }
      }
    }

    // All retries failed
    console.error(`Webhook delivery failed after ${this.options.retryAttempts} retries:`, lastError?.message);
  }

  /**
   * Generate HMAC signature for payload
   */
  private generateSignature(payload: WebhookPayload): string {
    const secret = this.options.secret!;
    const payloadString = JSON.stringify(payload);
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(payloadString);
    const digest = hmac.digest('hex');
    return `sha256=${digest}`;
  }

  /**
   * Verify a webhook signature
   */
  static verifySignature(payload: string, signature: string, secret: string): boolean {
    const expectedSignature = `sha256=${crypto.createHmac('sha256', secret).update(payload).digest('hex')}`;
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get queue status
   */
  getQueueStatus(): { pending: number; processing: boolean } {
    return {
      pending: this.queue.length,
      processing: this.processing
    };
  }

  /**
   * Clear the queue
   */
  clearQueue(): void {
    this.queue = [];
  }

  /**
   * Update webhook options
   */
  updateOptions(options: Partial<WebhookOptions>): void {
    this.options = { ...this.options, ...options };
  }
}

/**
 * Create a webhook handler from plugin config
 */
export function createWebhookHandler(config: WhatsAppPluginConfig): WebhookHandler | null {
  if (!config.webhookUrl) {
    return null;
  }

  return new WebhookHandler({
    url: config.webhookUrl,
    secret: config.webhookSecret
  });
}

export default WebhookHandler;