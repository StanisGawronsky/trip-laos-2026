import { useState, type ImgHTMLAttributes } from "react";

interface Props extends ImgHTMLAttributes<HTMLImageElement> {
  fallbacks?: string[];
}

/** Wikimedia and hotlinked images load reliably with no-referrer. */
export function TripImage({ src, fallbacks = [], onError, ...rest }: Props) {
  const candidates = [src, ...fallbacks].filter(Boolean) as string[];
  const [index, setIndex] = useState(0);
  const current = candidates[index] ?? "";

  return (
    <img
      {...rest}
      src={current}
      referrerPolicy="no-referrer"
      onError={(e) => {
        if (index + 1 < candidates.length) {
          setIndex((i) => i + 1);
        } else {
          onError?.(e);
        }
      }}
    />
  );
}
