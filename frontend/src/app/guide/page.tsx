"use client";

import React from "react";
import { 
  BookOpen, 
  HelpCircle, 
  ShieldCheck, 
  BarChart3, 
  Zap, 
  CheckCircle2, 
} from "lucide-react";
import Link from "next/link";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { IconBlock } from "@/components/ui/IconBlock";
import { CTABanner } from "@/components/CTABanner";
import { useSiteSettings } from "@/context/SiteSettingsContext";

export default function UserGuidePage() {
  const { getHeroProps } = useSiteSettings();
  const sections = [
    {
      id: "introduction",
      title: "How coaching works",
      icon: BookOpen,
      content: "I offer one-to-one coaching for African professionals applying to UK MBA programmes or preparing for consulting interviews. Each session is a focused 60-minute video call built around your goals, your background and the schools or firms you are aiming for.",
      points: ["One-to-one, with me", "60-minute video calls", "Built around your goals"],
    },
    {
      id: "getting-started",
      title: "Booking a session",
      icon: Zap,
      content: "Choose the service you need on the booking page, pick a time that suits you, and pay securely by card. You will need a free account so you can see your booking, reschedule and get reminders.",
      points: ["Pick a service and a time", "Pay securely by card", "Get an email confirmation"],
    },
    {
      id: "sessions",
      title: "Before and during your session",
      icon: CheckCircle2,
      content: "Once you have paid, you will get an email with your Zoom link. You can upload your CV, essays or other documents from your booking page so I can read them beforehand. Come with the questions that matter most to you.",
      points: ["Zoom link by email", "Upload documents in advance", "Bring your questions"],
    },
    {
      id: "anonymity",
      title: "Privacy and confidentiality",
      icon: ShieldCheck,
      content: "Everything you share with me, from your documents to what we discuss, stays confidential. I never share your information with anyone without your permission.",
      points: ["Your documents stay private", "Nothing shared without permission", "Only used for your coaching"],
    },
    {
      id: "analytics",
      title: "After your session",
      icon: BarChart3,
      content: "You leave each session with clear next steps. If you would like more support as your application or interview date gets closer, you can book another session at any time from your account.",
      points: ["Clear next steps", "Book follow-up sessions", "See past bookings in your account"],
    },
    {
      id: "support",
      title: "Getting help",
      icon: HelpCircle,
      content: "If something isn't working, or you have a question about a booking, send me a message through the contact page. I reply to every message within 24 hours.",
      points: ["Use the contact page", "Replies within 24 hours", "Help with bookings and payments"],
    },
  ];

  return (
    <PublicLayout
      hero={{
        title: "How coaching works",
        subtitle: "Everything you need to know about booking, preparing for and getting the most from your coaching sessions.",
        badge: "Client guide",
        breadcrumbs: [
          { label: "Client guide" }
        ],
        ...getHeroProps('guide_hero_bg')
      }}
    >
      <main className="pb-20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 hidden lg:block sticky top-32 h-fit">
            <div className="space-y-1">
              <p className="px-4 text-[13px] font-bold text-muted-foreground mb-4 opacity-50">On this page</p>
              {sections.map(section => (
                <a 
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-card hover:shadow-sm text-muted-foreground hover:text-brand font-bold text-sm transition-all"
                >
                  <section.icon size={18} className="opacity-70" />
                  {section.title}
                </a>
              ))}
            </div>

            <div className="mt-12 p-6 bg-primary rounded-[32px] text-primary-foreground shadow-2xl relative overflow-hidden group">
                <div className="relative z-10">
                    <h4 className="text-lg mb-2 font-bold">Need live help?</h4>
                    <p className="text-xs text-primary-foreground/70 mb-6 font-bold leading-relaxed">Have a question? I reply to every message within 24 hours.</p>
                    <Link href="/contact">
                      <button className="w-full h-11 bg-primary-foreground text-primary rounded-xl text-xs shadow-lg transition-transform hover:scale-105 active:scale-95 font-bold">
                          Send a message
                      </button>
                    </Link>
                </div>
               <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-primary-foreground/10 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
            </div>
          </aside>

          {/* Content area */}
          <div className="lg:col-span-9 space-y-20 pt-10">
             <div className="space-y-32">
               {sections.map(section => (
                 <section key={section.id} id={section.id} className="scroll-mt-32">
                   <div className="flex items-center gap-4 mb-8">
                     <IconBlock icon={section.icon} />
                     <h2 className="text-3xl text-foreground font-bold">{section.title}</h2>
                   </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-6 text-muted-foreground transition-colors">
                      <p className="text-lg leading-relaxed font-medium">
                        {section.content}
                      </p>
                      <ul className="space-y-3">
                        {section.points.map((item, i) => (
                           <li key={i} className="flex items-center gap-3 text-[15px] font-medium text-foreground/80">
                               <CheckCircle2 size={16} className="text-emerald-500" />
                               {item}
                           </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-secondary/30 rounded-[40px] aspect-video flex items-center justify-center border-4 border-card shadow-inner overflow-hidden group transition-colors">
                        <section.icon size={64} className="text-muted-foreground/20 transition-transform group-hover:scale-110 duration-700" />
                    </div>
                  </div>
                </section>
              ))}
            </div>

            <CTABanner
              title={<>Ready to transform your <br/><span className="text-brand italic">career?</span></>}
              description="Book a session and get personal guidance from someone who has been through it."
              buttonText="Book a session"
              buttonHref="/book"
              variant="card"
            />
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
