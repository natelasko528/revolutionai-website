import React from 'react';
import RevolutionAILanding, { Quote, Book } from './RevolutionAI-LandingPage.jsx';
import PrivacyPolicy from './PrivacyPolicy.jsx';
import TermsOfService from './TermsOfService.jsx';

export const pages = {
  '/': [RevolutionAILanding, 'Google Reviews & AI Receptionist for Home Services | RevolutionAI', 'See how RevolutionAI answers calls, books appointments and requests honest Google reviews after the job. Try six trade examples and request a free demo.'],
  '/book': [Book, 'Request a Free 30-Minute Demo | RevolutionAI', 'Choose a preferred time for a personal demo of Google review requests, AI phone answering and appointment booking for your business.'],
  '/quote': [Quote, 'Get a Free Custom Quote | RevolutionAI', 'Request a free 30-minute review of your lead follow-up and a custom quote for your home service business.'],
  '/privacy': [PrivacyPolicy, 'Privacy Policy | RevolutionAI', 'How RevolutionAI handles information and communications, including SMS messages.'],
  '/terms': [TermsOfService, 'Terms of Service | RevolutionAI', 'Terms of service for RevolutionAI and details about messaging, consent, and opting out.']
};

export function Page({ path }) {
  const [Component] = pages[path] || pages['/'];
  return <Component/>;
}
