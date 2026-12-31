import type { Config } from '@netlify/functions';
import { serve } from '../../server/netlify.ts';
import { endVoice } from '../../server/voice.ts';

export default serve(endVoice);
export const config: Config = {
  path: '/api/voice/end',
  rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
