import { Module } from '@nestjs/common';
import { InstagramAdapter } from './adapters/instagram.adapter';
import { YouTubeAdapter } from './adapters/youtube.adapter';
import { INSTAGRAM_PROVIDER_PORT, YOUTUBE_PROVIDER_PORT } from './ports/social-provider.port';
import { SocialController } from './social.controller';
import { SocialRepository } from './social.repository';
import { SocialService } from './social.service';

@Module({
  controllers: [SocialController],
  providers: [
    SocialRepository,
    SocialService,
    { provide: YOUTUBE_PROVIDER_PORT, useClass: YouTubeAdapter },
    { provide: INSTAGRAM_PROVIDER_PORT, useClass: InstagramAdapter },
  ],
  exports: [SocialService],
})
export class SocialModule {}
