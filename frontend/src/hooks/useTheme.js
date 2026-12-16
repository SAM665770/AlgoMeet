import { useEffect, useState } from "react";

const THEME_EVENT = "themechange";

const readTheme = () => localStorage.getItem("theme") || "dark";

// ? every component that calls useTheme() has its own state, so a toggle in the
// ? Navbar announces the new theme with an event and the others (e.g. the code
// ? editor) follow it
export const useTheme = () => {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const sync = () => setTheme(readTheme());
    window.addEventListener(THEME_EVENT, sync);
    return () => window.removeEventListener(THEME_EVENT, sync);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    setTheme(next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return { theme, toggleTheme };
};
