import type { Config } from '@netlify/functions';
import { serve } from '../../server/netlify.ts';
import { startVoice } from '../../server/voice.ts';

export default serve(startVoice);
export const config: Config = {
  path: '/api/voice/start',
  rateLimit: { windowLimit: 6, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
