import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { ApiError, apiClient } from "@/lib/api/client";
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
    .catch((error: unknown) => {
      // Only a real "no such shop" answer. Other problems go to app/error.tsx, which says "try again".
      const answer = error instanceof ApiError ? (error.info as { success?: boolean } | undefined) : undefined;
      if (error instanceof ApiError && error.status === 404 && answer?.success === false) return null;
      throw error;
    });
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
          <li><strong>When you order:</strong> your name, phone number, delivery address and any delivery notes, email if you give one, what you bought and how you will pay. We use these to prepare, deliver and take payment for your order. Legal basis: our contract with you.</li>
          <li><strong>When you sign in:</strong> your email address, to send you a sign-in code and show you your own orders. Legal basis: providing the account you asked for.</li>
          <li><strong>When you use the site:</strong> your internet (IP) address, to keep the site working and stop misuse. Legal basis: our legitimate interest in keeping the store secure.</li>
          <li><strong>After the sale:</strong> a record of the order, for accounts, returns and tax. Legal basis: our legal duties, and our legitimate interest in handling returns and disputes.</li>
        </ul>
        <p>The law does not require you to give us these details, and you can browse without giving any. But we cannot deliver an order without a name, phone number and address, and you cannot sign in without an email address. An email address at checkout is optional.</p>
        <p>If you are under 16, please ask a parent or guardian to order for you.</p>
        <p>We do not make automatic decisions about you or build a profile of you. We do not sell your details or send you advertising.</p>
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
        <p>
          Your details are kept outside Sri Lanka: the server is in {PLATFORM.serverRegion} and the database is in {PLATFORM.databaseRegion}.
          Vercel and Resend also work from other countries, including the United States. We send details there because the store
          cannot take or deliver your order without these services.
        </p>
        <p>Anyone who has your order number can see the items, total and progress of that order. They cannot see your name, address, phone or email.</p>
      </Section>

      <Section title="How long we keep them">
        <p>Order records are kept for as long as they are needed for accounts, tax, returns and any open dispute. Your sign-in email is kept while you use the account, or until you ask us to remove it. Sign-in codes stop working after 10 minutes.</p>
        <p>Your name, phone number and address are removed from order records automatically after six years. Tax records must be kept for about that long. A sign-in account that is not used for six years is removed too.</p>
      </Section>

      <Section title="What you can ask for">
        <p>You can ask us to:</p>
        <ul className={list}>
          <li>show you the details we hold about you</li>
          <li>correct or complete them</li>
          <li>delete them</li>
          <li>stop using them where the reason is our legitimate interest</li>
        </ul>
        <p>
          <strong>How to ask:</strong> write to the shop, or email{" "}
          <a href={`mailto:${PLATFORM.email}`} className="text-blue-600 hover:underline">{PLATFORM.email}</a> and name the shop. It is free.
          A parent or guardian, or someone you have authorised in writing, can ask for you. We may need to check who you are.
        </p>
        <p>
          <strong>What happens next:</strong> we answer in writing within one month. If we need longer, we will tell you why before
          that month ends, and it will never take more than three months in total. We may have to keep some records, for example for tax. If we refuse,
          we will tell you why.
        </p>
        <p>
          The part of the Personal Data Protection Act, No. 9 of 2022 that gives you these rights had not started when this
          notice was written. We accept requests now anyway. When it starts, you can also appeal to the Authority below if we refuse.
        </p>
        <p>
          <strong>Complaints:</strong> you can complain to the Data Protection Authority of Sri Lanka, First Floor, Block 5, BMICH,
          Bauddhaloka Mawatha, Colombo 07. Email <a href="mailto:info@dpa.gov.lk" className="text-blue-600 hover:underline">info@dpa.gov.lk</a>,
          phone 011 269 7241, website{" "}
          <a href="https://www.dpa.gov.lk" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">dpa.gov.lk</a>.
        </p>
      </Section>
    </article>
  );
}
