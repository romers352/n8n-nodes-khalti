import {
	NodeConnectionTypes,
	type IExecuteFunctions,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
} from 'n8n-workflow';
import { khaltiProperties } from './Description';
import { executePaymentOperation } from './GenericFunctions';

export class Khalti implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Khalti',
		name: 'khalti',
		icon: 'file:icon.png',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Accept, verify, and refund Khalti ePayment (KPG-2) transactions',
		defaults: { name: 'Khalti' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'khaltiApi', required: true }],
		properties: khaltiProperties,
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const output: INodeExecutionData[] = [];

		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			try {
				const operation = this.getNodeParameter('operation', itemIndex) as string;
				const json = await executePaymentOperation(this, operation, itemIndex);
				output.push({ json, pairedItem: { item: itemIndex } });
			} catch (error) {
				if (!this.continueOnFail()) throw error;
				output.push({
					json: { error: error instanceof Error ? error.message : 'An unknown Khalti error occurred.' },
					pairedItem: { item: itemIndex },
				});
			}
		}

		return [output];
	}
}
