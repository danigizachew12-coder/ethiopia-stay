import Link from "next/link";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "default" | "light";
}

const sizes = {
  sm: { icon: "h-8 w-8", text: "text-lg" },
  md: { icon: "h-9 w-9", text: "text-xl" },
  lg: { icon: "h-11 w-11", text: "text-2xl" },
};

export default function Logo({ size = "md", variant = "default" }: LogoProps) {
  const s = sizes[size];
  const textColor = variant === "light" ? "text-white" : "text-gray-900";

  return (
    <Link href="/" className="group flex items-center gap-2.5">
      <div
        className={`${s.icon} relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-md transition-transform group-hover:scale-105`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-ethiopia-green via-ethiopia-yellow to-ethiopia-red" />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="relative h-[55%] w-[55%] text-white"
          aria-hidden="true"
        >
          <path
            d="M3 12L12 4L21 12V20C21 20.5523 20.5523 21 20 21H15V15H9V21H4C3.44772 21 3 20.5523 3 20V12Z"
            fill="currentColor"
            fillOpacity="0.95"
          />
        </svg>
      </div>
      <div className={`${s.text} font-bold tracking-tight ${textColor}`}>
        <span className={variant === "light" ? "text-white" : "text-ethiopia-green"}>
          Ethiopia
        </span>{" "}
        <span className={variant === "light" ? "text-ethiopia-yellow" : "text-ethiopia-red"}>
          Stay
        </span>
      </div>
    </Link>
  );
}
