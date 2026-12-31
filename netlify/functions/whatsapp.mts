import type { Config } from '@netlify/functions';
import { serve } from '../../server/netlify.ts';
import { whatsappWebhook } from '../../server/whatsapp.ts';

export default serve(whatsappWebhook);
export const config: Config = { path: '/api/whatsapp' };
