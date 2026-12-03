import {createContext,useCallback,useContext,useEffect,useMemo,useState,type ReactNode} from "react";

export type CalculatorSettings={reports:number;hours:number;hourlyRate:number};
export type SavedReport={id:string;name:string;createdAt:string;rows:number;columns:number;missing:number;duplicates:number;outliers:number;summary:string;metrics?:{field:string;sum:number;average:number;min:number;max:number}};
export type AccountProfile={id:string;name:string;email:string;plan:string;settings:CalculatorSettings;reports:SavedReport[];isDemo:boolean};
type StoredAccount=AccountProfile&{salt:string;passwordHash:string};
type AuthContextValue={user:AccountProfile|null;ready:boolean;register:(name:string,email:string,password:string)=>Promise<void>;login:(email:string,password:string)=>Promise<void>;loginDemo:()=>void;logout:()=>void;updateSettings:(settings:CalculatorSettings)=>void;saveReport:(report:Omit<SavedReport,"id"|"createdAt">)=>void;removeReport:(id:string)=>void};
const USERS_KEY="swiftreport.auth.users.v1",SESSION_KEY="swiftreport.auth.session.v1";
const AuthContext=createContext<AuthContextValue|null>(null);
function readUsers():StoredAccount[]{try{const value=JSON.parse(localStorage.getItem(USERS_KEY)||"[]");return Array.isArray(value)?value:[]}catch{return []}}
function writeUsers(users:StoredAccount[]){localStorage.setItem(USERS_KEY,JSON.stringify(users))}
function profile(account:StoredAccount):AccountProfile{const {salt,passwordHash,...safe}=account;return safe}
async function hashPassword(password:string,salt:string){if(!globalThis.crypto?.subtle)throw new Error("CRYPTO_UNAVAILABLE");const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode(salt),iterations:120000,hash:"SHA-256"},key,256);return Array.from(new Uint8Array(bits)).map(v=>v.toString(16).padStart(2,"0")).join("")}
function makeId(){return globalThis.crypto?.randomUUID?.()||String(Date.now())+"-"+Math.random().toString(36).slice(2)}
function persistAccount(account:StoredAccount){const users=readUsers(),index=users.findIndex(x=>x.id===account.id);if(index>=0)users[index]=account;else users.push(account);writeUsers(users)}
export function AuthProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<AccountProfile|null>(null),[ready,setReady]=useState(false);
 useEffect(()=>{try{const id=localStorage.getItem(SESSION_KEY);if(id){const account=readUsers().find(x=>x.id===id);if(account)setUser(profile(account));else localStorage.removeItem(SESSION_KEY)}}catch{}setReady(true)},[]);
 const register=useCallback(async(name:string,email:string,password:string)=>{const normalized=email.trim().toLowerCase();if(readUsers().some(x=>x.email===normalized))throw new Error("EMAIL_EXISTS");const salt=makeId(),passwordHash=await hashPassword(password,salt);const account:StoredAccount={id:makeId(),name:name.trim(),email:normalized,plan:"Starter",settings:{reports:12,hours:5,hourlyRate:32},reports:[],isDemo:false,salt,passwordHash};persistAccount(account);localStorage.setItem(SESSION_KEY,account.id);setUser(profile(account))},[]);
 const login=useCallback(async(email:string,password:string)=>{const normalized=email.trim().toLowerCase(),account=readUsers().find(x=>x.email===normalized);if(!account)throw new Error("INVALID_CREDENTIALS");const candidate=await hashPassword(password,account.salt);if(candidate!==account.passwordHash)throw new Error("INVALID_CREDENTIALS");localStorage.setItem(SESSION_KEY,account.id);setUser(profile(account))},[]);
 const loginDemo=useCallback(()=>{const email="demo@swiftreport.local";let account=readUsers().find(x=>x.email===email);if(!account){const salt=makeId();account={id:makeId(),name:"SwiftReport Demo",email,plan:"Business · Demo",settings:{reports:24,hours:4,hourlyRate:45},reports:[],isDemo:true,salt,passwordHash:""};persistAccount(account)}localStorage.setItem(SESSION_KEY,account.id);setUser(profile(account))},[]);
 const logout=useCallback(()=>{try{localStorage.removeItem(SESSION_KEY)}catch{}setUser(null)},[]);
 const updateSettings=useCallback((settings:CalculatorSettings)=>{if(!user)return;const account=readUsers().find(x=>x.id===user.id);if(!account)return;const updated={...account,settings};persistAccount(updated);setUser(profile(updated))},[user]);
 const saveReport=useCallback((report:Omit<SavedReport,"id"|"createdAt">)=>{if(!user)return;const account=readUsers().find(x=>x.id===user.id);if(!account)return;const updated={...account,reports:[{...report,id:makeId(),createdAt:new Date().toISOString()},...account.reports].slice(0,30)};persistAccount(updated);setUser(profile(updated))},[user]);
 const removeReport=useCallback((id:string)=>{if(!user)return;const account=readUsers().find(x=>x.id===user.id);if(!account)return;const updated={...account,reports:account.reports.filter(x=>x.id!==id)};persistAccount(updated);setUser(profile(updated))},[user]);
 const value=useMemo(()=>({user,ready,register,login,loginDemo,logout,updateSettings,saveReport,removeReport}),[user,ready,register,login,loginDemo,logout,updateSettings,saveReport,removeReport]);
 return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error("useAuth must be used within AuthProvider");return value}
