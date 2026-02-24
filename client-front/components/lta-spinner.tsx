import Image from "next/image";

interface LtaSpinnerProps {
    size?: "sm" | "md" | "lg";
    message?: string;
    fullScreen?: boolean;
}

/**
 * LTA branded loading spinner using the LTA logo with a pulse animation.
 * - size="sm"  → 32px logo  (for inline/button states)
 * - size="md"  → 64px logo  (default, for card/section loading)
 * - size="lg"  → 96px logo  (for full-page loaders)
 */
export default function LtaSpinner({
    size = "md",
    message,
    fullScreen = false,
}: LtaSpinnerProps) {
    const sizeMap = {
        sm: 32,
        md: 64,
        lg: 96,
    };

    const px = sizeMap[size];

    const inner = (
        <div className="flex flex-col items-center justify-center gap-3">
            <div className="relative" style={{ width: px, height: px }}>
                {/* Outer ring */}
                <span
                    className="absolute inset-0 rounded-full border-4 border-lta-purple/20 animate-ping"
                    style={{ animationDuration: "1.4s" }}
                />
                {/* Logo */}
                <Image
                    src="/logo.png"
                    alt="LTA Loading"
                    width={px}
                    height={px}
                    className="rounded-full object-contain animate-pulse"
                    style={{ animationDuration: "1s" }}
                    priority
                />
            </div>
            {message && (
                <p className="text-sm font-medium text-muted-foreground animate-pulse">
                    {message}
                </p>
            )}
        </div>
    );

    if (fullScreen) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                {inner}
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center w-full py-8">{inner}</div>
    );
}
