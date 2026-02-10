import { useEffect, useState } from "react";

let isHydrated = false;

export function useHydrated() {
  const [hydrated, setHydrated] = useState(isHydrated);

  useEffect(() => {
    if (isHydrated) {
      return;
    }

    isHydrated = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHydrated(true);
  }, []);

  return hydrated;
}
