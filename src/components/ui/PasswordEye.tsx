import { Eye, EyeOff } from "lucide-react";

/** Show / hide button for a password box. Place it inside the box's `relative` wrapper. */
export function PasswordEye({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  const Icon = shown ? EyeOff : Eye;
  return (
    <button
      type="button"
      // Keep the cursor in the password box when the eye is clicked.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onToggle}
      aria-label={shown ? "Hide password" : "Show password"}
      aria-pressed={shown}
      className="absolute inset-y-0 right-0 z-10 w-10 flex items-center justify-center rounded-r-xl text-[#9E8B7C] hover:text-[#2B170B] focus-visible:outline-2 focus-visible:outline-[#C2410C] cursor-pointer"
    >
      <Icon className="w-4 h-4" aria-hidden />
    </button>
  );
}
