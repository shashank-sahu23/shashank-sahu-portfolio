import type { Config } from '@netlify/functions';
import { serve } from '../../server/netlify.ts';
import { status } from '../../server/assistant.ts';

export default serve((_, deps) => status(deps));
export const config: Config = {
  path: '/api/assistant',
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
