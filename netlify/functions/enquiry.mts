import type { Config } from '@netlify/functions';
import { serve } from '../../server/netlify.ts';
import { enquiry } from '../../server/enquiries.ts';

export default serve(enquiry);
export const config: Config = {
  path: '/api/enquiry',
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
