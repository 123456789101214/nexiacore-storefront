import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { apiClient } from "@/lib/api/client";
import { NOTICE_UPDATED, PLATFORM } from "@/lib/privacy";
import type { Shop, SingleEnvelope } from "@/types/storefront";

// If you start collecting something new, or use a new outside company, update this page first.

export const metadata: Metadata = { title: "Privacy Notice" };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-xl font-bold text-gray-900">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export default async function PrivacyPage({ params }: { params: Promise<{ shopSlug: string }> }) {
  const { shopSlug } = await params;
  const shop = await apiClient
    .get<SingleEnvelope<Shop>>(`/api/storefront/${shopSlug}`)
    .then((res) => res.data)
    .catch(() => null);
  if (!shop) notFound();

  const list = "list-disc space-y-2 pl-5";

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-12 text-base leading-relaxed text-gray-700 sm:px-6">
      <h1 className="text-3xl font-bold text-gray-900">Privacy Notice</h1>
      <p className="mt-2 text-sm text-gray-500">Last updated {NOTICE_UPDATED}</p>
      <p className="mt-6">
        This page explains what {shop.name} does with your personal details when you use this online store,
        and what you can ask us to do with them.
      </p>

      <Section title="Who is responsible">
        <p>
          {shop.name} decides how your details are used. The store runs on {PLATFORM.product}, a service from{" "}
          {PLATFORM.company}, which stores the details for the shop.
        </p>
        <ul className={list}>
          {shop.phone && <li>Shop phone: <a href={`tel:${shop.phone}`} className="text-blue-600 hover:underline">{shop.phone}</a></li>}
          {shop.address && <li>Shop address: {shop.address}</li>}
          {PLATFORM.email && (
            <li>{PLATFORM.product} privacy contact: <a href={`mailto:${PLATFORM.email}`} className="text-blue-600 hover:underline">{PLATFORM.email}</a></li>
          )}
        </ul>
      </Section>

      <Section title="What we collect and why">
        <ul className={list}>
          <li><strong>When you order:</strong> your name, phone number, delivery address, email if you give one, what you bought and how you will pay. We need these to prepare, deliver and take payment for your order, which is our agreement with you.</li>
          <li><strong>When you sign in:</strong> your email address, so we can send you a sign-in code and show you your own orders.</li>
          <li><strong>When you use the site:</strong> your internet (IP) address, to keep the site working and stop misuse. This is in our legitimate interest in keeping the store secure.</li>
          <li><strong>After the sale:</strong> we keep a record of the order for our accounts, returns and tax, where the law requires it.</li>
        </ul>
        <p>You can browse without giving any details. Without a phone number and address, we cannot deliver an order to you.</p>
        <p>We do not make automatic decisions about you, and we do not sell your details.</p>
      </Section>

      <Section title="What is saved on your device">
        <ul className={list}>
          <li>Your cart, so it is still there when you come back.</li>
          <li>A sign-in cookie, if you sign in. It lasts up to 30 days, or until you sign out.</li>
        </ul>
        <p>We do not use advertising or tracking cookies.</p>
      </Section>

      <Section title="Who else sees your details">
        <ul className={list}>
          <li>Staff of {shop.name}, and whoever delivers your order.</li>
          <li>{PLATFORM.company}, when needed to run and support the service.</li>
          <li>Companies that run the technology: Render and MongoDB (server and database), Vercel (this website) and Resend (sign-in emails).</li>
          <li>Authorities, when the law requires it.</li>
        </ul>
        <p>Some of these companies may store or handle details outside Sri Lanka.</p>
        <p>Anyone who has your order number can see the items, total and progress of that order. They cannot see your name, address, phone or email.</p>
      </Section>

      <Section title="How long we keep them">
        <p>Order records are kept for as long as the shop needs them for its accounts, returns and tax. Your sign-in email is kept until you ask us to remove it. Sign-in codes stop working after 10 minutes.</p>
      </Section>

      <Section title="What you can ask for">
        <p>You can ask to see the details we hold about you, correct them, delete them, or stop a use you do not agree with. Contact the shop using the details above. We may need to check that it is you, and we may have to keep some records if the law requires it. If we refuse, we will tell you why.</p>
        <p>
          You can also complain to the Data Protection Authority of Sri Lanka at{" "}
          <a href="https://www.dpa.gov.lk" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">dpa.gov.lk</a>.
        </p>
      </Section>
    </article>
  );
}
