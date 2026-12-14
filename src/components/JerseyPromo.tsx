import { ArrowRight } from 'lucide-react';
import { products, productPath } from '@/data/content';

/** Small, non-sticky promotion using the same product data as the shop. */
export default function JerseyPromo({ collectionPage = false }: { collectionPage?: boolean }) {
  const fromPrice = Math.min(...products.map(product => product.price));
  return (
    <aside
      aria-label="I Ride Mallorca cycling jersey collection"
      data-jersey-promo
      className="my-7 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900 text-white shadow-sm sm:my-8"
    >
      <div className="h-1 bg-gradient-to-r from-red-500 via-orange-400 to-yellow-300" aria-hidden="true" />
      <div className="grid items-center gap-4 px-4 py-4 sm:grid-cols-[1fr_auto] sm:gap-6 sm:px-6 lg:grid-cols-[1fr_auto_auto]">
        <div className="min-w-0">
          <h2 className="text-lg font-bold leading-tight sm:text-xl">Ride the island. Wear the memory.</h2>
          <p className="mt-1 text-sm leading-relaxed text-neutral-300">Take a piece of Mallorca home with the I Ride Mallorca jersey collection.</p>
          <p className="mt-2 text-sm font-semibold text-yellow-300">From €{fromPrice.toFixed(2)}</p>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:w-[240px] sm:gap-2.5">
          {products.map(product => (
            <a key={product.slug} href={productPath(product.slug)}
              aria-label={`View ${product.name}`}
              className="group min-w-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow-300">
              <div className="overflow-hidden rounded-lg bg-white ring-1 ring-white/15 transition-colors group-hover:ring-2 group-hover:ring-yellow-300">
                <img src={product.images[0]} alt={product.name} width="1120" height="1400"
                  loading="lazy" decoding="async"
                  className="mx-auto h-[76px] w-full object-contain sm:h-[86px] motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-105" />
              </div>
              <span className="mt-1 block text-center text-xs font-medium capitalize text-neutral-200 group-hover:text-yellow-300">{product.slug}</span>
            </a>
          ))}
        </div>
        <a href={collectionPage ? productPath('sunset') : '/jerseys/'}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-yellow-400 px-4 py-2.5 text-sm font-bold text-neutral-950 transition-colors hover:bg-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow-300 sm:justify-self-start lg:justify-self-end">
          {collectionPage ? 'Discover Sunset' : 'Find your jersey'} <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </aside>
  );
}
