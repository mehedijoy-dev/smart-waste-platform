import Link from "next/link";
import RequestPickupButton from "./RequestPickupButton";

function Bin({ x, color, lid }: { x: number; color: string; lid: string }) {
  return (
    <g transform={`translate(${x} 150)`}>
      <rect x="0" y="30" width="110" height="170" rx="14" fill={color} />
      <rect x="-8" y="12" width="126" height="26" rx="9" fill={lid} />
      <rect x="38" y="0" width="34" height="14" rx="6" fill={lid} />
      <circle
        cx="55"
        cy="115"
        r="26"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeDasharray="34 12"
      />
      <path d="M73 96 l12 4 -6 11z" fill="#fff" />
      <circle cx="20" cy="206" r="9" fill="#0f2557" />
      <circle cx="90" cy="206" r="9" fill="#0f2557" />
    </g>
  );
}

function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 480 400"
      className="h-auto w-full"
      role="img"
      aria-label="Recycling bins"
    >
      <circle cx="240" cy="200" r="185" fill="#dbeafe" />
      <circle cx="240" cy="200" r="130" fill="#bfdbfe" />
      <circle cx="392" cy="66" r="26" fill="#facc15" />
      <path
        d="M60 90 q10-22 36-14 q8-20 34-8 q22-6 28 16 q16 4 12 22 h-118z"
        fill="#fff"
        opacity="0.9"
      />
      <Bin x={38} color="#1d4ed8" lid="#1e3a8a" />
      <Bin x={186} color="#16a34a" lid="#166534" />
      <Bin x={334} color="#f59e0b" lid="#b45309" />
      <rect
        x="10"
        y="362"
        width="460"
        height="10"
        rx="5"
        fill="#0f2557"
        opacity="0.15"
      />
    </svg>
  );
}

export default function HeroSection() {
  return (
    <section className="bg-gradient-to-br from-base-200 via-base-100 to-base-200">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="badge badge-primary badge-outline mb-4">
            Smart waste collection
          </span>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
            Waste pickup made simple. A cleaner city for everyone.
          </h1>
          <p className="mt-5 max-w-xl text-lg opacity-75">
            Request a pickup from home, track it step by step, pay online and
            see exactly how much of your waste was recycled.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <RequestPickupButton className="btn btn-primary btn-lg" />
            <Link href="/services" className="btn btn-outline btn-lg">
              Explore Services
            </Link>
          </div>
        </div>
        <div className="mx-auto w-full max-w-lg">
          <HeroIllustration />
        </div>
      </div>
    </section>
  );
}
