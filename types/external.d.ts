/**
 * Type declarations for external modules
 */

declare module 'qrcode-terminal' {
  export function generate(data: string, options?: { small?: boolean }): void;
}

declare module 'fs-extra' {
  export function pathExists(path: string): Promise<boolean>;
  export function ensureDir(dir: string): Promise<void>;
  export function readJson(path: string): Promise<any>;
  export function writeJson(path: string, data: any, options?: { spaces?: number }): Promise<void>;
  export function pathExistsSync(path: string): boolean;
  export function ensureDirSync(dir: string): void;
  export function readFile(path: string): Promise<string>;
  export function writeFile(path: string, data: string): Promise<void>;
  export default {
    pathExists: (path: string) => Promise.resolve(true),
    ensureDir: (dir: string) => Promise.resolve(),
    readJson: (path: string) => Promise.resolve({}),
    writeJson: (path: string, data: any, options?: { spaces?: number }) => Promise.resolve(),
    pathExistsSync: (path: string) => true,
    ensureDirSync: (dir: string) => {},
    readFile: (path: string) => Promise.resolve(''),
    writeFile: (path: string, data: string) => Promise.resolve()
  };
}

declare module 'axios' {
  export default {
    post: (url: string, data: any, config?: any) => Promise<{ status: number; data: any; headers: any; statusText: string; config: any; request?: any }>,
    get: (url: string, config?: any) => Promise<{ status: number; data: any; headers: any; statusText: string; config: any; request?: any }>,
    put: (url: string, data: any, config?: any) => Promise<{ status: number; data: any; headers: any; statusText: string; config: any; request?: any }>,
    delete: (url: string, config?: any) => Promise<{ status: number; data: any; headers: any; statusText: string; config: any; request?: any }>
  };
  export function isAxiosError(error: any): error is { response?: any; message: string };
}

declare module 'crypto' {
  export function createHmac(algorithm: string, key: string): {
    update: (data: string | Buffer | Uint8Array) => this;
    digest: (encoding: string) => string;
  };
  export function timingSafeEqual(a: Buffer, b: Buffer): boolean;
}