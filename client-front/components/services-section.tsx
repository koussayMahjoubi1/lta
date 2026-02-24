"use client";

import { Plane, Hotel, Map, CreditCard, Users, Briefcase } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "./language-provider";

const SERVICE_ICONS = [
    <Plane className="w-8 h-8" />,
    <Hotel className="w-8 h-8" />,
    <Map className="w-8 h-8" />,
    <CreditCard className="w-8 h-8" />,
    <Briefcase className="w-8 h-8" />,
    <Users className="w-8 h-8" />
];

const SERVICE_LINKS = [
    "/flights",
    "/hotels",
    "/tours",
    "/contact",
    "/contact",
    "/tours"
];

export default function ServicesSection() {
    const { t } = useLanguage();

    return (
        <section id="services" className="py-24 bg-gray-50 relative">
            <div className="container px-4">
                <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
                    <h4 className="text-lta-orange font-bold uppercase tracking-widest text-sm">{t.servicesSection.title}</h4>
                    <h2 className="text-4xl md:text-5xl font-black text-lta-purple">
                        {t.servicesSection.subtitle}
                    </h2>
                    <div className="w-20 h-1.5 bg-lta-orange mx-auto rounded-full"></div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {t.servicesSection.services.map((service, idx) => (
                        <Link
                            key={idx}
                            href={SERVICE_LINKS[idx % SERVICE_LINKS.length]}
                            className="bg-white p-10 rounded-3xl shadow-sm border border-transparent hover:border-lta-purple/10 hover:shadow-xl transition-all duration-300 group relative overflow-hidden block"
                        >
                            <div className="absolute top-0 right-0 w-24 h-24 bg-lta-purple/5 rounded-bl-[100px] transition-all duration-300 group-hover:scale-150 group-hover:bg-lta-purple/10"></div>

                            <div className="w-16 h-16 bg-lta-purple/5 text-lta-purple rounded-2xl flex items-center justify-center mb-6 group-hover:bg-lta-purple group-hover:text-white transition-all duration-300">
                                {SERVICE_ICONS[idx % SERVICE_ICONS.length]}
                            </div>

                            <h3 className="text-2xl font-bold text-gray-900 mb-4">{service.title}</h3>
                            <p className="text-gray-500 leading-relaxed mb-6">
                                {service.desc}
                            </p>

                            <div className="flex items-center text-lta-purple font-bold text-sm uppercase tracking-wider group/link">
                                {t.servicesSection.learnMore}
                                <span className="ml-2 transform transition-transform group-hover/link:translate-x-1">→</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
