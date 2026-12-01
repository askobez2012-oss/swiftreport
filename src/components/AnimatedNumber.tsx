import {useEffect,useState} from "react";
export function AnimatedNumber({value,locale}:{value:number;locale:string}){
 const [shown,setShown]=useState(value);
 useEffect(()=>{
  const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce){setShown(value);return}
  let frame=0;const start=performance.now();const duration=650;
  const tick=(now:number)=>{const p=Math.min(1,(now-start)/duration);setShown(Math.round(value*(1-Math.pow(1-p,3))));if(p<1)frame=requestAnimationFrame(tick)};
  setShown(0);frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
 },[value]);
 return <>{shown.toLocaleString(locale)}</>;
}