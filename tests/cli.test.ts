import * as path from 'path';
import { parseJsonInput, loadPluginConfig, runCli, SKILL_DESCRIPTIONS } from '../src/cli';

jest.mock('whatsapp-web.js', () => ({
  Client: jest.fn().mockImplementation(() => ({
    initialize: jest.fn().mockResolvedValue(undefined),
    destroy: jest.fn().mockResolvedValue(undefined),
    on: jest.fn(),
    once: jest.fn(),
    info: { wid: { user: '1234567890' }, pushname: 'Test User' },
    pupPage: {}
  })),
  LocalAuth: jest.fn()
}));

describe('WhatsApp Skill CLI', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('parses valid JSON object inputs', () => {
    expect(parseJsonInput()).toEqual({});
    expect(parseJsonInput('')).toEqual({});
    expect(parseJsonInput('{"phoneNumber":"+1234567890"}')).toEqual({
      phoneNumber: '+1234567890'
    });
  });

  it('rejects non-object JSON inputs', () => {
    expect(() => parseJsonInput('["a"]')).toThrow('Input JSON must be an object');
    expect(() => parseJsonInput('123')).toThrow('Input JSON must be an object');
  });

  it('lists all 12 skills', async () => {
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    const code = await runCli(['list']);
    expect(code).toBe(0);
    const output = JSON.parse(logSpy.mock.calls[0][0]);
    expect(output.skills).toHaveLength(12);
    expect(Object.keys(SKILL_DESCRIPTIONS)).toContain('send-text-message');
  });

  it('returns exit code 1 for unknown skills', async () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const code = await runCli(['nonexistent-skill']);
    expect(code).toBe(1);
    const output = JSON.parse(errSpy.mock.calls[0][0]);
    expect(output.success).toBe(false);
  });

  it('loads default config with resolved dataPath', async () => {
    const repoRoot = path.resolve(__dirname, '..');
    const config = await loadPluginConfig(repoRoot);
    expect(config.sessionName).toBe('cowork-whatsapp-session');
    expect(path.isAbsolute(config.dataPath || '')).toBe(true);
  });
});
