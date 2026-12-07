import Image from "next/image";
import Link from "next/link";
import { WordRotate } from "@/components/uilayouts/word-rotate";
import { RippleButton } from "@/components/uilayouts/ripple-button";
import TechStack from "@/components/uilayouts/techstack";
import campusPadi_logo from "@/assets/campuspadi/campuspadi_logo.png";
import { projects } from "@/lib/projects";
import ContactSection from "@/components/contact-section";
import VariableFontCursorProximity from "@/components/uilayouts/text-weight";
import myPhoto from "@/assets/myphoto.webp";
import {
  SmoothScroll,
  FadeInStagger,
  FadeInItem,
  FadeIn,
  SlideArrowLink,
} from "@/components/motion-primitives";

export default function Home() {
  const my_works = projects.filter((project) => project.featured);
  return (
    <SmoothScroll>
      <main>
        <section
          id="home"
          className="pt-20 md:pt-15 min-h-[75vh] md:min-h-0 md:h-fit md:pb-20"
        >
          <div>
            {/* my image */}
            <div
              data-xray-label="Hero Portrait"
              data-xray-note="LCP priority image with responsive sizes & WebP optimization"
              className="w-40 h-40 md:w-60 md:h-60 rounded-4xl overflow-hidden bg-black"
            >
              <Image
                src={myPhoto}
                alt="Munachi Onyebuchi - Frontend Developer in Enugu, Nigeria"
                priority
                fetchPriority="high"
                sizes="(max-width: 768px) 160px, 240px"
                className="w-full h-full object-cover"
              />
            </div>

            <div
              data-xray-label="Hero Heading"
              data-xray-note="Server-rendered shell with an isolated WordRotate client island"
              className="mt-10 font-google_sans"
            >
              <h1 className="text-3xl md:text-4xl font-bold">
                <span className="flex items-end">
                  <WordRotate
                    words={["Hello", "Kedu", "Ẹ n lẹ", "Bonjour", "Hola"]}
                    className="inline mb-1"
                  />
                  ,
                </span>
                I&apos;m Munachi, a Frontend Developer
              </h1>

              {/* Subtitle */}
              <p className="text-base md:text-lg text-khaki-beige mt-3 max-w-md">
                I build fast, clean interfaces for SaaS and fintech products —
                crafted with care, shipped with confidence.
              </p>
            </div>

            <div className="mt-8 font-google_sans flex flex-row items-center gap-4 md:gap-6">
              <a href="mailto:munaonye4@gmail.com">
                <RippleButton />
              </a>

              <SlideArrowLink
                href="#projects"
                label="View my work"
                direction="down"
                className="group flex items-center gap-2 text-lg sm:text-xl font-medium hover:text-gunmetal! transition-colors duration-300"
              />
            </div>
          </div>
        </section>
        <section id="about" className="my-20 md:my-40">
          <FadeInStagger className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-8">
            {/* Left Column: Sticky Anchor */}
            <FadeInItem className="md:col-span-4">
              <div
                data-xray-label="Sticky Anchor"
                data-xray-note="CSS position: sticky (top-32) paired with staggered scroll reveal"
                className="md:sticky md:top-32"
              >
                <h2 className="font-fraunces text-3xl md:text-4xl font-bold tracking-tight text-gunmetal">
                  About Me
                </h2>
                <div className="w-10 h-0.5 bg-sky-surge/60 mt-4 md:mt-6 rounded-full" />
              </div>
            </FadeInItem>

            {/* Right Column: Content */}
            <div className="md:col-span-8 flex flex-col">
              <div className="max-w-2xl flex flex-col gap-6 md:gap-8 text-base md:text-lg text-gunmetal/80 font-google_sans leading-[1.8]">
                <FadeInItem>
                  <p>
                    Co-founder of{" "}
                    <span className="inline-flex items-center gap-1.5 ml-1 align-middle text-gunmetal font-medium">
                      <Image
                        src={campusPadi_logo}
                        width={22}
                        height={22}
                        alt="CampusPadi platform logo"
                        className="shrink-0 rounded-sm"
                      />
                      CampusPadi
                    </span>
                    , a platform helping students manage fees and study better.
                  </p>
                </FadeInItem>

                <FadeInItem>
                  <p>
                    I&apos;m{" "}
                    <span className="text-gunmetal font-medium">
                      Munachi Onyebuchi
                    </span>
                    , a self-taught frontend developer with 2+ years of
                    experience, studying Computer Science at ESUT, based in Enugu.
                  </p>
                </FadeInItem>

                <FadeInItem>
                  <p>
                    I have a low tolerance for bad UX — a slow page, a confusing
                    flow, a button that doesn&apos;t respond right — and that
                    impatience is exactly why I care so much about the details
                    most people skip: hover states, spacing, load times, the small
                    stuff that separates &quot;it works&quot; from &quot;it feels
                    considered.&quot;
                  </p>
                </FadeInItem>

                <FadeInItem>
                  <p>
                    Outside of client work, you&apos;ll usually find me in the
                    middle of a hackathon, arguing about a color palette, or
                    rebuilding something I already finished because I found a
                    better way to do it.
                  </p>
                </FadeInItem>
              </div>

              {/* Marquee Footer */}
              <FadeInItem className="mt-10 md:mt-16 pt-8 md:pt-12 border-t border-khaki-beige/30">
                <div
                  data-xray-label="Toolkit Marquee"
                  data-xray-note="Pure CSS keyframe infinite marquee · edge-masked & pauses on hover"
                >
                  <p className="text-[13px] font-bold text-khaki-beige mb-6 tracking-[0.2em] uppercase">
                    The Toolkit
                  </p>
                  <TechStack />
                </div>
              </FadeInItem>
            </div>
          </FadeInStagger>
        </section>
        <section id="projects" className="mb-20 md:mb-30 scroll-mt-24">
          <FadeIn className="mb-16 md:mb-24">
            <h2 className="font-fraunces text-3xl md:text-4xl font-bold tracking-tight text-gunmetal">
              Things I&apos;ve shipped
            </h2>
            <div className="w-10 h-0.5 bg-sky-surge/60 mt-4 md:mt-6 rounded-full" />
          </FadeIn>

          <div className="flex flex-col gap-24 md:gap-32">
            {my_works.map((project) => (
              <div key={project.slug} className="flex flex-col gap-8 md:gap-12">
                {/* Project Image (Stacked Top) */}
                <FadeIn className="relative rounded-xl overflow-hidden border border-khaki-beige/40 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] bg-white/50 backdrop-blur-sm">
                  <div
                    data-xray-label={`${project.title} Preview`}
                    data-xray-note="Server-rendered showcase frame with static-imported SVGR stack icons"
                  >
                  {/* Minimalist Browser Chrome */}
                  <div className="flex items-center gap-2 px-4 py-4 border-b border-khaki-beige/20 bg-soft-linen/30">
                    <div className="w-2.5 h-2.5 rounded-full bg-gunmetal/15" />
                    <div className="w-2.5 h-2.5 rounded-full bg-gunmetal/15" />
                    <div className="w-2.5 h-2.5 rounded-full bg-gunmetal/15" />
                  </div>

                  <div className="p-1 bg-soft-linen/10">
                    <Image
                      src={project.image}
                      alt={`${project.title} - ${project.meta} interface screenshot`}
                      sizes="(max-width: 768px) calc(100vw - 40px), 960px"
                      className="w-full h-auto object-cover rounded-lg border border-khaki-beige/10"
                    />
                  </div>
                  </div>
                </FadeIn>

                {/* Project Details (Stacked Bottom, Split Columns) */}
                <FadeIn
                  y={20}
                  className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-16 items-start px-2"
                >
                  <div className="md:col-span-5 lg:col-span-5 shrink-0">
                    <p className="text-[12px] font-bold text-sky-surge tracking-[0.2em] uppercase mb-4">
                      {project.meta}
                    </p>
                    <div className="flex items-center gap-4">
                      {project.logo && (
                        <Image
                          src={project.logo}
                          alt={`${project.title} logo`}
                          width={48}
                          height={48}
                          className="h-10 lg:h-12 w-auto object-contain drop-shadow-sm shrink-0"
                        />
                      )}
                      <h3 className="text-3xl md:text-4xl lg:text-[2.75rem] leading-tight font-bold font-fraunces text-gunmetal truncate">
                        {project.title}
                      </h3>
                    </div>
                  </div>

                  <div className="md:col-span-7 lg:col-span-7 flex flex-col font-google_sans pt-1 min-w-0">
                    <p className="text-base md:text-lg text-gunmetal/80 leading-[1.8] mb-6 md:mb-8 max-w-2xl">
                      {project.description}
                    </p>

                    <div className="flex items-center gap-5">
                      <div className="opacity-60 flex items-center gap-3">
                        {project.icons.map((Icon, i) => (
                          <Icon key={i} className="size-6" />
                        ))}
                      </div>
                      <SlideArrowLink
                        href={`/projects/${project.slug}`}
                        label="View Project"
                        direction="right"
                        className="group inline-flex items-center gap-2 text-[13px] font-bold tracking-[0.15em] uppercase text-gunmetal w-fit pb-1 border-b border-gunmetal/30 hover:border-sky-surge hover:text-sky-surge transition-colors duration-300"
                      />
                    </div>
                  </div>
                </FadeIn>
              </div>
            ))}
          </div>

          <div className="mt-16 md:mt-24 lg:mt-32 flex justify-center">
            <Link href="/projects">
              <RippleButton text="View All Projects" />
            </Link>
          </div>
        </section>
        <section
          data-xray-label="Variable Font"
          data-xray-note="Real-time cursor proximity interpolation (font-weight 300 → 900)"
          className="mb-20 md:mb-30 flex justify-center items-center overflow-hidden"
        >
          <div className="w-full overflow-hidden flex justify-center text-center">
            <VariableFontCursorProximity
              label="MUNACHI"
              fontSize="clamp(60px, 12vw, 140px)"
              fromWeight={300}
              toWeight={900}
              color="#222B38"
              strength={50}
            />
          </div>
        </section>
        <ContactSection />
      </main>
    </SmoothScroll>
  );
}
