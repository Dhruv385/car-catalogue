import { API_BASE_URL } from "@/lib/constants";
import type { Car, ProductsResponse } from "@/lib/types";
import { refreshCars } from "@/app/actions";
import FeaturedCarsScroller from "@/app/components/FeaturedCarsScroller";

async function getFeaturedCars(): Promise<Car[]> {
  const res = await fetch(
    `${API_BASE_URL}/products/category/vehicle?limit=4`,
    {
      next: { revalidate: 60 },  // cached this data every 60 seconds[ISR]
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch featured cars");
  }

  const data: ProductsResponse = await res.json();
  return data.products;
}

export default async function Home() {
  const cars = await getFeaturedCars();

  return (
    <div>
      <section className="relative left-1/2 right-1/2 -mx-[50vw] flex min-h-[calc(100svh-4rem)] w-screen items-end overflow-hidden bg-gray-900 text-white">
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={cars[0]?.thumbnail}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        >
          <source src="/car-hero.webm" type="video/webm" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />
        <div className="relative mx-auto w-full max-w-5xl px-6 pb-16 pt-24 sm:px-10 sm:pb-24">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-white/75">
            Find your next ride
          </p>
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
            Mini Car Catalogue
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/80">
            Browse a small catalogue of cars and find one that fits your style.
          </p>
          <a
            href="#featured-cars"
            className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition hover:bg-gray-200"
          >
            Explore cars <span aria-hidden="true" className="ml-2">↓</span>
          </a>
        </div>
      </section>

      <section id="featured-cars" className="scroll-mt-8 py-12 sm:py-16">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Featured Cars</h2>
            <p className="mt-1 text-gray-600 dark:text-gray-400">A few favourites from the catalogue.</p>
          </div>
          <form action={refreshCars}>
            <button
              type="submit"
              className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              Refresh cars
            </button>
          </form>
        </div>

        <div className="mt-6">
          <FeaturedCarsScroller cars={cars} />
        </div>
      </section>
    </div>
  );
}
