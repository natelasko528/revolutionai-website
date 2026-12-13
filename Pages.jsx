import React from 'react';
import RevolutionAILanding, { Quote } from './RevolutionAI-LandingPage.jsx';
import PrivacyPolicy from './PrivacyPolicy.jsx';
import TermsOfService from './TermsOfService.jsx';

export const pages = {
  '/': [RevolutionAILanding, 'AI Receptionist & Missed Call Text Back | RevolutionAI', 'RevolutionAI answers calls, follows up on leads and books appointments for home service businesses. Hear a sample call and get a free custom quote.'],
  '/quote': [Quote, 'Get a Free Custom Quote | RevolutionAI', 'Request a free 30-minute review of your lead follow-up and a custom quote for your home service business.'],
  '/privacy': [PrivacyPolicy, 'Privacy Policy | RevolutionAI', 'How RevolutionAI handles information and communications, including SMS messages.'],
  '/terms': [TermsOfService, 'Terms of Service | RevolutionAI', 'Terms of service for RevolutionAI and details about messaging, consent, and opting out.']
};

export function Page({ path }) {
  const [Component] = pages[path] || pages['/'];
  return <Component/>;
}
