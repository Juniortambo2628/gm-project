"use client";

import { Heart, ShieldCheck, Zap, Quote } from "lucide-react";
import Image from "next/image";
import { useState, useEffect } from "react";
import { IconBlock } from "@/components/ui/IconBlock";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { CTABanner } from "@/components/CTABanner";
import { useSiteSettings } from "@/context/SiteSettingsContext";

export default function AfricaPage() {
  const { getSetting, getHeroProps } = useSiteSettings();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  if (!mounted) return null;

  const breadcrumbs = [
    { label: "Our Story", path: "/africa" },
    { label: "African context" }
  ];

  return (
    <PublicLayout
      hero={{
        title: getSetting('africa_hero_title', "Why this matters"),
        subtitle: getSetting('africa_hero_subtitle', "The global stage wasn't designed with the African journey in mind. I'm here to ensure that doesn't stop you from owning it."),
        badge: "Our common context",
        breadcrumbs,
        ...getHeroProps('africa_hero_bg')
      }}
    >
      {/* Core Mission Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            <div className="lg:col-span-12">
               <div className="relative border-l-8 border-primary pl-8 md:pl-16 py-8 md:py-12 space-y-8 bg-secondary/5 dark:bg-card/20 rounded-r-3xl">
                  <div className="absolute top-8 right-8 opacity-10">
                    <Quote size={150} />
                  </div>
                  
                  <h2 className="text-2xl md:text-4xl font-bold leading-tight italic max-w-5xl">
                    {getSetting('africa_mission_quote', "\"Your background isn't a disadvantage. Most coaches just don't know what to do with it.\"")}
                  </h2>
                  
                  <div className="space-y-6 text-lg md:text-xl text-muted-foreground font-medium leading-relaxed max-w-4xl">
                     <p>
                        {getSetting('africa_core_para_1', "African students bring sharp analytical thinking, real-world experience in complex markets, and stories that no one from a Western university can replicate.")}
                     </p>
                     <p className="text-foreground font-bold">
                        {getSetting('africa_core_para_2', "The problem isn't your profile, it's knowing how to position it.")}
                     </p>
                     <p>
                        {getSetting('africa_core_para_3', "I've sat where you sit, walked into the same rooms, and won. I coach Africans specifically because I understand your starting point, your strengths, and exactly how to make the people on the other side of that application or interview table take notice.")}
                     </p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="py-20 bg-secondary/5 dark:bg-card/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 space-y-4">
             <h2 className="text-3xl md:text-5xl font-bold italic opacity-20">The African advantage</h2>
             <p className="text-xl font-bold">Three reasons why shared context <span className="text-brand italic">wins.</span></p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Heart,
                title: "I know where you're coming from",
                desc: "I understand the challenges that are specific to African schools and workplaces, because I went through them too."
              },
              {
                icon: ShieldCheck,
                title: "Getting ahead of bias",
                desc: "I help you present what you achieved at home in a way that global schools and firms immediately recognise."
              },
              {
                icon: Zap,
                title: "A network that helps",
                desc: "You join other African professionals aiming for the same schools and firms, who share advice and opportunities."
              }
            ].map((pillar, i) => (
              <div key={i} className="group p-8 bg-background border-2 border-border rounded-2xl hover:border-primary/40 transition-all duration-500 shadow-xl hover:-translate-y-1">
                <IconBlock icon={pillar.icon} className="mb-6" />
                <h3 className="text-xl font-bold mb-3 italic">{pillar.title}</h3>
                <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visual Impact Quote */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full">
           <Image 
             src="/portfolio-images/group-seminar-selfie-landscape.png" 
             alt="African professionals"
             fill
             className="object-cover opacity-20 grayscale" 
           />
           <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background" />
        </div>
        
        <div className="max-w-5xl mx-auto px-6 relative z-10 text-center space-y-10">
           <h3 className="text-3xl md:text-6xl font-bold italic leading-none">
             {getSetting('africa_bottom_headline', "I believe the next wave of global leaders are coming from Lagos, Nairobi, & Johannesburg.")}
           </h3>
           <p className="text-xl font-medium text-muted-foreground max-w-3xl mx-auto leading-relaxed italic">
             {getSetting('africa_bottom_text', "Our stories are valid. Our ambitions are backed by excellence. My mission is to ensure those doors open for you.")}
           </p>
        </div>
      </section>

      {/* CTA Section */}
      <CTABanner
        title={<>Start your <br/><span className="text-white/60">journey today</span></>}
        description="Ready to turn your background into your greatest asset? Let's talk strategy."
        buttonText="Book a strategy session"
        buttonHref="/book"
      />
    </PublicLayout>
  );
}
