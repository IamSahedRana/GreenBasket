import type { Metadata } from "next";
import { HeroSlider } from "@/components/home/hero-slider";
import { TrustStrip } from "@/components/home/trust-strip";
import { CategoryStrip } from "@/components/home/category-strip";
import { FeaturedSection } from "@/components/home/featured-section";
import { OffersSection } from "@/components/home/offers-section";
import { StoresSection } from "@/components/home/stores-section";
import { WhySection } from "@/components/home/why-section";
import { HowItWorks } from "@/components/home/how-it-works";
import { FaqSection } from "@/components/home/faq-section";
import { getCategories, getProducts, getStores } from "@/lib/server-api";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Home | GreenBasket" };

export default async function HomePage() {
  const [featured, offers, categories, stores] = await Promise.all([
    getProducts({ sort: "newest", inStock: true, limit: 10 }),
    getProducts({ discount: true, sort: "discount", limit: 4 }),
    getCategories(),
    getStores(),
  ]);

  const heroImages = featured.slice(0, 3).map((p) => p.image);

  return (
    <main>
      <HeroSlider images={heroImages} />
      <TrustStrip />
      <CategoryStrip categories={categories} />
      <FeaturedSection products={featured} />
      <OffersSection products={offers} />
      <StoresSection stores={stores} />
      <WhySection />
      <HowItWorks />
      <FaqSection />
    </main>
  );
}
