import { NodeOperationError, type IDataObject, type IExecuteFunctions } from 'n8n-workflow';
import {
	buildInitiateBody,
	buildRefundBody,
	formatInitiateResponse,
	getValidatedPidx,
	type InitiatePaymentResponse,
	type LookupPaymentResponse,
	type RefundType,
} from './Helpers';
import { khaltiApiRequest } from './Transport';

export async function executePaymentOperation(
	context: IExecuteFunctions,
	operation: string,
	itemIndex: number,
): Promise<IDataObject> {
	switch (operation) {
		case 'initiate': {
			const response = await khaltiApiRequest<InitiatePaymentResponse>(
				context,
				itemIndex,
				'POST',
				'/v2/epayment/initiate/',
				buildInitiateBody(context, itemIndex),
			);
			return formatInitiateResponse(response);
		}
		case 'lookup': {
			const pidx = getValidatedPidx(context, itemIndex);
			return await lookupPayment(context, itemIndex, pidx);
		}
		case 'refund':
			return await refundPayment(context, itemIndex);
		default:
			throw new NodeOperationError(context.getNode(), `Unsupported Khalti operation: ${operation}`, { itemIndex });
	}
}

async function lookupPayment(
	context: IExecuteFunctions,
	itemIndex: number,
	pidx: string,
): Promise<LookupPaymentResponse> {
	return await khaltiApiRequest<LookupPaymentResponse>(context, itemIndex, 'POST', '/v2/epayment/lookup/', { pidx });
}

async function refundPayment(context: IExecuteFunctions, itemIndex: number): Promise<IDataObject> {
	const pidx = getValidatedPidx(context, itemIndex);
	const refundType = context.getNodeParameter('refundType', itemIndex) as RefundType;
	const beforeRefund = await lookupPayment(context, itemIndex, pidx);

	if (!beforeRefund.transaction_id) {
		throw new NodeOperationError(
			context.getNode(),
			`Payment ${pidx} has no transaction ID and cannot be refunded while its status is “${beforeRefund.status}”.`,
			{ itemIndex },
		);
	}
	if (!['Completed', 'Partially Refunded', 'Partially refunded'].includes(beforeRefund.status)) {
		throw new NodeOperationError(
			context.getNode(),
			`Only completed or partially refunded payments can be refunded. Current status: “${beforeRefund.status}”.`,
			{ itemIndex },
		);
	}

	const refundResponse = await khaltiApiRequest<IDataObject>(
		context,
		itemIndex,
		'POST',
		`/merchant-transaction/${encodeURIComponent(beforeRefund.transaction_id)}/refund/`,
		buildRefundBody(context, itemIndex),
	);
	return {
		status: refundType === 'full' ? 'Refunded' : 'Partially Refunded',
		refund_type: refundType,
		pidx,
		transaction_id: beforeRefund.transaction_id,
		total_amount: beforeRefund.total_amount,
		refund_response: refundResponse,
		payment_before_refund: beforeRefund,
	};
}
