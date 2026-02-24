"use client";

import Image from "next/image";
import { ShieldCheck, Award, Users } from "lucide-react";
import { useLanguage } from "./language-provider";

const FEATURE_ICONS = [
    <ShieldCheck className="w-6 h-6 text-white" />,
    <Award className="w-6 h-6 text-white" />,
    <Users className="w-6 h-6 text-white" />
];

export default function AboutLta() {
    const { t } = useLanguage();

    return (
        <section className="py-20 bg-white overflow-hidden relative">
            <div className="absolute top-10 right-0 w-96 h-96 bg-lta-purple/5 rounded-full blur-3xl -mr-48"></div>

            <div className="container px-4">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <div className="relative">
                        <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                            <Image
                                src="/photo-accuile.jpg"
                                alt="Leadership in Travel"
                                width={600}
                                height={800}
                                className="object-cover h-[500px] w-full"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-lta-purple/40 to-transparent"></div>
                        </div>

                    </div>

                    <div className="space-y-8">
                        <div className="space-y-4">
                            <h4 className="text-lta-orange font-bold uppercase tracking-widest text-sm">{t.aboutLta.whoWeAre}</h4>
                            <h2 className="text-4xl md:text-5xl font-black text-lta-purple leading-tight">
                                {t.aboutLta.whyLta}
                            </h2>
                            <p className="text-gray-600 text-lg leading-relaxed">
                                {t.aboutLta.description}
                            </p>
                        </div>

                        <div className="grid gap-6">
                            {t.aboutLta.features.map((item, idx) => (
                                <div key={idx} className="flex gap-4 group">
                                    <div className="flex-shrink-0 w-12 h-12 bg-lta-purple rounded-xl flex items-center justify-center transition-transform group-hover:rotate-6">
                                        {FEATURE_ICONS[idx % FEATURE_ICONS.length]}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-xl text-gray-900 mb-1">{item.title}</h3>
                                        <p className="text-gray-500">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
