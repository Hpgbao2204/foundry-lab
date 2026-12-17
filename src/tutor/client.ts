import type Anthropic from '@anthropic-ai/sdk';
import { db } from '../db/db';
import { SYSTEM } from './prompt';

/** Setting rows that must never leave this browser; backups skip them. */
export const KEY_ROW = 'secret:tutorKey';

export const getKey = async () => (await db.settings.get(KEY_ROW))?.value as string | undefined;
export const saveKey = (key: string) => db.settings.put({ key: KEY_ROW, value: key.trim() });
export const removeKey = () => db.settings.delete(KEY_ROW);

type Turn = Anthropic.Beta.BetaMessageParam;

/** Send one turn and stream the visible text. Returns the new history; the input history is not changed. */
export async function askTutor(history: Turn[], text: string, onText: (full: string) => void, signal: AbortSignal): Promise<Turn[]> {
  const apiKey = await getKey();
  if (!apiKey) throw new Error('Add an API key in Settings first.');
  const { default: Anthropic } = await import('@anthropic-ai/sdk'); // loaded only when the tutor is used
  // The key belongs to the person using this browser and goes only to api.anthropic.com.
  const client = new Anthropic({ apiKey, baseURL: 'https://api.anthropic.com', dangerouslyAllowBrowser: true });
  const messages: Turn[] = [...history, { role: 'user', content: text }];
  try {
    const stream = client.beta.messages.stream(
      {
        model: 'claude-opus-5-5',
        max_tokens: 16000,
        output_config: { effort: 'medium' },
        cache_control: { type: 'ephemeral' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: SYSTEM,
        messages,
      },
      { signal },
    );
    let full = '';
    stream.on('text', (delta) => onText((full += delta)));
    const message = await stream.finalMessage();
    if (message.stop_reason === 'refusal') throw new Error('The model declined this request. Try asking in another way.');
    if (message.stop_reason === 'max_tokens') onText(`${full}\n\n(The answer was cut off.)`);
    return [...messages, { role: 'assistant', content: message.content }];
  } catch (e) {
    if (e instanceof Anthropic.APIUserAbortError) throw e;
    if (e instanceof Anthropic.AuthenticationError) throw new Error('The API key was not accepted. Check it in Settings.');
    if (e instanceof Anthropic.RateLimitError) throw new Error('Too many requests. Wait a moment and try again.');
    if (e instanceof Anthropic.APIConnectionError) throw new Error('Could not reach the API. Check your connection.');
    if (e instanceof Anthropic.APIError) throw new Error(`The API returned an error (${e.status ?? 'unknown'}): ${e.message}`);
    throw e;
  }
}
