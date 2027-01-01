/* eslint-disable @next/next/no-img-element */
import { Flame } from "lucide-react";
import { TakeAWokCinema } from "@/components/marketing/take-a-wok-cinema";
import { TakeAWokFeedback } from "@/components/marketing/take-a-wok-feedback";
import { TakeAWokStrideMenu } from "@/components/marketing/take-a-wok-stride-menu";

const CRAFT_STAGES = [
  {
    step: "01",
    meta: "220°C · Golden Oil",
    title: "The Spiral Pour",
    description:
      "Refined golden oil cascades into blistering carbon steel, blooming into a radiant crown before swirling across the seasoned curve of the wok.",
    image: "/cinematic/still-oil.jpg",
    alt: "Macro crown splash of hot golden oil inside a dark carbon-steel wok",
  },
  {
    step: "02",
    meta: "420°C · Live Flame",
    title: "Tossed in Fire",
    description:
      "Each batch is thrown high above roaring blue-and-amber burners so every grain of jasmine rice, golden egg, and crisp scallion catches pure wok hei.",
    image: "/cinematic/still-toss.jpg",
    alt: "Fried rice tossed high in a blazing arc over a seasoned carbon-steel wok",
  },
  {
    step: "03",
    meta: "Served Steaming · To Order",
    title: "The Signature Bowl",
    description:
      "Plated piping hot in matte-black ceramic the second it leaves the flame — glossy, aromatic, and finished with fresh emerald spring onions.",
    image: "/cinematic/still-bowl.jpg",
    alt: "Steaming matte-black ceramic bowl filled with golden wok hei fried rice",
  },
] as const;

export default function HomePage() {
  return (
    <div className="bg-[#050302] text-[#F7E3BA]">
      {/* Act 1: Continuous 3D Cinematic Cooking Experience */}
      <TakeAWokCinema />

      {/* Act 2: Interactive Stride 3D Menu, 3-Step Inside Showcase, Complete Sticky Menu & Feast Builder */}
      <TakeAWokStrideMenu />

      {/* Act 3: The Craft of Wok Hei */}
      <section
        id="craft"
        className="taw-snap-section relative border-t border-[#E8BE66]/15 bg-[#070403] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl space-y-4">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#E8BE66] uppercase">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              The Craft of Wok Hei
            </p>
            <h2 className="font-display text-3xl font-bold tracking-[0.04em] text-[#FCF0CC] sm:text-5xl">
              Three acts of heat, timing, and motion.
            </h2>
            <p className="text-base leading-relaxed text-[#EED6A8]/75">
              Every bowl begins in obsidian stillness and finishes in billowing steam. Scroll back
              to the top anytime to replay the entire pour, spiral, and flame toss frame by frame.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {CRAFT_STAGES.map((stage) => (
              <article
                key={stage.step}
                className="group overflow-hidden rounded-2xl border border-[#E8BE66]/20 bg-[#0B0705] transition duration-300 hover:border-[#E8BE66]/45"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-black">
                  <img
                    src={stage.image}
                    alt={stage.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0705] via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#E8BE66] uppercase">
                    {stage.step} · {stage.meta}
                  </span>
                </div>

                <div className="space-y-2.5 p-6">
                  <h3 className="font-display text-xl font-bold tracking-[0.04em] text-[#FCF0CC]">
                    {stage.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#EED6A8]/72">{stage.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Act 4: Friends & Family Experience & Improvement Feedback Wall */}
      <TakeAWokFeedback />
    </div>
  );
}
