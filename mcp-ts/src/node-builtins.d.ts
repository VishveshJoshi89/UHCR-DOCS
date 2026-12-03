// Minimal ambient declarations so `tsc` builds offline without requiring `@types/node`.
declare module "node:fs" {
  export function existsSync(path: string): boolean;
  export function readFileSync(path: string, encoding: "utf8"): string;
}

declare module "node:path" {
  export function dirname(p: string): string;
  export function resolve(...paths: string[]): string;
  export function join(...paths: string[]): string;
}

declare module "node:readline" {
  export interface Interface {
    on(event: "line", listener: (line: string) => void | Promise<void>): this;
  }
  export function createInterface(options: { input: unknown; crlfDelay?: number }): Interface;
}

declare module "node:url" {
  export function fileURLToPath(url: string): string;
}

declare const process: {
  env: Record<string, string | undefined>;
  stdin: unknown;
  stdout: { write(chunk: string): boolean };
};
