import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ImageStoragePort } from '../ports/ai-providers.port';

@Injectable()
export class LocalImageStorageAdapter implements ImageStoragePort {
  private readonly uploadsRoot = path.resolve(process.cwd(), 'uploads', 'campaigns');

  async saveImage(input: {
    filename: string;
    buffer?: Buffer;
    externalUrl?: string;
    mimeType: string;
  }): Promise<string> {
    if (!input.buffer && input.externalUrl) {
      return input.externalUrl;
    }

    if (!input.buffer) {
      throw new Error('Nenhum conteúdo de imagem fornecido para armazenamento.');
    }

    await fs.mkdir(this.uploadsRoot, { recursive: true });
    const ext = input.mimeType.includes('png')
      ? 'png'
      : input.mimeType.includes('webp')
        ? 'webp'
        : 'jpg';
    const safeName = `${input.filename.replace(/[^a-zA-Z0-9-_]/g, '')}.${ext}`;
    const fullPath = path.join(this.uploadsRoot, safeName);

    await fs.writeFile(fullPath, input.buffer);

    const apiPort = process.env.API_PORT ?? '3001';
    const publicBase =
      process.env.API_PUBLIC_URL?.replace(/\/$/, '') ?? `http://localhost:${apiPort}`;

    return `${publicBase}/uploads/campaigns/${safeName}`;
  }
}
