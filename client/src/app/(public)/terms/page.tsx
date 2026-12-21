import type { Metadata } from "next";
import LegalPage from "@/components/public/LegalPage";

export const metadata: Metadata = {
  title: "Terms and Conditions | EcoCollect",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms and Conditions"
      sections={[
        {
          heading: "Using the service",
          body: "By creating an account you agree to provide correct information and to use EcoCollect only for lawful waste collection requests.",
        },
        {
          heading: "Requests and pricing",
          body: "The weight you enter is an estimate. The final fee is calculated from the actual weight recorded by the operator, using the price per kilogram shown when you made the request.",
        },
        {
          heading: "Accepted waste",
          body: "Only the waste categories listed on the platform are collected. Hazardous, medical or illegal waste is not accepted.",
        },
        {
          heading: "Cancellation",
          body: "You can cancel a request before collection starts. Once the operator starts the collection, the request can no longer be cancelled.",
        },
        {
          heading: "Payment",
          body: "A request is marked as paid only after the payment is verified with our payment provider. Failed or cancelled payments can be retried.",
        },
        {
          heading: "Changes",
          body: "We may update these terms from time to time. Continued use of the service means you accept the updated terms.",
        },
      ]}
    />
  );
}
