import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class KhaltiApi implements ICredentialType {
	name = 'khaltiApi';

	displayName = 'Khalti API';

	documentationUrl = 'https://docs.khalti.com/khalti-epayment/';

	properties: INodeProperties[] = [
		{
			displayName: 'Environment',
			name: 'environment',
			type: 'options',
			options: [
				{ name: 'Sandbox', value: 'sandbox' },
				{ name: 'Production', value: 'production' },
			],
			default: 'sandbox',
			description: 'The Khalti environment. API URLs are selected automatically.',
		},
		{
			displayName: 'Secret Key',
			name: 'secretKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			placeholder: 'live_secret_key_••••••••••••••••',
			description: 'The live secret key from the selected Khalti merchant dashboard',
		},
	];
}
