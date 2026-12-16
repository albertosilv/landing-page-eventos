'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { GalleryData } from '@/lib/api';

interface GallerySectionProps {
  items: GalleryData[];
}

export function GallerySection({ items }: GallerySectionProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selected = selectedIndex !== null ? items[selectedIndex] : null;

  function showPrev() {
    if (selectedIndex === null) return;
    setSelectedIndex((selectedIndex - 1 + items.length) % items.length);
  }

  function showNext() {
    if (selectedIndex === null) return;
    setSelectedIndex((selectedIndex + 1) % items.length);
  }

  return (
    <section id="galeria" className="py-24 bg-slate-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              Portfólio
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Momentos que iluminaram nossos palcos
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-md">
            Clique em qualquer registro para ampliar e navegar pela galeria completa.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900 text-left focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
                idx === 0 ? 'sm:col-span-2 sm:row-span-2 aspect-[4/3] sm:aspect-auto sm:min-h-[380px]' : 'aspect-[4/3]'
              }`}
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent flex flex-col justify-between p-5">
                <div className="flex justify-end">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity rounded-full bg-white/15 backdrop-blur-md p-2 text-white">
                    <Expand className="w-4 h-4" />
                  </span>
                </div>
                <div>
                  <p className="text-base font-bold text-white">{item.title}</p>
                  {item.caption && (
                    <p className="text-xs text-slate-300 line-clamp-2 mt-1">{item.caption}</p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-slate-900 rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
          >
            <div className="relative bg-black">
              <img
                src={selected.imageUrl}
                alt={selected.title}
                className="w-full max-h-[72vh] object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Fechar visualização"
                className="absolute top-3 right-3 rounded-full bg-slate-950/75 hover:bg-slate-950 text-white p-2.5"
              >
                <X className="w-5 h-5" />
              </button>
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Foto anterior"
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/75 hover:bg-slate-950 text-white p-2.5"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Próxima foto"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/75 hover:bg-slate-950 text-white p-2.5"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">{selected.title}</h3>
                {selected.caption && (
                  <p className="text-sm text-slate-300 mt-0.5">{selected.caption}</p>
                )}
              </div>
              <span className="text-xs text-slate-400 shrink-0">
                {(selectedIndex ?? 0) + 1} / {items.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
