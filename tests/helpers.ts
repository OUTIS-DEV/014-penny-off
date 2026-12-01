import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../src/app.js';

export type RunningApi = { baseUrl: string; close: () => Promise<void> };

export async function startApi(): Promise<RunningApi> {
  const app = createApp();
  const server: Server = await new Promise((resolve) => {
    const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
  });
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${port}/api`,
    close: () => new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve()))),
  };
}

export async function getJson<T = any>(url: string): Promise<{ status: number; body: T }> {
  const response = await fetch(url);
  return { status: response.status, body: (await response.json()) as T };
}

export async function getText(url: string): Promise<{ status: number; type: string; body: string }> {
  const response = await fetch(url);
  return { status: response.status, type: response.headers.get('content-type') ?? '', body: await response.text() };
}

export async function postJson<T = any>(url: string, payload: unknown): Promise<{ status: number; body: T }> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return { status: response.status, body: (await response.json()) as T };
}

/**
 * "120.10" -> 12010. Parses the API's money strings without floating point,
 * so the tests themselves cannot be off by a penny.
 */
export function pence(amount: string): number {
  const match = /^(\d+)\.(\d{2})$/.exec(amount);
  if (!match) throw new Error(`Not a money string with two decimals: ${JSON.stringify(amount)}`);
  return Number(match[1]) * 100 + Number(match[2]);
}

export function sumPence(amounts: string[]): number {
  return amounts.reduce((total, amount) => total + pence(amount), 0);
}
