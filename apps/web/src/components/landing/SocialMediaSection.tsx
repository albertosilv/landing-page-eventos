'use client';

import { useState } from 'react';
import { ExternalLink, Instagram, Play, X, Youtube } from 'lucide-react';
import type { InstagramFeedResponse, SocialItem, YouTubeFeedResponse } from '@/lib/api';

interface SocialMediaSectionProps {
  youtube: YouTubeFeedResponse;
  instagram: InstagramFeedResponse;
}

export function SocialMediaSection({ youtube, instagram }: SocialMediaSectionProps) {
  const [activeVideo, setActiveVideo] = useState<SocialItem | null>(null);

  return (
    <section className="py-24 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* YouTube (RF30-RF35) */}
        <div id="youtube" className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-rose-600 flex items-center gap-1.5">
                <Youtube className="w-4 h-4" />
                Canal Oficial no YouTube
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Nossos Vídeos Recentes
              </h2>
            </div>

            <a
              href={youtube.channelUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600 hover:text-rose-700"
            >
              Ver canal completo
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {youtube.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
              Os vídeos do YouTube estarão disponíveis em breve.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {youtube.items.map((video) => (
                <article
                  key={video.id}
                  className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setActiveVideo(video)}
                    aria-label={`Assistir ${video.title ?? 'vídeo'}`}
                    className="relative aspect-video bg-slate-900 overflow-hidden focus:outline-none"
                  >
                    {video.thumbnailUrl && (
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title ?? 'Miniatura do vídeo'}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <div className="absolute inset-0 bg-slate-950/35 group-hover:bg-slate-950/20 transition-colors flex items-center justify-center">
                      <span className="w-14 h-14 rounded-full bg-rose-600 group-hover:scale-110 transition-transform text-white flex items-center justify-center shadow-xl">
                        <Play className="w-6 h-6 fill-current ml-0.5" />
                      </span>
                    </div>
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <p className="text-xs text-slate-400">
                        {new Date(video.publishedAt).toLocaleDateString('pt-BR')}
                      </p>
                      <h3 className="font-bold text-slate-900 text-base line-clamp-2 group-hover:text-rose-600 transition-colors">
                        {video.title ?? 'Vídeo Lumina Eventos'}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                      <button
                        type="button"
                        onClick={() => setActiveVideo(video)}
                        className="font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        Assistir aqui
                      </button>
                      <a
                        href={video.permalink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
                      >
                        YouTube
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Instagram (RF37-RF41) */}
        <div id="instagram" className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-pink-600 flex items-center gap-1.5">
                <Instagram className="w-4 h-4" />
                Perfil Oficial no Instagram
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Últimas Publicações
              </h2>
            </div>

            <a
              href={instagram.profileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-pink-600 hover:text-pink-700"
            >
              Seguir no Instagram
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {instagram.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
              As publicações do Instagram estarão disponíveis em breve.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {instagram.items.map((post) => (
                <a
                  key={post.id}
                  href={post.permalink}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col"
                >
                  <div className="relative aspect-square bg-slate-900 overflow-hidden">
                    {(post.thumbnailUrl || post.mediaUrl) && (
                      <img
                        src={post.thumbnailUrl ?? post.mediaUrl ?? ''}
                        alt={post.caption?.slice(0, 80) ?? 'Publicação Instagram'}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    {post.mediaType === 'VIDEO' && (
                      <span className="absolute top-3 right-3 rounded-full bg-slate-950/75 text-white text-[10px] font-bold uppercase px-2.5 py-1">
                        Reels
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <p className="text-xs text-slate-700 line-clamp-3 leading-relaxed">
                      {post.caption ?? 'Confira a publicação original no Instagram.'}
                    </p>
                    <p className="text-[11px] text-slate-400 pt-1">
                      {new Date(post.publishedAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal Player Oficial do YouTube (RF33) */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title ?? 'Player YouTube'}
          onClick={() => setActiveVideo(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full rounded-2xl overflow-hidden bg-slate-950 border border-white/15 shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
              <p className="font-semibold text-sm truncate pr-4">{activeVideo.title}</p>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Fechar player"
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                src={activeVideo.mediaUrl ?? `https://www.youtube-nocookie.com/embed/${activeVideo.externalId}`}
                title={activeVideo.title ?? 'YouTube video player'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
