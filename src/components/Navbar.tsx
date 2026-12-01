import { Header } from "./Header";

interface NavbarProps { onOpenDemo: () => void; }

export function Navbar({ onOpenDemo }: NavbarProps) {
  return <Header onRequestDemo={onOpenDemo} />;
}
