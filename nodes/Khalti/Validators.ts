import { NodeOperationError, type IExecuteFunctions } from 'n8n-workflow';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^(?:\+?977[- ]?)?9[678]\d{8}$/;
const PIDX_PATTERN = /^[A-Za-z0-9_-]{8,128}$/;
const ORDER_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;
// Khalti documentation shows both dashboard-prefixed and bare hexadecimal keys.
const SECRET_KEY_PATTERN = /^(?:live_secret_key_)?[A-Za-z0-9_-]{20,}$/i;
const METADATA_KEY_PATTERN = /^[A-Za-z][A-Za-z0-9_]{0,39}$/;

export function assertAmount(context: IExecuteFunctions, amount: number, itemIndex: number, label = 'Amount'): void {
	if (!Number.isSafeInteger(amount)) {
		throw new NodeOperationError(context.getNode(), `${label} must be a whole number in paisa.`, { itemIndex });
	}
	if (amount < 1) {
		throw new NodeOperationError(context.getNode(), `${label} must be greater than zero paisa.`, { itemIndex });
	}
}

export function assertInitiateAmount(context: IExecuteFunctions, amount: number, itemIndex: number): void {
	assertAmount(context, amount, itemIndex);
	if (amount < 1000) {
		throw new NodeOperationError(context.getNode(), 'Amount must be at least 1,000 paisa (NPR 10), as required by Khalti.', { itemIndex });
	}
}

export function assertPidx(context: IExecuteFunctions, pidx: string, itemIndex: number): void {
	if (!PIDX_PATTERN.test(pidx.trim())) {
		throw new NodeOperationError(context.getNode(), 'PIDX must be a valid Khalti payment identifier (8–128 letters, numbers, hyphens, or underscores).', { itemIndex });
	}
}

export function assertPurchaseOrderId(context: IExecuteFunctions, value: string, itemIndex: number): void {
	if (!ORDER_ID_PATTERN.test(value.trim())) {
		throw new NodeOperationError(context.getNode(), 'Purchase Order ID must be 1–100 characters and contain only letters, numbers, dots, underscores, or hyphens.', { itemIndex });
	}
}

export function assertRequired(context: IExecuteFunctions, value: string, label: string, itemIndex: number): void {
	if (value.trim().length === 0) {
		throw new NodeOperationError(context.getNode(), `${label} is required and cannot be blank.`, { itemIndex });
	}
}

export function assertEmail(context: IExecuteFunctions, value: string, itemIndex: number): void {
	if (!EMAIL_PATTERN.test(value.trim())) {
		throw new NodeOperationError(context.getNode(), 'Customer Email must be a valid email address, for example ram@example.com.', { itemIndex });
	}
}

export function assertPhone(context: IExecuteFunctions, value: string, itemIndex: number, label = 'Customer Phone'): void {
	if (!PHONE_PATTERN.test(value.trim())) {
		throw new NodeOperationError(context.getNode(), `${label} must be a valid Nepali mobile number, for example 9800000000.`, { itemIndex });
	}
}

export function assertUrl(context: IExecuteFunctions, value: string, label: string, itemIndex: number): void {
	try {
		const url = new URL(value);
		if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Unsupported protocol');
	} catch {
		throw new NodeOperationError(context.getNode(), `${label} must be a valid HTTP or HTTPS URL.`, { itemIndex });
	}
}

export function assertSecretKey(context: IExecuteFunctions, value: string, itemIndex: number): void {
	if (!SECRET_KEY_PATTERN.test(value.trim())) {
		throw new NodeOperationError(context.getNode(), 'The Khalti Secret Key is missing or malformed. Copy the complete secret key from the selected merchant dashboard.', { itemIndex });
	}
}

export function assertMetadataKey(context: IExecuteFunctions, value: string, itemIndex: number): void {
	if (!METADATA_KEY_PATTERN.test(value)) {
		throw new NodeOperationError(context.getNode(), 'Metadata keys must start with a letter and use at most 40 letters, numbers, or underscores.', { itemIndex });
	}
}
