import type { ReactNode } from "react";
import Link from "next/link";
import { Scale, ShieldCheck, FileText, Cookie, type LucideIcon } from "lucide-react";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";

/**
 * Draft legal documents.
 *
 * Written from what the site actually does (see the code it describes), in
 * plain English. Anything the code cannot tell us is marked with <ToConfirm>
 * and must be filled in, and the whole text reviewed by a qualified lawyer,
 * before `draft` is set to false.
 */

export const CONTACT_EMAIL = "Gathoni.mwai0@gmail.com";

/** A detail the business owner must supply or confirm. Shown highlighted. */
export function ToConfirm({ children }: { children: ReactNode }) {
  return (
    <mark className="rounded-md bg-amber-200/70 dark:bg-amber-400/20 px-1.5 py-0.5 text-amber-950 dark:text-amber-200 font-semibold not-italic">
      To confirm: {children}
    </mark>
  );
}

function Email() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand underline underline-offset-4 hover:no-underline">
      {CONTACT_EMAIL}
    </a>
  );
}

function L({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("http");
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline underline-offset-4 hover:no-underline">
      {children}
    </a>
  ) : (
    <Link href={href} className="font-semibold text-brand underline underline-offset-4 hover:no-underline">
      {children}
    </Link>
  );
}

export interface LegalSection {
  id: string;
  heading: string;
  body: ReactNode;
}

export interface LegalDocument {
  title: string;
  description: string;
  icon: LucideIcon;
  /** True until the owner has filled in every <ToConfirm> and had it reviewed. */
  draft: boolean;
  lastUpdated: ReactNode;
  sections: LegalSection[];
}

const BUSINESS = <ToConfirm>registered business or trading name</ToConfirm>;

