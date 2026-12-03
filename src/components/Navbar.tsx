import {Header} from "./Header";
interface NavbarProps{onOpenDemo:()=>void;onOpenAuth:()=>void;onOpenAccount:()=>void}
export function Navbar({onOpenDemo,onOpenAuth,onOpenAccount}:NavbarProps){return <Header onRequestDemo={onOpenDemo} onOpenAuth={onOpenAuth} onOpenAccount={onOpenAccount}/>}
