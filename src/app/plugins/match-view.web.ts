import { WebPlugin } from '@capacitor/core';
import type { MatchViewPlugin } from './match-view';

export class MatchViewWeb extends WebPlugin implements MatchViewPlugin {
  async open(): Promise<void> {
    console.warn('[MatchViewWeb] open(): Plugin not available on web.');
  }
  async openChat(): Promise<void> {
    console.warn('[MatchViewWeb] openChat(): Plugin not available on web.');
  }
}
