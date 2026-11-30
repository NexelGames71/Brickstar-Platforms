import Image from "next/image";
import Link from "next/link";
import { Container, Eyebrow, LinkButton, Section } from "@/components/ui";
import { HeroVideo } from "@/components/hero-video";

const technologies = [
  {
    title: "Lumenite",
    description: "Advanced real-time lighting for dynamic worlds and cinematic illumination.",
    status: "In development",
    image: "/images/luma/luma-atmosphere-editor.png",
  },
  {
    title: "Cicada",
    description: "Video-driven motion capture, skeletal retargeting, and character animation.",
    status: "Prototype",
    image: "/images/luma/luma-viewport-rock.png",
  },
  {
    title: "Luma Editor",
    description: "A unified creation environment for scenes, materials, assets, and workflows.",
    status: "In development",
    image: "/images/luma/luma-material-editor.png",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="isolate relative flex min-h-[calc(100svh-5rem)] items-center overflow-hidden pb-16 pt-32 sm:pb-20 lg:min-h-[780px] lg:pt-36">
        <HeroVideo />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_68%_42%,rgba(98,221,177,0.1),transparent_35%),linear-gradient(to_bottom,transparent_64%,#0a0c0f_100%)]" />
        <Container className="relative z-10">
          <div className="max-w-[760px]">
            <div className="relative z-10 max-w-[650px]">
              <div className="mb-7 flex items-center gap-3">
                <span className="h-px w-8 bg-luma" />
                <Eyebrow>The next generation of real-time creation</Eyebrow>
              </div>
              <h1 className="max-w-[650px] text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-[76px]">
                Build beyond <span className="text-luma">imagination.</span>
              </h1>
              <p className="mt-6 max-w-lg text-base leading-7 text-slate sm:text-lg sm:leading-8">
                A powerful real-time 3D engine designed for developers, artists, and creators.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <LinkButton href="/download">Get Luma Engine</LinkButton>
                <LinkButton href="/features" variant="secondary">Explore features</LinkButton>
              </div>
              <p className="mt-7 text-xs tracking-wide text-white/40">
                C++ core <span className="mx-2 text-luma/70">/</span> Vulkan rendering <span className="mx-2 text-luma/70">/</span> Lua scripting
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Section>
        <Container>
          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <Eyebrow>Technology</Eyebrow>
              <h2 className="max-w-3xl text-4xl font-semibold tracking-[-0.04em] sm:text-6xl">
                Technology without boundaries.
              </h2>
            </div>
            <Link href="/features" className="text-sm font-semibold text-luma hover:text-luma-bright">
              View all features →
            </Link>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {technologies.map((technology) => (
              <Link
                key={technology.title}
                href="/features"
                className="group overflow-hidden rounded-[20px] border border-white/[0.08] bg-panel transition-all duration-300 hover:-translate-y-1 hover:border-luma/30"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={technology.image}
                    alt=""
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    sizes="(max-width: 1024px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-panel via-transparent to-transparent" />
                </div>
                <div className="p-6">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="text-xl font-semibold">{technology.title}</h3>
                    <span className="rounded-full border border-luma/20 bg-luma/[0.08] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-luma">
                      {technology.status}
                    </span>
                  </div>
                  <p className="text-sm leading-7 text-slate">{technology.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="border-y border-white/[0.07] bg-[#0d1013]">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="cinematic-image relative aspect-[16/10] overflow-hidden rounded-[20px]">
              <Image
                src="/images/luma/luma-atmosphere-editor.png"
                alt="Luma Engine environment and atmosphere editor"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div className="lg:pl-10">
              <Eyebrow>World creation</Eyebrow>
              <h2 className="text-4xl font-semibold tracking-[-0.04em] sm:text-6xl">
                Built for creators.
              </h2>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate">
                Bring environments, materials, characters, lighting, and gameplay into one focused creation workflow.
              </p>
              <div className="mt-8">
                <LinkButton href="/showcase" variant="secondary">Explore showcase</LinkButton>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="rounded-[28px] border border-luma/15 bg-[radial-gradient(circle_at_50%_120%,rgba(98,221,177,.16),transparent_42%),var(--panel)] px-6 py-16 text-center sm:px-12 sm:py-20">
            <Eyebrow>Get Luma</Eyebrow>
            <h2 className="text-4xl font-semibold tracking-[-0.04em] sm:text-6xl">Start creating with Luma.</h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-slate">Your next project starts here.</p>
            <div className="mt-8">
              <LinkButton href="/download">Download Luma Engine</LinkButton>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
