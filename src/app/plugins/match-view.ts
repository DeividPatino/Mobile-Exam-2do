import { registerPlugin, WebPlugin } from '@capacitor/core';

type OpenChatOpts = { peerId: string; peerName?: string; peerAvatarUrl?: string };

export interface MatchViewPlugin {
  open(): Promise<void>;
  openChat(opts: OpenChatOpts): Promise<void>;
}

// Inline web fallback to avoid TS module resolution issues in some setups
class MatchViewWeb extends WebPlugin implements MatchViewPlugin {
  async open(): Promise<void> {
    console.warn('[MatchViewWeb] open(): Plugin not available on web.');
  }
  async openChat(): Promise<void> {
    console.warn('[MatchViewWeb] openChat(): Plugin not available on web.');
  }
}

export const MatchView = registerPlugin<MatchViewPlugin>('MatchView', {
  web: () => new MatchViewWeb(),
});
