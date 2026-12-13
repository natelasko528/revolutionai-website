import React from "react";
import { Header, Footer } from "./RevolutionAI-LandingPage.jsx";

export default function PrivacyPolicy() {
  return <div className="legal">
    <Header back/>
    <main id="main" className="shell">
      <h1 className="text-3xl sm:text-4xl font-bold">Privacy Policy</h1>
              <p className="text-sm mt-1">Last updated December 13, 2026</p>
            <div className="space-y-8 mt-10 leading-relaxed">
            <p>
              RevolutionAI ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our website, services, or communicate with us via SMS, email, or other channels. It is designed to meet applicable U.S. and international standards, including those related to application-to-person (A2P) messaging and general web privacy practices.
            </p>

            <section>
              <h2 className="text-xl font-semibold mb-3">1. What Information We Collect</h2>
              <p className="mb-2">We may collect the following categories of information:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong>Contact information:</strong> Name, email address, phone number, business name, and mailing address when you submit forms, request a demo, or contact us.</li>
                <li><strong>AI assistant</strong> — When you use Katie, we process your messages or audio to respond. RevolutionAI uses HighLevel for AI text and voice chat. If you use device speech features, your browser or device provider may also process audio. Please use examples and leave out personal details, passwords and payment information.</li>
                <li><strong>Communication data:</strong> Records of SMS messages, emails, and other communications you have with us or that are processed through our systems on behalf of our clients.</li>
                <li><strong>Usage and technical data:</strong> IP address, browser type, device type, pages visited, and similar data when you use our website.</li>
                <li><strong>Business and lead data:</strong> Information you or our clients provide about leads, appointments, and business workflows when using our automation services.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">2. How We Use Your Data</h2>
              <p className="mb-2">We use the information we collect to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Provide, operate, and improve our automation and lead-response services.</li>
                <li>Send you service-related communications, including SMS and email, in accordance with your consent and preferences.</li>
                <li>Respond to your inquiries and provide customer support.</li>
                <li>Send marketing and promotional communications only where you have given prior express consent (e.g., opted in).</li>
                <li>Analyze usage to improve our website and services.</li>
                <li>Comply with legal obligations and protect our rights.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">3. SMS Opt-In Details (A2P / TCPA)</h2>
              <p className="mb-2">When you opt in to receive SMS messages from us or from businesses using our platform:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>You provide your mobile number and consent to receive recurring automated and/or marketing text messages at that number.</li>
                <li>Message frequency varies (e.g., appointment reminders, follow-ups, and promotional messages as disclosed at opt-in).</li>
                <li>Consent is not required as a condition of purchasing any goods or services. You may opt out at any time by replying STOP, UNSUBSCRIBE, or CANCEL, or by contacting us.</li>
                <li>We and our clients maintain documented, verifiable consent for each number to which we send marketing or promotional SMS, consistent with TCPA and CTIA guidelines.</li>
                <li>For help at any time, reply HELP to any message or contact us using the information in our <a href="/terms" className="underline">Terms of Service</a>.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">4. Cookies and Tracking Practices</h2>
              <p className="mb-2">We use cookies and similar technologies to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Remember your preferences and settings.</li>
                <li>Understand how you use our website (e.g., analytics) to improve performance.</li>
                <li>Support security and fraud prevention.</li>
              </ul>
              <p className="mt-2">
                You can control cookies through your browser settings. Disabling certain cookies may limit some website features. We do not sell your personal information to third parties for cross-context behavioral advertising. We do not share your personal information for third-party marketing purposes without your consent.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">5. Data Security and Handling</h2>
              <p>
                We implement appropriate technical and organizational measures to protect your data, including encryption in transit and at rest where applicable, access controls, and secure hosting. We retain your information only as long as necessary to provide our services, comply with law, or resolve disputes. When data is no longer needed, we securely delete or anonymize it.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">6. Your Rights (Including CCPA & GDPR)</h2>
              <p className="mb-2">Depending on your location, you may have the right to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Access and receive a copy of the personal data we hold about you.</li>
                <li>Correct or update inaccurate data.</li>
                <li>Request deletion of your personal data.</li>
                <li>Opt out of marketing (including SMS and email) at any time via STOP/unsubscribe or by contacting us.</li>
                <li>Object to or restrict certain processing.</li>
                <li>Withdraw consent where processing is based on consent.</li>
                <li>Data portability (where applicable).</li>
              </ul>
              <p className="mt-2">
                California residents: We do not sell personal information as defined under the CCPA. You may exercise your rights by contacting us. Residents of the European Economic Area may have additional rights under GDPR and may contact us or their supervisory authority.
              </p>
              <p className="mt-2">To exercise these rights, contact us using the details in the "Contact Us" section below.</p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">7. Mobile Information Sharing Statement</h2>
              <p>
                We do not share your mobile number or SMS content with third parties for their marketing purposes. We may share data with service providers who assist us in delivering SMS, hosting, analytics, or support, under strict confidentiality and data-processing agreements. We may also disclose information when required by law or to protect our rights and safety.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Contact Us</h2>
              <p>
                For privacy-related questions, to exercise your rights, or to opt out of communications, contact us at the support contact provided on our website or in our <a href="/terms" className="underline">Terms of Service</a>.
              </p>
            </section>
          </div>
    </main>
    <Footer/>
  </div>;
}
