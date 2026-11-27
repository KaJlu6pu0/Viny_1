import { useEffect, useRef, useState } from "react";

export default function useLocalStorage(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const storedValue = window.localStorage.getItem(key);
      return {
        value: storedValue === null ? initialValue : JSON.parse(storedValue),
        error: "",
      };
    } catch (error) {
      console.error(`Could not read local storage key "${key}".`, error);
      return {
        value: initialValue,
        error: "Could not read saved palettes from local storage.",
      };
    }
  });
  const hasMounted = useRef(false);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }

    try {
      window.localStorage.setItem(key, JSON.stringify(state.value));
      if (state.error) {
        setState((current) => ({ ...current, error: "" }));
      }
    } catch (error) {
      console.error(`Could not write local storage key "${key}".`, error);
      setState((current) => ({
        ...current,
        error: "Could not save changes. Check access to local storage.",
      }));
    }
  }, [key, state.error, state.value]);

  function setValue(valueOrUpdater) {
    setState((current) => ({
      value:
        typeof valueOrUpdater === "function"
          ? valueOrUpdater(current.value)
          : valueOrUpdater,
      error: "",
    }));
  }

  return [state.value, setValue, state.error];
}
