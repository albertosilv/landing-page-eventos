export interface TextGenerationRequest {
  systemPrompt: string;
  userPrompt: string;
  provider?: 'mock' | 'gemini' | 'groq' | 'ollama';
  jsonMode?: boolean;
}

export interface TextGenerationResult {
  content: string;
  provider: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
}

export interface ImageGenerationRequest {
  prompt: string;
  aspectRatio?: '16:9' | '4:5';
  provider?: 'mock' | 'pollinations' | 'huggingface';
}

export interface ImageGenerationResult {
  imageBuffer?: Buffer;
  externalUrl?: string;
  mimeType: string;
  provider: string;
  estimatedCostUsd: number;
}

export const TEXT_AI_PORT = Symbol('TEXT_AI_PORT');
export const IMAGE_AI_PORT = Symbol('IMAGE_AI_PORT');
export const IMAGE_STORAGE_PORT = Symbol('IMAGE_STORAGE_PORT');

export interface TextGenerationPort {
  generate(request: TextGenerationRequest): Promise<TextGenerationResult>;
}

export interface ImageGenerationPort {
  generate(request: ImageGenerationRequest): Promise<ImageGenerationResult>;
}

export interface ImageStoragePort {
  saveImage(input: {
    filename: string;
    buffer?: Buffer;
    externalUrl?: string;
    mimeType: string;
  }): Promise<string>;
}