export const legalDocuments: Record<string, LegalDocument> = {
  privacy: {
    title: "Privacy policy",
    description: "How we collect, use and protect your personal information.",
    icon: ShieldCheck,
    draft: true,
    lastUpdated: <ToConfirm>date this policy is published</ToConfirm>,
    sections: [
      {
        id: "who-we-are",
        heading: "Who we are",
        body: (
          <>
            <p>
              This website is run by Gathoni Mwai, trading as Gathoni Mwai Coaching ({BUSINESS}). We provide one-to-one
              coaching for MBA admissions and consulting interviews. In this policy, &ldquo;we&rdquo;, &ldquo;us&rdquo; and
              &ldquo;our&rdquo; mean Gathoni Mwai Coaching.
            </p>
            <p>
              We are responsible for your personal information (the &ldquo;data controller&rdquo;). You can contact us
              about anything in this policy at <Email /> or by post at <ToConfirm>postal address</ToConfirm>.
            </p>
          </>
        ),
      },
      {
        id: "what-we-collect",
        heading: "What information we collect",
        body: (
          <>
            <p>We only collect what we need to provide our coaching:</p>
            <ul>
              <li>
                <strong>Your account:</strong> your name, email address and password. Your password is stored in a
                scrambled (hashed) form, so we cannot see it.
              </li>
              <li>
                <strong>Your bookings and payments:</strong> the service you booked, the date and time of your session,
                the amount paid and whether payment succeeded. Card payments are handled by Stripe. We never see or store
                your full card details.
              </li>
              <li>
                <strong>Documents you upload:</strong> files you choose to share before a session, such as your CV or
                essays.
              </li>
              <li>
                <strong>Session notes:</strong> short notes Gathoni may keep about your sessions so she can follow up on
                your progress.
              </li>
              <li>
                <strong>Messages you send us:</strong> the name, email address, country, subject and message you enter
                on our contact form.
              </li>
              <li>
                <strong>Emails we send you:</strong> a record of which booking emails were sent to you and whether they
                were delivered.
              </li>
              <li>
                <strong>Technical information:</strong> to keep the website secure we may record your IP address and
                browser type, for example when you sign in.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "how-we-use-it",
        heading: "How we use your information",
        body: (
          <>
            <p>We use your information to:</p>
            <ul>
              <li>create and manage your account (this is necessary to provide the service you ask for);</li>
              <li>take payment, book your sessions and send you confirmations, reminders and follow-up emails (necessary to provide the service);</li>
              <li>prepare for and deliver your coaching sessions (necessary to provide the service);</li>
              <li>reply to messages you send us (our legitimate interest in answering enquiries);</li>
              <li>keep the website and your account secure and prevent fraud (our legitimate interest);</li>
              <li>keep financial records we are required to keep by law (legal obligation).</li>
            </ul>
            <p>
              We do not use your information for advertising, we do not sell it, and we do not make automated decisions
              about you.
            </p>
          </>
        ),
      },
      {
        id: "who-we-share-with",
        heading: "Who we share it with",
        body: (
          <>
            <p>We share your information only with the services that help us run the coaching:</p>
            <ul>
              <li>
                <strong>Stripe</strong> processes card payments (<L href="https://stripe.com/privacy">Stripe privacy policy</L>).
              </li>
              <li>
                <strong>Calendly</strong> handles session scheduling and receives your name and email address
                (<L href="https://calendly.com/privacy">Calendly privacy policy</L>).
              </li>
              <li>
                <strong>Zoom</strong> is used for the video calls themselves (<L href="https://explore.zoom.us/en/privacy/">Zoom privacy statement</L>).
              </li>
              <li>
                <strong>Our email provider</strong>, <ToConfirm>name of the email sending service</ToConfirm>, sends
                booking and account emails.
              </li>
              <li>
                <strong>Our hosting providers</strong>: Vercel hosts the website and{" "}
                <ToConfirm>name of the server host</ToConfirm> stores our database and uploaded documents.
              </li>
            </ul>
            <p>
              We may also share information if the law requires it, for example with tax authorities. We never share
              your information with anyone else without your permission.
            </p>
          </>
        ),
      },
      {
        id: "international-transfers",
        heading: "Information sent outside your country",
        body: (
          <p>
            Some of the services above store information in other countries, including the United States. Where that
            happens, they use recognised safeguards, such as standard contractual clauses, to keep your information
            protected to the same standard as in the UK and Kenya.
          </p>
        ),
      },
      {
        id: "how-long",
        heading: "How long we keep it",
        body: (
          <ul>
            <li>
              <strong>Your account:</strong> until you ask us to delete it.
            </li>
            <li>
              <strong>Booking and payment records:</strong> <ToConfirm>e.g. 6 years, as required for UK tax records</ToConfirm>.
            </li>
            <li>
              <strong>Documents you upload and session notes:</strong>{" "}
              <ToConfirm>e.g. 12 months after your last session, or sooner if you ask</ToConfirm>.
            </li>
            <li>
              <strong>Contact form messages:</strong> <ToConfirm>e.g. 2 years</ToConfirm>.
            </li>
          </ul>
        ),
      },
      {
        id: "your-rights",
        heading: "Your rights",
        body: (
          <>
            <p>You can ask us at any time to:</p>
            <ul>
              <li>give you a copy of the information we hold about you;</li>
              <li>correct anything that is wrong;</li>
              <li>delete your information (unless we must keep it by law, such as payment records);</li>
              <li>stop or limit how we use it, or send it to you in a format you can take elsewhere.</li>
            </ul>
            <p>
              Email <Email /> and we will reply within one month. It is free. If you are unhappy with how we have
              handled your information, you can complain to the UK Information Commissioner&apos;s Office
              (<L href="https://ico.org.uk/make-a-complaint/">ico.org.uk</L>) or Kenya&apos;s Office of the Data
              Protection Commissioner (<L href="https://www.odpc.go.ke">odpc.go.ke</L>), but we would appreciate the
              chance to put things right first.
            </p>
          </>
        ),
      },
      {
        id: "security",
        heading: "Keeping your information safe",
        body: (
          <p>
            The website uses an encrypted (HTTPS) connection, passwords are stored hashed, uploaded documents are stored
            privately and can only be opened by us, and the admin area can be protected by a code sent by email at each sign-in. No
            system is completely secure, so if we ever discover a breach that puts you at risk, we will tell you and
            the relevant authority as the law requires.
          </p>
        ),
      },
      {
        id: "children",
        heading: "Children",
        body: <p>Our coaching is for adults. We do not knowingly collect information from anyone under 18.</p>,
      },
      {
        id: "changes",
        heading: "Changes to this policy",
        body: (
          <p>
            If we change this policy, we will update the date at the top of this page. If the change is significant,
            we will also email account holders.
          </p>
        ),
      },
    ],
  },

  cookies: {
    title: "Cookie policy",
    description: "What this website stores on your device and how you can control it.",
    icon: Cookie,
    draft: true,
    lastUpdated: <ToConfirm>date this policy is published</ToConfirm>,
    sections: [
      {
        id: "what-are-cookies",
        heading: "What cookies are",
        body: (
          <p>
            Cookies, and similar &ldquo;local storage&rdquo;, are small pieces of information a website saves in your
            browser so it can remember things, such as the fact that you are signed in.
          </p>
        ),
      },
      {
        id: "what-we-use",
        heading: "What we use",
        body: (
          <>
            <p>We only use what is needed for the website to work:</p>
            <ul>
              <li>
                <strong>Sign-in:</strong> when you sign in, we save a sign-in token so you stay signed in as you move
                between pages. It is removed when you sign out.
              </li>
              <li>
                <strong>Your cookie choice:</strong> we remember the choice you made in our cookie banner, and when you
                made it, so we do not ask you again on every visit.
              </li>
            </ul>
            <p>
              We do not currently use any analytics or advertising cookies. If we add them in future, they will only be
              switched on if you agree to them in the cookie banner.
            </p>
          </>
        ),
      },
      {
        id: "other-services",
        heading: "Cookies set by other services",
        body: (
          <>
            <p>Two pages use services that set their own cookies, which they need to work:</p>
            <ul>
              <li>
                <strong>Booking page:</strong> the calendar is provided by Calendly
                (<L href="https://calendly.com/cookies">Calendly cookie policy</L>).
              </li>
              <li>
                <strong>Payment page:</strong> payments are taken on Stripe&apos;s secure page
                (<L href="https://stripe.com/cookies-policy/legal">Stripe cookie policy</L>).
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "your-choices",
        heading: "Your choices",
        body: (
          <>
            <p>
              When you first visit, our cookie banner lets you accept or reject optional cookies. Nothing optional is
              switched on unless you accept it. You can change your choice at any time using the{" "}
              <CookieSettingsButton className="font-semibold text-brand underline underline-offset-4 hover:no-underline">
                cookie settings
              </CookieSettingsButton>{" "}
              link, which is also at the bottom of every page.
            </p>
            <p>
              You can also block cookies in your browser, but you will then not be able to sign in or book a session.
            </p>
          </>
        ),
      },
      {
        id: "questions",
        heading: "Questions",
        body: (
          <p>
            For anything about cookies or your privacy, see our <L href="/legal/privacy">privacy policy</L> or email{" "}
            <Email />.
          </p>
        ),
      },
    ],
  },

  terms: {
    title: "Terms of service",
    description: "The terms that apply when you use this website and book coaching sessions.",
    icon: FileText,
    draft: true,
    lastUpdated: <ToConfirm>date these terms are published</ToConfirm>,
    sections: [
      {
        id: "about",
        heading: "About these terms",
        body: (
          <p>
            These terms apply when you use this website and book coaching with Gathoni Mwai Coaching ({BUSINESS}). By
            creating an account or booking a session, you agree to them. Please read them, especially the sections on
            cancellations and what coaching can and cannot guarantee.
          </p>
        ),
      },
      {
        id: "services",
        heading: "Our services",
        body: (
          <>
            <p>
              We offer one-to-one coaching for people applying to MBA programmes and preparing for consulting
              interviews. Sessions take place by video call and last the time shown on the booking page.
            </p>
            <p>
              Coaching is guidance. Decisions on admissions, scholarships and job offers are made by schools and
              employers, so <strong>we cannot guarantee any particular result</strong>.
            </p>
          </>
        ),
      },
      {
        id: "account",
        heading: "Your account",
        body: (
          <p>
            You must be 18 or over to book. Please give accurate details and keep your password private. You are
            responsible for activity on your account. We may suspend an account that is used to break these terms.
          </p>
        ),
      },
      {
        id: "booking-payment",
        heading: "Booking and payment",
        body: (
          <>
            <ul>
              <li>Prices are shown on the website in the currency stated, <ToConfirm>including or excluding VAT / tax</ToConfirm>.</li>
              <li>You pay by card through Stripe when you book.</li>
              <li>
                When you pick a time, we hold it for you for a limited time (currently 2 hours) while you pay. If payment is not completed in
                that time, the slot is released.
              </li>
              <li>Your booking is confirmed once payment succeeds. We will email you a confirmation with your video call link.</li>
              <li>
                Where a price is shown with a higher &ldquo;regular price&rdquo; crossed out, the lower price is the one you
                pay. We may change prices for future bookings, but not for a session you have already paid for.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "cancellations",
        heading: "Rescheduling, cancellations and refunds",
        body: (
          <>
            <ul>
              <li>
                <strong>Rescheduling:</strong> you can move your session using the link in your confirmation email up
                to <ToConfirm>e.g. 24 hours</ToConfirm> before it starts.
              </li>
              <li>
                <strong>If you cancel:</strong> <ToConfirm>refund rule, e.g. full refund if you cancel at least 48 hours before; no refund within 24 hours</ToConfirm>.
              </li>
              <li>
                <strong>If you miss a session</strong> without telling us: <ToConfirm>e.g. the session counts as used and is not refunded</ToConfirm>.
              </li>
              <li>
                <strong>If we need to cancel</strong>, we will offer you a new time or a full refund, whichever you prefer.
              </li>
              <li>Refunds go back to the card you paid with and usually arrive within 5 to 10 working days.</li>
            </ul>
            <p>
              If you are a consumer in the UK, you normally have 14 days to change your mind about a service you buy
              online. By booking a session that takes place within those 14 days, you ask us to start the service
              early, and you lose that right once the session has taken place. This does not affect the cancellation
              terms above.
            </p>
          </>
        ),
      },
      {
        id: "your-part",
        heading: "Your part",
        body: (
          <ul>
            <li>Please join on time. If you are late, the session will still end at its scheduled time.</li>
            <li>Share any documents you would like reviewed before the session, through your booking page.</li>
            <li>
              Applications must be your own work. We give feedback and guidance, but{" "}
              <ToConfirm>we do not write essays or applications for you</ToConfirm>.
            </li>
          </ul>
        ),
      },
      {
        id: "confidentiality",
        heading: "Confidentiality",
        body: (
          <p>
            What you share with us in sessions and documents stays confidential and is handled as described in our{" "}
            <L href="/legal/privacy">privacy policy</L>.
          </p>
        ),
      },
      {
        id: "content",
        heading: "Website content and materials",
        body: (
          <p>
            The content of this website and any materials we give you in sessions belong to us. You can use them for
            your own preparation, but please do not copy, sell or share them. Your own documents remain yours.
          </p>
        ),
      },
      {
        id: "liability",
        heading: "Our responsibility to you",
        body: (
          <p>
            We will provide our coaching with reasonable care and skill. If something goes wrong because of us, our
            responsibility is limited to the amount you paid for the session concerned. Nothing in these terms limits
            our responsibility for anything the law does not allow us to limit, such as death or injury caused by our
            negligence, or fraud, and these terms do not affect your legal rights as a consumer.
          </p>
        ),
      },
      {
        id: "law",
        heading: "Changes, disputes and the law",
        body: (
          <>
            <p>
              We may update these terms. The version on this page when you book applies to that booking. If you have a
              complaint, please email <Email /> first and we will try to resolve it quickly.
            </p>
            <p>
              These terms are governed by the laws of <ToConfirm>England and Wales, or Kenya</ToConfirm>. If you live
              elsewhere, you may also have the protection of your local consumer law.
            </p>
          </>
        ),
      },
    ],
  },

  legal: {
    title: "Legal information",
    description: "Business details for Gathoni Mwai Coaching.",
    icon: Scale,
    draft: true,
    lastUpdated: <ToConfirm>date this page is published</ToConfirm>,
    sections: [
      {
        id: "business",
        heading: "Business details",
        body: (
          <ul>
            <li><strong>Business:</strong> Gathoni Mwai Coaching ({BUSINESS})</li>
            <li><strong>Owner:</strong> Gathoni Mwai</li>
            <li><strong>Business type:</strong> <ToConfirm>sole trader, or company name and registration number</ToConfirm></li>
            <li><strong>Address:</strong> <ToConfirm>postal address</ToConfirm></li>
            <li><strong>Email:</strong> <Email /></li>
            <li><strong>VAT / tax number:</strong> <ToConfirm>if registered</ToConfirm></li>
          </ul>
        ),
      },
      {
        id: "data-protection",
        heading: "Data protection",
        body: (
          <>
            <ul>
              <li>
                <strong>UK Information Commissioner&apos;s Office registration:</strong>{" "}
                <ToConfirm>ICO registration number, if registered</ToConfirm>
              </li>
              <li>
                <strong>Kenya Office of the Data Protection Commissioner:</strong>{" "}
                <ToConfirm>registration number, if registered</ToConfirm>
              </li>
            </ul>
            <p>
              See our <L href="/legal/privacy">privacy policy</L> and <L href="/legal/cookies">cookie policy</L> for
              how we handle personal information.
            </p>
          </>
        ),
      },
      {
        id: "other",
        heading: "Payments and hosting",
        body: (
          <p>
            Card payments are processed by Stripe. The website is hosted by Vercel. Our full{" "}
            <L href="/legal/terms">terms of service</L> apply to all bookings.
          </p>
        ),
      },
    ],
  },
};
