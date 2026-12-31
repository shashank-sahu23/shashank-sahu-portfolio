import type { Config } from '@netlify/functions';
import { serve } from '../../server/netlify.ts';
import { chat } from '../../server/assistant.ts';

export default serve(chat);
export const config: Config = {
  path: '/api/chat',
  rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
