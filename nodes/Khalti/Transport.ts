import {
	NodeApiError,
	type IDataObject,
	type IExecuteFunctions,
	type IHttpRequestMethods,
	type IHttpRequestOptions,
	type JsonObject,
} from 'n8n-workflow';
import { getBaseUrl, type KhaltiCredentials } from './Helpers';
import { assertSecretKey } from './Validators';

export async function khaltiApiRequest<T extends IDataObject>(
	context: IExecuteFunctions,
	itemIndex: number,
	method: IHttpRequestMethods,
	path: string,
	body: IDataObject = {},
): Promise<T> {
	const credentials = (await context.getCredentials('khaltiApi', itemIndex)) as unknown as KhaltiCredentials;
	assertSecretKey(context, credentials.secretKey, itemIndex);

	const options: IHttpRequestOptions = {
		method,
		url: `${getBaseUrl(credentials.environment)}${path}`,
		headers: {
			Authorization: `Key ${credentials.secretKey.trim()}`,
			Accept: 'application/json',
			'Content-Type': 'application/json',
		},
		body,
		json: true,
	};

	try {
		return (await context.helpers.httpRequest(options)) as T;
	} catch (error) {
		throw new NodeApiError(context.getNode(), error as JsonObject, {
			message: 'Khalti rejected the request',
			description: getKhaltiErrorDescription(error),
		});
	}
}

function getKhaltiErrorDescription(error: unknown): string {
	if (typeof error !== 'object' || error === null) return 'An unexpected error occurred while contacting Khalti.';
	const candidate = error as { message?: unknown; response?: { body?: unknown }; error?: unknown };
	const body = candidate.response?.body ?? candidate.error;
	if (typeof body === 'string' && body.trim()) return body;
	if (typeof body === 'object' && body !== null) {
		const payload = body as Record<string, unknown>;
		if (typeof payload.detail === 'string') return payload.detail;
		const messages = Object.entries(payload)
			.filter(([key]) => key !== 'error_key' && key !== 'status_code')
			.flatMap(([key, value]) => Array.isArray(value) ? value.map((entry) => `${key}: ${String(entry)}`) : []);
		if (messages.length) return messages.join('; ');
	}
	return typeof candidate.message === 'string' ? candidate.message : 'An unexpected error occurred while contacting Khalti.';
}
