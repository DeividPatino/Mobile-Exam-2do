import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private client: SupabaseClient;
  private readonly bucket = 'profiles';

  constructor() {
    const url = (environment as any)?.supabase?.url;
    const anonKey = (environment as any)?.supabase?.anonKey;
    if (!url || !anonKey) {
      throw new Error('Supabase config missing in environment');
    }
    // Reusar una sola instancia a través de HMR/recargas para evitar contención del LockManager
    const g = globalThis as any;
    if (g.__supabaseClient) {
      this.client = g.__supabaseClient as SupabaseClient;
    } else {
      this.client = createClient(url, anonKey, {
        auth: {
          // No necesitamos sesión de Supabase para Storage público
          persistSession: false,
          autoRefreshToken: false,
        },
      });
      g.__supabaseClient = this.client;
    }
  }

  // Upload a single file to profiles bucket at path `${uid}/<filename>` and return public URL
  async uploadProfileImage(uid: string, file: File): Promise<string> {
    const path = `${uid}/${Date.now()}-${file.name}`;
    const { error } = await this.client.storage.from(this.bucket).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });
    if (error) throw error;
    return this.getPublicUrl(path);
  }

  // Upload multiple files and return their public URLs
  async uploadProfileImages(uid: string, files: File[]): Promise<string[]> {
    const urls: string[] = [];
    for (const f of files) {
      const url = await this.uploadProfileImage(uid, f);
      urls.push(url);
    }
    return urls;
  }

  // Get public URL for a given path in profiles bucket
  getPublicUrl(path: string): string {
    const { data } = this.client.storage.from(this.bucket).getPublicUrl(path);
    return data.publicUrl;
  }
}
