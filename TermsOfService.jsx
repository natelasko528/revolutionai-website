import React from "react";
import { Header, Footer } from "./RevolutionAI-LandingPage.jsx";

export default function TermsOfService() {
  return <div className="legal">
    <Header back/>
    <main id="main" className="shell">
      <h1 className="text-3xl sm:text-4xl font-bold">Terms of Service</h1>
              <p className="text-sm mt-1">Last updated: February 2025</p>
            <div className="space-y-8 mt-10 leading-relaxed">
            <p>
              Welcome to RevolutionAI. By using our website or services, you agree to these Terms of Service. Please read them carefully. These terms include required disclosures for application-to-person (A2P) messaging and general use of our site and services.
            </p>

            <section>
              <h2 className="text-xl font-semibold mb-3">1. Description of SMS Use Cases</h2>
              <p className="mb-2">Our services may include sending and receiving SMS (text) and MMS messages on behalf of our business clients. Messages may be used for:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong>Transactional:</strong> Lead response, appointment reminders and confirmations, and notifications related to your requests or account.</li>
                <li><strong>Conversational:</strong> Two-way communication when you initiate contact and we or our clients respond.</li>
                <li><strong>Marketing/Promotional:</strong> Only where you have given prior express written consent (e.g., opt-in). Message frequency for marketing will be disclosed at the point of opt-in.</li>
              </ul>
              <p className="mt-2">We comply with TCPA, CTIA Messaging Principles, and carrier requirements for A2P messaging. Consent is obtained and documented before sending marketing messages.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">2. Opt-Out Instructions</h2>
              <p className="mb-2">You may opt out of SMS messages at any time by:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Replying <strong>STOP</strong>, <strong>UNSUBSCRIBE</strong>, or <strong>CANCEL</strong> to any message you receive. Opt-out will be processed promptly and you will receive no further marketing or non-transactional messages unless you opt in again.</li>
                <li>Contacting us or the business that sent the message using the customer support contact information below.</li>
              </ul>
              <p className="mt-2">You may receive a one-time confirmation message after opting out. For help with messages, reply <strong>HELP</strong> or contact support.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">3. Customer Support Contact</h2>
              <p className="mb-2">For questions, opt-out requests, or support related to our services or SMS/email communications:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Visit our website at <a href="https://revolutionai.pro" className="underline">revolutionai.pro</a> and use the contact or chat options provided.</li>
                <li>Email: <a href="mailto:support@revolutionai.pro" className="underline">support@revolutionai.pro</a> (or the support email displayed on our site).</li>
                <li>Use the contact details provided in any SMS or email you receive from us or our clients.</li>
              </ul>
              <p className="mt-2">We will respond to support and opt-out requests in a timely manner.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">4. Message and Data Rate Disclosure</h2>
              <p>
                <strong>Message and data rates may apply.</strong> Standard messaging and data rates from your mobile carrier may apply to SMS and MMS messages sent to and from our services. You are responsible for any charges from your wireless provider. Check your carrier's plan for details. Consent to receive messages is not required as a condition of purchasing any goods or services.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">5. Carrier Liability Disclaimer</h2>
              <p>
                Wireless carriers (e.g., Verizon, AT&amp;T, T-Mobile, and others) are not liable for delayed or undelivered messages. We are not responsible for carrier outages, filtering, or delivery failures beyond our reasonable control. Message delivery is on a best-effort basis and is not guaranteed. Carriers may block or filter messages at their discretion.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">6. Age Restriction (18+)</h2>
              <p>
                Our services and any SMS or marketing communications are intended for users who are at least <strong>18 years of age</strong>. By using our services or providing your contact information, you represent that you are at least 18. We do not knowingly collect information from anyone under 18. If you believe we have received information from a minor, please contact us so we can delete it.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">7. Privacy Policy</h2>
              <p>
                Our collection, use, and disclosure of your information, including in connection with SMS and other communications, are described in our <a href="/privacy" className="underline">Privacy Policy</a>. By using our services, you also agree to the terms of our Privacy Policy.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">General Terms</h2>
              <p>
                We reserve the right to modify these Terms at any time. Continued use of our services after changes constitutes acceptance. Our services are provided "as is" to the extent permitted by law. For full terms governing your use of our platform (including limitations of liability and dispute resolution), please review the complete terms provided to you when you sign up for our services or contact us.
              </p>
            </section>
          </div>
    </main>
    <Footer/>
  </div>;
}
