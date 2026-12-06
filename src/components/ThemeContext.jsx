import React, { createContext, useContext, useEffect, useState } from 'react';

/**
 * ThemeContext provides a boolean `dark` indicating whether the current viewport
 * should use the dark theme. The logic is simple: sections with a dark background
 * (identified by the CSS class `bg-dark-section`) trigger `dark = true`. This
 * works because each main section in the project already has a theme‑specific
 * background class.
 */
const ThemeContext = createContext({ dark: true });

export const ThemeProvider = ({ children }) => {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const updateTheme = () => {
      // Find the element at the top of the viewport
      const el = document.elementFromPoint(window.innerWidth / 2, 0);
      if (!el) return;
      const isDark = el.closest('.bg-dark-section') !== null;
      setDark(isDark);
    };
    updateTheme();
    window.addEventListener('scroll', updateTheme);
    return () => window.removeEventListener('scroll', updateTheme);
  }, []);

  return (
    <ThemeContext.Provider value={{ dark }}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
