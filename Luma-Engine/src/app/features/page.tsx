import type { Metadata } from "next";
import Image from "next/image";
import { Container, Eyebrow, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Features",
  description: "Rendering, editor, animation, lighting, and world creation technology in Luma Engine.",
};

const features = [
  {
    title: "Lumenite",
    status: "In development",
    description: "Real-time lighting technology for dynamic illumination, environmental lighting, and cinematic rendering.",
    image: "/images/luma/luma-atmosphere-editor.png",
  },
  {
    title: "Cicada",
    status: "Prototype",
    description: "Video-driven motion capture concepts with animation processing and skeletal retargeting.",
    image: "/images/luma/luma-viewport-rock.png",
  },
  {
    title: "Rendering and graphics",
    status: "In development",
    description: "Vulkan-based rendering direction, physically based materials, shaders, shadows, and post-processing.",
    image: "/images/luma/luma-material-editor.png",
  },
  {
    title: "Animation",
    status: "In development",
    description: "Skeletal animation, animation graphs, blending, retargeting, and character systems.",
    image: "/images/luma/luma-viewport-rock.png",
  },
];

export default function FeaturesPage() {
  return (
    <Section className="pt-36">
      <Container>
        <div className="max-w-3xl">
          <Eyebrow>Engine capabilities</Eyebrow>
          <h1 className="text-5xl font-semibold tracking-[-0.055em] sm:text-7xl">Built to create without limits.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate">
            Explore the technologies guiding Luma Engine. Items are presented honestly by their current development stage.
          </p>
        </div>

        <div className="mt-16 grid gap-5 lg:grid-cols-2">
          {features.map((feature) => (
            <article key={feature.title} className="overflow-hidden rounded-[22px] border border-white/[0.08] bg-panel">
              <div className="relative aspect-[16/9]">
                <Image src={feature.image} alt="" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
              </div>
              <div className="p-7">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-2xl font-semibold">{feature.title}</h2>
                  <span className="rounded-full border border-luma/20 bg-luma/[0.07] px-3 py-1 text-xs text-luma">{feature.status}</span>
                </div>
                <p className="mt-4 leading-7 text-slate">{feature.description}</p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
