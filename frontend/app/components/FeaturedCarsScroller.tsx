"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Car } from "@/lib/types";

export default function FeaturedCarsScroller({ cars }: { cars: Car[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateScrollState = () => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 0);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  };

  useEffect(() => {
    updateScrollState();
  }, [cars]);

  const scrollByPage = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {cars.map((car) => (
          <Link
            key={car.id}
            href={`/cars/${car.id}`}
            className="w-[calc((100%-1.5rem)/2)] shrink-0 snap-start rounded-xl border border-gray-200 p-3 transition hover:-translate-y-1 hover:border-gray-400 hover:shadow-lg dark:border-gray-800 dark:hover:border-gray-600 sm:w-[calc((100%-3rem)/3)]"
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-50 dark:bg-gray-800">
              <Image
                src={car.thumbnail}
                alt={car.title}
                fill
                className="object-contain"
              />
            </div>
            <p className="mt-3 font-medium">{car.title}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              ${car.price.toLocaleString()}
            </p>
          </Link>
        ))}
      </div>

      {canScrollPrev && (
        <button
          type="button"
          onClick={() => scrollByPage(-1)}
          aria-label="Previous cars"
          className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
        >
          &#8249;
        </button>
      )}
      {canScrollNext && (
        <button
          type="button"
          onClick={() => scrollByPage(1)}
          aria-label="Next cars"
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
        >
          &#8250;
        </button>
      )}
    </div>
  );
}
