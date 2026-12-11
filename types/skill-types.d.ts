/**
 * Type definitions for Cowork skill framework (stub)
 */
declare module '@cowork/skill-types' {
  export interface SkillContext {
    store: {
      has: (key: string) => boolean;
      get: <T>(key: string) => T;
      set: (key: string, value: any) => void;
      delete: (key: string) => boolean;
    };
    config?: {
      [key: string]: any;
    };
    emit?: (event: string, data?: any) => void;
  }

  export interface Skill<Input = any, Output = any> {
    name: string;
    description: string;
    execute: (input: Input, context: SkillContext) => Promise<Output>;
  }
}