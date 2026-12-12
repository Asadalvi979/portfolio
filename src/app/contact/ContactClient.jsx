"use client";

"use client";

import { FiGithub, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { CelestialBackground, SectionHeading } from "@/components/universe";
import ContactForm from "@/components/ContactForm";
import { Reveal } from "@/lib/universe-motion";

/**
 * The Signal — contact (Stage 5).
 *
 * CONTENT TRUTH: every contact detail comes from profile.json /
 * socials.json and nothing else.
 * - Email is the profile.json address, NOT the different address shown
 *   in the Stitch screens.
 * - Phone / WhatsApp are the profile.json number (+92 330 7495544). The
 *   other phone number hardcoded on the old contact page is not in
 *   profile.json, so it is not shown.
 * - Socials render only the entries in socials.json (GitHub, WhatsApp,
 *   Email). No LinkedIn / X links: they are not in socials.json, and the
 *   Stitch screens only link to the generic linkedin.com / github.com
 *   homepages. If the owner adds a social in the dashboard it appears
 *   here automatically.
 * - The mailto social is not repeated as a chip — email already has its
 *   own Direct Email channel row with the same address.
 */
const SOCIAL_ICONS = {
  github: FiGithub,
  whatsapp: FaWhatsapp,
  mail: FiMail,
};

function digits(value) {
  return String(value || "").replace(/\D/g, "");
}

export default function ContactClient({ profile, socials }) {
  const email = profile?.email || "";
  const phone = profile?.phone || "";
  const whatsapp = profile?.whatsapp || "";
  const location = profile?.location || "";

  const whatsappEntry = socials.find((s) => s?.icon === "whatsapp");
  const whatsappUrl =
    whatsappEntry?.url ||
    (whatsapp ? `https://wa.me/${digits(whatsapp)}` : "");

  const channels = [
    email
      ? {
          icon: FiMail,
          iconClass: "text-universe-primary",
          label: "Direct Email",
          value: email,
          href: `mailto:${email}`,
        }
      : null,
    phone
      ? {
          icon: FiPhone,
          iconClass: "text-universe-secondary",
          label: "Phone",
          value: phone,
          href: `tel:+${digits(phone)}`,
        }
      : null,
    whatsapp && whatsappUrl
      ? {
          icon: FaWhatsapp,
          iconClass: "text-universe-primary",
          label: "WhatsApp",
          value: whatsapp,
          href: whatsappUrl,
        }
      : null,
    location
      ? {
          icon: FiMapPin,
          iconClass: "text-universe-secondary",
          label: "Home Coordinates",
          value: location,
          href: null,
        }
      : null,
  ].filter(Boolean);

  const socialChips = socials.filter(
    (s) => s?.label && s?.url && s?.icon !== "mail"
  );

  return (
    <CelestialBackground
      variant="section"
      className="bg-universe-surface-container-lowest"
    >
      <div className="universe-container py-12 md:py-16 xl:py-20">
        {/*
          Signal entrance — channel-by-channel (Stage 7): the heading
          sweeps in, the form rises after it, and each contact channel
          lights up in turn, 80ms apart. Reduced motion: all static.
        */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Heading — left column on desktop, first on mobile. */}
          <Reveal variant="sweep" className="lg:col-span-5">
            <SectionHeading
              eyebrow="Destination 05 · The Signal"
              title="Send a Signal Across the Universe"
              level="h1"
              description="Open to software engineering internships, full-stack collaborations, and thoughtful conversations about building on the web."
            />
          </Reveal>

          {/* Form — right column on desktop, second on mobile. */}
          <Reveal
            variant="rise"
            delay={0.12}
            className="rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6 md:p-8 lg:col-span-7 lg:row-span-2"
          >
            <section aria-label="Send a signal">
              <ContactForm />
            </section>
          </Reveal>

          {/* Channels + socials — left column on desktop, last on mobile. */}
          <Reveal variant="rise" delay={0.18} className="flex flex-col gap-6 lg:col-span-5">
            {channels.length > 0 ? (
              <div className="flex flex-col gap-4 rounded-xl border border-universe-outline-variant bg-universe-surface-container-low p-6">
                {channels.map((channel, channelIndex) => {
                  const Icon = channel.icon;
                  const body = (
                    <>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-universe-outline-variant bg-universe-surface-container-high">
                        <Icon
                          className={`h-5 w-5 ${channel.iconClass}`}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="font-label text-label-sm text-universe-outline">
                          {channel.label}
                        </span>
                        <span className="truncate font-body text-body-md text-universe-on-surface">
                          {channel.value}
                        </span>
                      </span>
                    </>
                  );

                  return channel.href ? (
                    <Reveal
                      key={channel.label}
                      variant="rise"
                      delay={channelIndex * 0.08}
                    >
                      <a
                        href={channel.href}
                        target={
                          channel.href.startsWith("http") ? "_blank" : undefined
                        }
                        rel="noopener noreferrer"
                        className="flex min-h-[44px] items-center gap-4 rounded-lg transition-colors duration-state-change ease-state-change hover:text-universe-primary"
                      >
                        {body}
                      </a>
                    </Reveal>
                  ) : (
                    <Reveal
                      key={channel.label}
                      variant="rise"
                      delay={channelIndex * 0.08}
                    >
                      <div className="flex min-h-[44px] items-center gap-4">
                        {body}
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            ) : null}

            {socialChips.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                {socialChips.map((social) => {
                  const Icon = SOCIAL_ICONS[social.icon];
                  return (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-universe-outline-variant bg-universe-surface-container-low px-4 py-2 font-label text-label-md text-universe-on-surface transition-colors duration-state-change ease-state-change hover:border-universe-primary hover:text-universe-primary"
                    >
                      {Icon ? (
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      ) : null}
                      {social.label}
                    </a>
                  );
                })}
              </div>
            ) : null}
          </Reveal>
        </div>
      </div>
    </CelestialBackground>
  );
}
