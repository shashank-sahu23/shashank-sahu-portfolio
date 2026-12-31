// One live voice call over WebRTC: microphone in, spoken replies out, events on a data channel.
// Nothing here runs until the visitor presses Talk. stop() releases the microphone and every connection.
export type VoiceState = 'connecting' | 'listening' | 'thinking' | 'speaking' | 'stopped' | 'error';
export interface VoiceHandlers {
  state(state: VoiceState, message?: string): void;
  userStarted(key: string): void; // Keeps the visitor’s turn in place while it is being written down.
  user(key: string, text: string): void;
  assistant(key: string, text: string, finished: boolean): void;
  action(name: string, input: unknown): Promise<string>;
  conversation(id: string): void;
  needsTap(play: () => void): void; // The browser blocked sound until the visitor presses something.
}
const idleLimit = 75_000;

const microphoneMessages: Record<string, string> = {
  NotAllowedError: 'The microphone is blocked. Allow it in your browser’s site settings and try again, or keep typing.',
  NotFoundError: 'No microphone was found. Connect one and try again, or keep typing.',
  NotReadableError: 'Another app is using the microphone. Close it and try again, or keep typing.',
};

export class VoiceCall {
  private peer?: RTCPeerConnection;
  private channel?: RTCDataChannel;
  private microphone?: MediaStream;
  private audio = new Audio();
  private timers: Record<string, number> = {};
  private call = { id: '', pass: '' };
  private ended = false;
  private speaking = false;
  private responding = false;
  private replies = new Map<string, string>();
  private on: VoiceHandlers;

  constructor(handlers: VoiceHandlers) { this.on = handlers; }

  static supported() {
    return window.isSecureContext && 'RTCPeerConnection' in window && Boolean(navigator.mediaDevices?.getUserMedia);
  }

