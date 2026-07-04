import { describe, expect, it, vi } from 'vitest';
import type { IExecuteFunctions } from 'n8n-workflow';
import { assertEmail, assertPidx, assertSecretKey, assertUrl } from './Validators';

const context = { getNode: vi.fn(() => ({ name: 'Khalti', type: 'khalti', typeVersion: 1, position: [0, 0], parameters: {} })) } as unknown as IExecuteFunctions;

describe('Khalti validators', () => {
	it('accepts valid Khalti identifiers and customer data', () => {
		expect(() => assertPidx(context, 'HT6o6PEZRWFJ5ygavzHWd5', 0)).not.toThrow();
		expect(() => assertEmail(context, 'ram@example.com', 0)).not.toThrow();
		expect(() => assertUrl(context, 'https://example.com/return', 'Return URL', 0)).not.toThrow();
		expect(() => assertSecretKey(context, 'live_secret_key_68791341fdd94846a146f0457ff7b455', 0)).not.toThrow();
		expect(() => assertSecretKey(context, '05bf95cc57244045b8df5fad06748dab', 0)).not.toThrow();
	});

	it('rejects malformed values with friendly errors', () => {
		expect(() => assertPidx(context, 'bad!', 0)).toThrow(/PIDX must be/);
		expect(() => assertEmail(context, 'not-an-email', 0)).toThrow(/valid email/);
		expect(() => assertUrl(context, 'javascript:alert(1)', 'Return URL', 0)).toThrow(/HTTP or HTTPS/);
		expect(() => assertSecretKey(context, 'short', 0)).toThrow(/missing or malformed/);
	});
});
