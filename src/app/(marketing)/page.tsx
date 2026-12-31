/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowRight, Flame, Sparkles, UtensilsCrossed } from "lucide-react";
import { TakeAWokCinema } from "@/components/marketing/take-a-wok-cinema";
import { ROUTES } from "@/lib/constants/routes";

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
      {/* Continuous 3D Cinematic Cooking Experience */}
      <TakeAWokCinema />

      {/* The Craft of Wok Hei */}
      <section
        id="craft"
        className="relative scroll-mt-16 border-t border-[#E8BE66]/15 bg-[#070403] py-20 sm:py-28"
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
              up anytime to replay the entire pour, spiral, and flame toss frame by frame.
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

      {/* The Menu (Dedicated Showcase Anchor Ready for Interactive Menu Phase) */}
      <section
        id="menu"
        className="relative scroll-mt-16 border-t border-[#E8BE66]/15 bg-[#050302] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-6 lg:col-span-6">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#E8BE66] uppercase">
                <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
                Fired to Order
              </p>
              <h2 className="font-display text-3xl font-bold tracking-[0.04em] text-[#FCF0CC] sm:text-5xl">
                The Menu
              </h2>
              <p className="text-base leading-relaxed text-[#EED6A8]/75">
                Our signature fried rice lineup — crafted with aged jasmine rice, high-heat carbon
                steel, and house-infused aromatics — is being finalized for the next release.
              </p>
              <div className="rounded-xl border border-[#E8BE66]/20 bg-[#0B0705] p-5">
                <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#E8BE66] uppercase">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Coming Next
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#EED6A8]/75">
                  Interactive signature bowl selector, spice-level pairing, and direct ordering flow
                  will launch right here in the upcoming Menu phase.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={ROUTES.contact}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#E8BE66] px-6 py-2.5 text-sm font-semibold text-[#080503] transition hover:bg-[#F5D383]"
                >
                  Catering &amp; Inquiries
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={ROUTES.signUp}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[#E8BE66]/40 px-6 py-2.5 text-sm font-medium text-[#F7E3BA] transition hover:border-[#E8BE66] hover:bg-[#E8BE66]/10"
                >
                  Join Member Access
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-[#E8BE66]/25 bg-black shadow-[0_24px_80px_rgba(232,190,102,0.08)]">
                <img
                  src="/cinematic/still-bowl.jpg"
                  alt="Signature TAKE A WOK steaming bowl of golden fried rice"
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-5 py-4 text-xs">
                  <span className="font-display font-bold tracking-[0.14em] text-[#FCF0CC] uppercase">
                    TAKE A WOK
                  </span>
                  <span className="font-mono text-[#E8BE66]">SIGNATURE BOWL</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Experience / Visit CTA */}
      <section id="visit" className="border-t border-[#E8BE66]/15 bg-[#070403] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-[#E8BE66]/25 bg-gradient-to-br from-[#0F0905] via-[#090604] to-[#050302] p-8 sm:p-12 md:flex-row md:items-center">
            <div className="max-w-xl space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#E8BE66] uppercase">
                Experience TAKE A WOK
              </p>
              <h2 className="font-display text-2xl font-bold tracking-[0.04em] text-[#FCF0CC] sm:text-4xl">
                Ready for the first flame?
              </h2>
              <p className="text-sm leading-relaxed text-[#EED6A8]/72 sm:text-base">
                Create an account to access the member dashboard, or reach out for private events,
                pop-ups, and launch collaborations.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={ROUTES.signUp}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#E8BE66] px-6 py-2.5 text-sm font-semibold text-[#080503] transition hover:bg-[#F5D383]"
              >
                Create Account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={ROUTES.login}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#E8BE66]/40 px-6 py-2.5 text-sm font-medium text-[#F7E3BA] transition hover:border-[#E8BE66] hover:bg-[#E8BE66]/10"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
