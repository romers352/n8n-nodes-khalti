import type { IDataObject, IExecuteFunctions } from 'n8n-workflow';
import {
	assertAmount,
	assertEmail,
	assertInitiateAmount,
	assertMetadataKey,
	assertPhone,
	assertPidx,
	assertPurchaseOrderId,
	assertRequired,
	assertUrl,
} from './Validators';

export type KhaltiEnvironment = 'sandbox' | 'production';
export type RefundType = 'full' | 'partial';
export type PaymentSource = 'wallet' | 'bank';

export interface KhaltiCredentials {
	environment: KhaltiEnvironment;
	secretKey: string;
}

export interface InitiatePaymentResponse extends IDataObject {
	pidx: string;
	payment_url: string;
	expires_at: string;
	expires_in: number;
}

export interface LookupPaymentResponse extends IDataObject {
	pidx: string;
	total_amount: number;
	status: string;
	transaction_id: string | null;
	fee: number;
	refunded: boolean;
}

interface MetadataEntry {
	key?: string;
	value?: string;
}

interface MetadataCollection {
	values?: MetadataEntry[];
}

export function getBaseUrl(environment: KhaltiEnvironment): string {
	return environment === 'production' ? 'https://khalti.com/api' : 'https://dev.khalti.com/api';
}

export function buildInitiateBody(context: IExecuteFunctions, itemIndex: number): IDataObject {
	const amount = context.getNodeParameter('amount', itemIndex) as number;
	const purchaseOrderId = context.getNodeParameter('purchaseOrderId', itemIndex) as string;
	const purchaseOrderName = context.getNodeParameter('purchaseOrderName', itemIndex) as string;
	const customerName = context.getNodeParameter('customerName', itemIndex) as string;
	const customerEmail = context.getNodeParameter('customerEmail', itemIndex) as string;
	const customerPhone = context.getNodeParameter('customerPhone', itemIndex) as string;
	const returnUrl = context.getNodeParameter('returnUrl', itemIndex) as string;
	const websiteUrl = context.getNodeParameter('websiteUrl', itemIndex) as string;

	assertInitiateAmount(context, amount, itemIndex);
	assertPurchaseOrderId(context, purchaseOrderId, itemIndex);
	assertRequired(context, purchaseOrderName, 'Purchase Order Name', itemIndex);
	assertRequired(context, customerName, 'Customer Name', itemIndex);
	assertEmail(context, customerEmail, itemIndex);
	assertPhone(context, customerPhone, itemIndex);
	assertUrl(context, returnUrl, 'Return URL', itemIndex);
	assertUrl(context, websiteUrl, 'Website URL', itemIndex);

	const body: IDataObject = {
		amount,
		purchase_order_id: purchaseOrderId.trim(),
		purchase_order_name: purchaseOrderName.trim(),
		return_url: returnUrl,
		website_url: websiteUrl,
		customer_info: {
			name: customerName.trim(),
			email: customerEmail.trim(),
			phone: customerPhone.trim(),
		},
	};

	const metadata = context.getNodeParameter('customMetadata', itemIndex, {}) as MetadataCollection;
	for (const entry of metadata.values ?? []) {
		const key = (entry.key ?? '').trim();
		const value = (entry.value ?? '').trim();
		assertMetadataKey(context, key, itemIndex);
		assertRequired(context, value, `Metadata value for “${key}”`, itemIndex);
		body[`merchant_${key}`] = value;
	}

	return body;
}

export function getValidatedPidx(context: IExecuteFunctions, itemIndex: number): string {
	const pidx = (context.getNodeParameter('pidx', itemIndex) as string).trim();
	assertPidx(context, pidx, itemIndex);
	return pidx;
}

export function buildRefundBody(context: IExecuteFunctions, itemIndex: number): IDataObject {
	const refundType = context.getNodeParameter('refundType', itemIndex) as RefundType;
	const paymentSource = context.getNodeParameter('paymentSource', itemIndex) as PaymentSource;
	const body: IDataObject = {};

	if (refundType === 'partial') {
		const amount = context.getNodeParameter('refundAmount', itemIndex) as number;
		assertAmount(context, amount, itemIndex, 'Refund Amount');
		body.amount = amount;
	}
	if (paymentSource === 'bank') {
		const mobile = context.getNodeParameter('refundMobile', itemIndex) as string;
		assertPhone(context, mobile, itemIndex, 'Refund Mobile');
		body.mobile = mobile.trim();
	}

	return body;
}

export function formatInitiateResponse(response: InitiatePaymentResponse): IDataObject {
	return {
		payment_url: response.payment_url,
		pidx: response.pidx,
		expires_at: response.expires_at,
		expires_in: response.expires_in,
		response,
	};
}
