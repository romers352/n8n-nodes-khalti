import { describe, expect, it } from 'vitest';
import { formatInitiateResponse, getBaseUrl } from './Helpers';

describe('Khalti helpers', () => {
	it('selects fixed API hosts from the credential environment', () => {
		expect(getBaseUrl('sandbox')).toBe('https://dev.khalti.com/api');
		expect(getBaseUrl('production')).toBe('https://khalti.com/api');
	});

	it('preserves the complete initiate response', () => {
		const response = {
			pidx: 'HT6o6PEZRWFJ5ygavzHWd5',
			payment_url: 'https://test-pay.khalti.com/?pidx=HT6o6PEZRWFJ5ygavzHWd5',
			expires_at: '2026-07-04T12:00:00+05:45',
			expires_in: 1800,
		};
		expect(formatInitiateResponse(response)).toEqual({ ...response, response });
	});
});
