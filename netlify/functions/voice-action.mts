import type { Config } from '@netlify/functions';
import { serve } from '../../server/netlify.ts';
import { voiceAction } from '../../server/voice.ts';

export default serve(voiceAction);
export const config: Config = {
  path: '/api/voice/action',
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
