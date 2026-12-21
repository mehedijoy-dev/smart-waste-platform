import type { Metadata } from "next";
import LegalPage from "@/components/public/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy | EcoCollect" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      sections={[
        {
          heading: "Information we collect",
          body: "We collect the details you give us when you register and request a pickup: your name, email address, phone number, pickup address and the waste details you submit.",
        },
        {
          heading: "How we use it",
          body: "We use your information to approve and schedule pickups, contact you about your requests, calculate fees, process payments and record recycling results.",
        },
        {
          heading: "Payments",
          body: "Card payments are handled by our payment provider on its own secure page. We never see or store your full card number.",
        },
        {
          heading: "Sharing",
          body: "Your name, address and phone number are shared only with the operator assigned to your request. We do not sell your personal information.",
        },
        {
          heading: "Your choices",
          body: "You can update your profile at any time. To delete your account or data, contact us using the details in the footer.",
        },
        {
          heading: "Contact",
          body: "Questions about this policy? Email support@ecocollect.com.",
        },
      ]}
    />
  );
}
