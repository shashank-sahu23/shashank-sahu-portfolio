import type { Config } from '@netlify/functions';
import { serve } from '../../server/netlify.ts';
import { conversationEndpoint } from '../../server/conversations.ts';

export default serve(conversationEndpoint);
export const config: Config = {
  path: '/api/conversation',
  rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
