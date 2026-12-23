"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { cn } from "cn";

const slides = [
  {
    heading: "Fresh groceries from stores near you",
    text: "Shop everyday essentials from trusted local stores, all in one place.",
  },
  {
    heading: "Everything for your kitchen in one basket",
    text: "From produce to pantry staples, find what you need without the hassle.",
  },
  {
    heading: "New deals every day",
    text: "Save on fresh picks and daily favorites with offers that make sense.",
  },
];

type Props = { images: string[] };

export function HeroSlider({ images }: Props) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [active, setActive] = React.useState(0);
  const reduceMotion = useReducedMotion();
  const plugin = React.useRef(Autoplay({ delay: 5000, stopOnInteraction: true, stopOnMouseEnter: true }));

  React.useEffect(() => {
    if (!api) return;
    const onSelect = () => setActive(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <section className="bg-accent/40">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Carousel setApi={setApi} opts={{ loop: true }} plugins={[plugin.current]} className="w-full">
          <CarouselContent>
            {slides.map((slide, i) => (
              <CarouselItem key={slide.heading}>
                <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
                  <motion.div
                    key={active === i ? `active-${i}-${active}` : `idle-${i}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                    animate={active === i ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease: "easeOut" }}
                    className="max-w-xl"
                  >
                    <p className="text-sm font-semibold uppercase tracking-wide text-primary">Your local grocery market</p>
                    <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                      {slide.heading}
                    </h1>
                    <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">{slide.text}</p>
                    <div className="mt-6">
                      <Button nativeButton={false} size="lg" render={<Link href="/shop" />}>Shop now</Button>
                    </div>
                  </motion.div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted">
                    {images[i] ? (
                      <Image
                        src={images[i]}
                        alt={slide.heading}
                        fill
                        priority={i === 0}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-accent text-muted-foreground">
                        Fresh picks
                      </div>
                    )}
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        <div className="mt-6 flex justify-center gap-2">
          {slides.map((slide, i) => (
            <button
              key={slide.heading}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => api?.scrollTo(i)}
              className={cn(
                "h-2.5 rounded-full transition-all",
                active === i ? "w-7 bg-primary" : "w-2.5 bg-border hover:bg-primary/40",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
