'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import type { GalleryData } from '@/lib/api';

interface GallerySectionProps {
  items: GalleryData[];
}

export function GallerySection({ items }: GallerySectionProps) {
  const [selected, setSelected] = useState<GalleryData | null>(null);

  return (
    <section id="galeria" className="py-20 bg-slate-50 border-t border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-2 mb-12">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">Galeria</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Momentos de eventos já realizados
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-left aspect-[4/3] focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent flex flex-col justify-end p-4">
                <p className="text-sm font-semibold text-white">{item.title}</p>
                {item.caption && (
                  <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">{item.caption}</p>
                )}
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
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl"
          >
            <div className="relative">
              <img
                src={selected.imageUrl}
                alt={selected.title}
                className="w-full max-h-[70vh] object-cover"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Fechar visualização"
                className="absolute top-3 right-3 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white p-2"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 text-white">
              <h3 className="text-lg font-bold">{selected.title}</h3>
              {selected.caption && <p className="text-sm text-slate-300 mt-1">{selected.caption}</p>}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
