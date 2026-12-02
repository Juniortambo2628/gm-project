import { notFound } from "next/navigation";
import { ArrowLeft, Scale, ShieldAlert, FileText, Cookie, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const legalConfig: Record<string, { title: string; description: string; icon: LucideIcon; status: string; features: string[] }> = {
  "privacy": {
    title: "Privacy policy",
    description: "How we collect, use and protect your personal information.",
    icon: ShieldAlert,
    status: "Coming soon",
    features: ["What we collect", "How we use it", "Your rights"]
  },
  "terms": {
    title: "Terms of service",
    description: "The terms that apply when you use this website and book coaching sessions.",
    icon: FileText,
    status: "Coming soon",
    features: ["Booking and payment", "Cancelling and rescheduling", "Using this website"]
  },
  "legal": {
    title: "Legal information",
    description: "Legal information about Gathoni Mwai Coaching.",
    icon: Scale,
    status: "Coming soon",
    features: ["Business details", "How to contact us", "Raising a concern"]
  },
  "cookies": {
    title: "Cookie policy",
    description: "What cookies this site uses and how you can control them.",
    icon: Cookie,
    status: "Coming soon",
    features: ["Essential cookies", "Analytics cookies", "Your choices"]
  }
};

export default async function DynamicLegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const config = legalConfig[slug];

  if (!config) {
    notFound();
  }

  const { title, description, icon: Icon, status, features } = config;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col pt-32 pb-20">
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-slate-500/10 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-4xl mx-auto px-6 lg:px-12 relative z-10 w-full mt-10">
        <Link href="/">
             <Button variant="ghost" className="mb-12 h-10 px-0 hover:bg-transparent text-brand text-[13px] font-bold flex items-center gap-2">
                <ArrowLeft size={16} /> Return to home
             </Button>
        </Link>
        <div className="animate-fade-in flex flex-col items-start">
            <div className="h-16 w-16 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[20px] flex items-center justify-center mb-8 shadow-sm">
                <Icon size={28} className="text-slate-700 dark:text-slate-300" />
            </div>
            <div className="flex items-center gap-3 mb-6">
                <div className="w-2 h-2 rounded-full bg-slate-400"></div>
                <span className="text-[13px] font-bold text-muted-foreground">{status}</span>
            </div>
            <h1 className="text-4xl lg:text-5xl text-slate-900 dark:text-white mb-6 leading-tight font-bold">
                {title}
            </h1>
            <p className="text-lg font-medium text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed mb-12">
                {description}
            </p>

            <div className="w-full h-px bg-slate-200 dark:bg-slate-800 mb-12"></div>

            <div className="flex flex-wrap gap-4 mb-16">
                {features.map((feature, i) => (
                    <span key={i} className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-5 py-2.5 rounded-full text-[13px] font-bold text-slate-700 dark:text-slate-300">
                        {feature}
                    </span>
                ))}
            </div>

            <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-400 text-sm leading-loose">
               <p className="mb-6 font-bold">
                  We&apos;re finishing the full {title.toLowerCase()} and will publish it here soon.
               </p>
               <p className="mb-6 font-bold">
                  If you have a question about it in the meantime, please get in touch through the contact page and we&apos;ll reply within 24 hours.
               </p>
            </div>
        </div>
      </div>
    </div>
  );
}
