import { useTheme } from "../../hooks/useTheme";

export default function ThemeToggle() {
  const themeContext = useTheme();
  return <button onClick={themeContext?.toggleTheme}>Theme</button>;
}