  async start(conversation: string) {
    this.on.state('connecting', 'Asking for the microphone');
    try {
      this.microphone = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (error) {
      return this.stop('error', microphoneMessages[(error as Error).name] ?? 'The microphone could not be opened. You can keep typing.');
    }
    if (this.ended) return this.release(); // Closed while the permission question was open.
    this.on.state('connecting', 'Connecting');
    try {
      const peer = this.peer = new RTCPeerConnection();
      peer.ontrack = ({ streams, track }) => {
        this.audio.srcObject = streams[0] ?? new MediaStream([track]);
        this.audio.play().catch(() => this.on.needsTap(() => void this.audio.play()));
      };
      peer.onconnectionstatechange = () => {
        clearTimeout(this.timers.lost);
        if (peer.connectionState === 'failed') this.stop('error', 'The voice connection dropped. Your conversation is still here, so you can type or call again.');
        if (peer.connectionState === 'disconnected') this.timers.lost = window.setTimeout(() => this.stop('error', 'The voice connection dropped. Your conversation is still here, so you can type or call again.'), 6000);
      };
      for (const track of this.microphone.getTracks()) {
        peer.addTrack(track, this.microphone);
        track.addEventListener('ended', () => this.stop('error', 'The microphone was disconnected. You can keep typing.'));
      }
      const channel = this.channel = peer.createDataChannel('oai-events');
      channel.addEventListener('open', () => {
        this.on.state('listening');
        this.touch();
        this.send({ type: 'response.create', response: { instructions: 'Greet the visitor in one short sentence as Shashank’s AI assistant and ask how you can help. If the conversation already started, continue it instead.' } });
      });
      channel.addEventListener('message', event => { try { void this.receive(JSON.parse(event.data)); } catch { /* Not an event we use. */ } });
      channel.addEventListener('close', () => this.stop('stopped', 'The call has ended.'));
      await peer.setLocalDescription(await peer.createOffer());
      const response = await fetch('/api/voice/start' + (conversation ? '?conversation=' + conversation : ''), {
        method: 'POST', body: peer.localDescription!.sdp, headers: { 'content-type': 'application/sdp' }, signal: AbortSignal.timeout(20_000),
      });
      const body = await response.json().catch(() => null);
      if (body?.call) this.call = { id: body.call, pass: body.pass };
      if (this.ended) { this.hangUp(); return; }
      if (!response.ok || !body?.sdp) return this.stop('error', body?.error ?? 'The voice service could not start. You can keep typing.');
      this.on.conversation(body.conversation);
      await peer.setRemoteDescription({ type: 'answer', sdp: body.sdp });
      this.timers.opening = window.setTimeout(() => { if (channel.readyState !== 'open') this.stop('error', 'The voice connection could not be made on this network. You can keep typing.'); }, 15_000);
      this.timers.limit = window.setTimeout(() => this.stop('stopped', 'The call reached its time limit. You can type, or start a new call.'), body.seconds * 1000);
    } catch {
      this.stop('error', 'The voice service could not start. You can keep typing.');
    }
  }

  private send(event: object) { if (this.channel?.readyState === 'open') this.channel.send(JSON.stringify(event)); }
  private touch() {
    clearTimeout(this.timers.idle);
    this.timers.idle = window.setTimeout(() => this.stop('stopped', 'The call ended because it went quiet. You can type, or start a new call.'), idleLimit);
  }

  private async receive(event: any) {
    switch (event.type) {
      case 'input_audio_buffer.speech_started': // The provider cuts its own reply short when the visitor speaks.
        this.touch();
        this.speaking = false;
        this.on.state('listening');
        break;
      case 'input_audio_buffer.speech_stopped': this.on.state('thinking'); break;
      case 'input_audio_buffer.committed': this.on.userStarted(event.item_id); break;
      case 'conversation.item.input_audio_transcription.completed': this.touch(); this.on.user(event.item_id, String(event.transcript ?? '').trim()); break;
      case 'conversation.item.input_audio_transcription.failed': this.on.user(event.item_id, ''); break;
      case 'response.created': this.responding = true; if (!this.speaking) this.on.state('thinking'); break;
      case 'output_audio_buffer.started': this.speaking = true; this.on.state('speaking'); break;
      case 'output_audio_buffer.stopped':
      case 'output_audio_buffer.cleared': this.speaking = false; this.touch(); this.on.state(this.responding ? 'thinking' : 'listening'); break;
      case 'response.output_audio_transcript.delta':
      case 'response.output_text.delta': {
        const text = (this.replies.get(event.item_id) ?? '') + event.delta;
        this.replies.set(event.item_id, text);
        this.touch();
        this.on.assistant(event.item_id, text, false);
        break;
      }
      case 'response.done': {
        this.responding = false;
        for (const [key, text] of this.replies) this.on.assistant(key, text, true);
        this.replies.clear();
        const calls = (event.response?.output ?? []).filter((item: any) => item.type === 'function_call');
        for (const call of calls) {
          let input: unknown = null;
          try { input = JSON.parse(call.arguments); } catch { /* The server turns this away. */ }
          this.send({ type: 'conversation.item.create', item: { type: 'function_call_output', call_id: call.call_id, output: await this.on.action(call.name, input) } });
        }
        if (calls.length) this.send({ type: 'response.create' });
        else if (event.response?.status === 'failed') this.on.state('listening', 'That reply didn’t come through. Please say it again.');
        else if (!this.speaking) this.on.state('listening');
        break;
      }
      case 'error': console.warn('voice', event.error?.code); break;
    }
  }

  // Typed messages join the same call and are answered aloud.
  type(text: string) {
    this.touch();
    if (this.speaking || this.responding) this.stopSpeaking();
    this.send({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [{ type: 'input_text', text }] } });
    this.send({ type: 'response.create' });
  }
  stopSpeaking() {
    if (this.responding) this.send({ type: 'response.cancel' });
    this.send({ type: 'output_audio_buffer.clear' });
  }
  mute(muted: boolean) { this.microphone?.getAudioTracks().forEach(track => { track.enabled = !muted; }); }

  stop(state: 'stopped' | 'error' = 'stopped', message = 'The call has ended.') {
    if (this.ended) return;
    this.ended = true;
    for (const [key, text] of this.replies) this.on.assistant(key, text, true);
    this.release();
    this.hangUp();
    this.on.state(state, message);
  }
  private release() {
    Object.values(this.timers).forEach(clearTimeout);
    this.microphone?.getTracks().forEach(track => track.stop());
    if (this.peer) this.peer.onconnectionstatechange = this.peer.ontrack = null;
    this.channel?.close();
    this.peer?.close();
    this.audio.pause();
    this.audio.srcObject = null;
  }
  private hangUp() {
    if (!this.call.id) return;
    void fetch('/api/voice/end', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: this.call.id, pass: this.call.pass }) }).catch(() => {});
    this.call.id = '';
  }
}
