"use client";

type Props = {
  label: string;
  message: string;
  className?: string;
  ariaLabel?: string;
};

export function ConfirmSubmitButton({ label, message, className, ariaLabel }: Props) {
  return (
    <button
      type="submit"
      aria-label={ariaLabel}
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {label}
    </button>
  );
}
