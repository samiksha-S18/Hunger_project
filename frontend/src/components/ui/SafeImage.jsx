import { useEffect, useState } from "react";

export default function SafeImage({ src, fallback, alt = "", className = "", onError, ...props }) {
  const [currentSrc, setCurrentSrc] = useState(src || fallback);

  useEffect(() => {
    setCurrentSrc(src || fallback);
  }, [src, fallback]);

  const handleError = (event) => {
    if (currentSrc !== fallback) {
      setCurrentSrc(fallback);
    }
    if (typeof onError === "function") {
      onError(event);
    }
  };

  return <img src={currentSrc} alt={alt} className={className} onError={handleError} {...props} />;
}
