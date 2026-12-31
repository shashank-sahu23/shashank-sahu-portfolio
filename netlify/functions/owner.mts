import type { Config } from '@netlify/functions';
import { serve } from '../../server/netlify.ts';
import { owner } from '../../server/owner.ts';

export default serve(owner);
export const config: Config = {
  path: '/owner',
  rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
