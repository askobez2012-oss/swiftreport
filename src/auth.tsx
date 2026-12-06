import {createContext,useCallback,useContext,useEffect,useMemo,useState,type ReactNode} from "react";
import {collection,deleteDoc,doc,getDoc,getDocs,limit,orderBy,query,setDoc} from "firebase/firestore";
import {GithubAuthProvider,GoogleAuthProvider,fetchSignInMethodsForEmail,linkWithCredential,onAuthStateChanged,signInWithPopup,signOut,type User as FirebaseUser} from "firebase/auth";
import {auth as firebaseAuth,db as firestore,firebaseEnabled} from "./firebase";

export type CalculatorSettings={reports:number;hours:number;hourlyRate:number};
export type SavedReport={id:string;name:string;createdAt:string;rows:number;columns:number;missing:number;duplicates:number;outliers:number;summary:string;metrics?:{field:string;sum:number;average:number;min:number;max:number}};
export type AccountProfile={id:string;name:string;email:string;plan:string;settings:CalculatorSettings;reports:SavedReport[];isDemo:boolean;isGoogle?:boolean;authProvider?:"google"|"github"};
type StoredAccount=AccountProfile&{salt:string;passwordHash:string};
export type CloudSyncStatus="local"|"syncing"|"synced"|"error";
type AuthContextValue={user:AccountProfile|null;ready:boolean;firebaseAvailable:boolean;syncStatus:CloudSyncStatus;register:(name:string,email:string,password:string)=>Promise<void>;login:(email:string,password:string)=>Promise<void>;loginDemo:()=>void;loginGoogle:()=>Promise<void>;loginGithub:()=>Promise<void>;logout:()=>void;updateSettings:(settings:CalculatorSettings)=>void;saveReport:(report:Omit<SavedReport,"id"|"createdAt">)=>void;removeReport:(id:string)=>void};
const USERS_KEY="swiftreport.auth.users.v1",SESSION_KEY="swiftreport.auth.session.v1";
const DEFAULT_SETTINGS:CalculatorSettings={reports:12,hours:5,hourlyRate:32};
const AuthContext=createContext<AuthContextValue|null>(null);
function readUsers():StoredAccount[]{try{const value=JSON.parse(localStorage.getItem(USERS_KEY)||"[]");return Array.isArray(value)?value:[]}catch{return []}}
function writeUsers(users:StoredAccount[]){try{localStorage.setItem(USERS_KEY,JSON.stringify(users))}catch{}}
function profile(account:StoredAccount):AccountProfile{const {salt,passwordHash,...safe}=account;return safe}
function stored(value:AccountProfile):StoredAccount{return{...value,salt:"",passwordHash:""}}
async function hashPassword(password:string,salt:string){if(!globalThis.crypto?.subtle)throw new Error("CRYPTO_UNAVAILABLE");const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode(salt),iterations:120000,hash:"SHA-256"},key,256);return Array.from(new Uint8Array(bits)).map(v=>v.toString(16).padStart(2,"0")).join("")}
function makeId(){return globalThis.crypto?.randomUUID?.()||String(Date.now())+"-"+Math.random().toString(36).slice(2)}
function persistAccount(account:StoredAccount){const users=readUsers(),index=users.findIndex(x=>x.id===account.id);if(index>=0)users[index]=account;else users.push(account);writeUsers(users)}
function readSettings(value:unknown):CalculatorSettings{if(!value||typeof value!=="object")return DEFAULT_SETTINGS;const v=value as Partial<CalculatorSettings>;return{reports:Number.isFinite(v.reports)?Math.min(100,Math.max(1,Number(v.reports))):DEFAULT_SETTINGS.reports,hours:Number.isFinite(v.hours)?Math.min(20,Math.max(1,Number(v.hours))):DEFAULT_SETTINGS.hours,hourlyRate:Number.isFinite(v.hourlyRate)?Math.min(150,Math.max(10,Number(v.hourlyRate))):DEFAULT_SETTINGS.hourlyRate}}
function readReport(id:string,value:Record<string,unknown>):SavedReport{return{id,name:String(value.name||"CSV analysis"),createdAt:String(value.createdAt||new Date().toISOString()),rows:Number(value.rows)||0,columns:Number(value.columns)||0,missing:Number(value.missing)||0,duplicates:Number(value.duplicates)||0,outliers:Number(value.outliers)||0,summary:String(value.summary||""),metrics:value.metrics&&typeof value.metrics==="object"?value.metrics as SavedReport["metrics"]:undefined}}
async function loadCloudProfile(user:FirebaseUser,cached:AccountProfile|null,onStatus:(s:CloudSyncStatus)=>void):Promise<AccountProfile>{
 const db=firestore;if(!db)throw new Error("FIRESTORE_UNAVAILABLE");
 onStatus("syncing");
 const [userSnap,settingsSnap,reportsSnap]=await Promise.all([
  getDoc(doc(db,"users",user.uid)),
  getDoc(doc(db,"users",user.uid,"settings","calculator")),
  getDocs(query(collection(db,"users",user.uid,"csvAnalyses"),orderBy("createdAt","desc"),limit(30)))
 ]);
 const data=userSnap.data()||{},reports=reportsSnap.docs.map(item=>readReport(item.id,item.data())).slice(0,30);
 const authProvider=user.providerData.some(item=>item.providerId==="github.com")?"github":"google";
 const result:AccountProfile={id:user.uid,name:user.displayName||String(data.name||cached?.name||user.email?.split("@")[0]||(authProvider==="github"?"GitHub user":"Google user")),email:user.email||cached?.email||"",plan:String(data.plan||"Starter"),settings:settingsSnap.exists()?readSettings(settingsSnap.data()):cached?.settings||DEFAULT_SETTINGS,reports:reports.length?reports:cached?.reports||[],isDemo:false,isGoogle:true,authProvider};
 persistAccount(stored(result));
 await setDoc(doc(db,"users",user.uid),{name:result.name,email:result.email,provider:authProvider,updatedAt:new Date().toISOString()},{merge:true});
 if(!settingsSnap.exists())await setDoc(doc(db,"users",user.uid,"settings","calculator"),result.settings,{merge:true});
 if(reports.length===0&&result.reports.length)await Promise.all(result.reports.slice(0,30).map(item=>setDoc(doc(db,"users",user.uid,"csvAnalyses",item.id),item,{merge:true})));
 onStatus("synced");return result;
}
export function AuthProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<AccountProfile|null>(null),[ready,setReady]=useState(false),[syncStatus,setSyncStatus]=useState<CloudSyncStatus>(firebaseEnabled?"syncing":"local");
 useEffect(()=>{
  try{const id=localStorage.getItem(SESSION_KEY);if(id){const account=readUsers().find(x=>x.id===id);if(account)setUser(profile(account));else localStorage.removeItem(SESSION_KEY)}}catch{}
  if(!firebaseAuth||!firestore){setReady(true);setSyncStatus("local");return}
  const unsubscribe=onAuthStateChanged(firebaseAuth,async firebaseUser=>{
   if(!firebaseUser){setUser(current=>current?.isGoogle?null:current);setReady(true);setSyncStatus("local");return}
   const cached=readUsers().find(x=>x.id===firebaseUser.uid),local=cached?profile(cached):null;
   if(local)setUser(local);
   try{setUser(await loadCloudProfile(firebaseUser,local,setSyncStatus))}
   catch(error){console.warn("SwiftReport Firestore sync unavailable:",error);setSyncStatus("error");setUser(local||{id:firebaseUser.uid,name:firebaseUser.displayName||(firebaseUser.providerData.some(item=>item.providerId==="github.com")?"GitHub user":"Google user"),email:firebaseUser.email||"",plan:"Starter",settings:DEFAULT_SETTINGS,reports:[],isDemo:false,isGoogle:true,authProvider:firebaseUser.providerData.some(item=>item.providerId==="github.com")?"github":"google"})}
   setReady(true);
  });
  return unsubscribe;
 },[]);
 const register=useCallback(async(name:string,email:string,password:string)=>{const normalized=email.trim().toLowerCase();if(readUsers().some(x=>x.email===normalized))throw new Error("EMAIL_EXISTS");const salt=makeId(),passwordHash=await hashPassword(password,salt);const account:StoredAccount={id:makeId(),name:name.trim(),email:normalized,plan:"Starter",settings:DEFAULT_SETTINGS,reports:[],isDemo:false,salt,passwordHash};persistAccount(account);localStorage.setItem(SESSION_KEY,account.id);setUser(profile(account));setSyncStatus("local")},[]);
 const login=useCallback(async(email:string,password:string)=>{const normalized=email.trim().toLowerCase(),account=readUsers().find(x=>x.email===normalized);if(!account)throw new Error("INVALID_CREDENTIALS");const candidate=await hashPassword(password,account.salt);if(candidate!==account.passwordHash)throw new Error("INVALID_CREDENTIALS");localStorage.setItem(SESSION_KEY,account.id);setUser(profile(account));setSyncStatus("local")},[]);
 const loginDemo=useCallback(()=>{const email="demo@swiftreport.local";let account=readUsers().find(x=>x.email===email);if(!account){const salt=makeId();account={id:makeId(),name:"SwiftReport Demo",email,plan:"Business · Demo",settings:{reports:24,hours:4,hourlyRate:45},reports:[],isDemo:true,salt,passwordHash:""};persistAccount(account)}localStorage.setItem(SESSION_KEY,account.id);setUser(profile(account));setSyncStatus("local")},[]);
 const loginGoogle=useCallback(async()=>{if(!firebaseAuth)throw new Error("FIREBASE_NOT_CONFIGURED");const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:"select_account"});await signInWithPopup(firebaseAuth,provider)},[]);
 const loginGithub=useCallback(async()=>{
  if(!firebaseAuth)throw new Error("FIREBASE_NOT_CONFIGURED");
  const provider=new GithubAuthProvider();
  provider.addScope("read:user");
  provider.addScope("user:email");
  try{
   await signInWithPopup(firebaseAuth,provider);
  }catch(error){
   const authError=error as {code?:string;message?:string;customData?:{email?:string}};
   if(authError.code==="auth/account-exists-with-different-credential"){
    const pendingCredential=GithubAuthProvider.credentialFromError(error as Parameters<typeof GithubAuthProvider.credentialFromError>[0]);
    const email=authError.customData?.email;
    if(email){
     const methods=await fetchSignInMethodsForEmail(firebaseAuth,email);
     if(methods.includes("google.com")&&pendingCredential){
      const googleProvider=new GoogleAuthProvider();
      googleProvider.setCustomParameters({login_hint:email});
      const result=await signInWithPopup(firebaseAuth,googleProvider);
      await linkWithCredential(result.user,pendingCredential);
      return;
     }
    }
   }
   throw error;
  }
 },[]);
 const logout=useCallback(()=>{try{localStorage.removeItem(SESSION_KEY)}catch{}setUser(null);setSyncStatus("local");if(firebaseAuth)void signOut(firebaseAuth).catch(error=>console.warn("Firebase sign-out failed:",error))},[]);
 const updateSettings=useCallback((settings:CalculatorSettings)=>{if(!user)return;const account=readUsers().find(x=>x.id===user.id)||stored(user),updated={...account,settings};persistAccount(updated);setUser(profile(updated));if(user.isGoogle&&firestore){setSyncStatus("syncing");void setDoc(doc(firestore,"users",user.id,"settings","calculator"),settings,{merge:true}).then(()=>setSyncStatus("synced")).catch(error=>{console.warn("Calculator settings sync failed:",error);setSyncStatus("error")})}},[user]);
 const saveReport=useCallback((report:Omit<SavedReport,"id"|"createdAt">)=>{if(!user)return;const db=firestore;const account=readUsers().find(x=>x.id===user.id)||stored(user),entry:SavedReport={...report,id:makeId(),createdAt:new Date().toISOString()},updated={...account,reports:[entry,...account.reports].slice(0,30)};persistAccount(updated);setUser(profile(updated));if(user.isGoogle&&db){setSyncStatus("syncing");void setDoc(doc(db,"users",user.id,"csvAnalyses",entry.id),entry).then(async()=>{const recent=await getDocs(query(collection(db,"users",user.id,"csvAnalyses"),orderBy("createdAt","desc"),limit(31)));await Promise.all(recent.docs.slice(30).map(item=>deleteDoc(item.ref)));setSyncStatus("synced")}).catch(error=>{console.warn("CSV history sync failed:",error);setSyncStatus("error")})}},[user]);
 const removeReport=useCallback((id:string)=>{if(!user)return;const account=readUsers().find(x=>x.id===user.id)||stored(user),updated={...account,reports:account.reports.filter(x=>x.id!==id)};persistAccount(updated);setUser(profile(updated));if(user.isGoogle&&firestore)void deleteDoc(doc(firestore,"users",user.id,"csvAnalyses",id)).then(()=>setSyncStatus("synced")).catch(error=>{console.warn("CSV history delete failed:",error);setSyncStatus("error")})},[user]);
 const value=useMemo(()=>({user,ready,firebaseAvailable:firebaseEnabled,syncStatus,register,login,loginDemo,loginGoogle,loginGithub,logout,updateSettings,saveReport,removeReport}),[user,ready,syncStatus,register,login,loginDemo,loginGoogle,loginGithub,logout,updateSettings,saveReport,removeReport]);
 return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error("useAuth must be used within AuthProvider");return value}
