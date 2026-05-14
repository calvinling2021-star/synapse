import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const revalidate = 600;

export async function GET(): Promise<NextResponse> {
  const body = render();
  return new NextResponse(body, {
    status: 200,
    headers: {
      "content-type": "application/javascript; charset=utf-8",
      "cache-control": "public, max-age=300, must-revalidate",
    },
  });
}

function render(): string {
  // The tracker, intentionally written by hand and kept small. Target: <3 KB
  // gzipped. No bundler, no dependencies.
  //
  // It does three things:
  //   1. Reads the `data-synapse-site` attribute off its own <script> tag.
  //      That's the site slug (or tracking_id) — the operator pastes this in.
  //   2. Sets a 30-day first-party cookie for visit de-duplication.
  //   3. Fires a visit beacon to /api/events when the page is loaded from an
  //      inbound agent-chat referrer or has an agent UTM param. Fires an
  //      activation beacon when the operator calls window.synapse('activate').
  return `(function(){
  var d=document, w=window, scr=d.currentScript;
  if(!scr){ scr=d.querySelector('script[data-synapse-site]'); }
  if(!scr) return;
  var tid=scr.getAttribute('data-synapse-site'); if(!tid) return;
  var endpoint=(scr.getAttribute('data-synapse-endpoint')||'${SITE_URL}')+'/api/events';
  var COOKIE='_synapse_v';
  function cookie(name){ var m=d.cookie.match(new RegExp('(?:^|; )'+name+'=([^;]+)')); return m?decodeURIComponent(m[1]):''; }
  function setCookie(name,val){ var e=new Date(Date.now()+30*864e5).toUTCString(); d.cookie=name+'='+encodeURIComponent(val)+'; expires='+e+'; path=/; SameSite=Lax'; }
  function hint(){
    try{
      var u=new URL(w.location.href);
      var src=(u.searchParams.get('utm_source')||u.searchParams.get('via')||'').toLowerCase();
      var ref=(d.referrer||'').toLowerCase();
      var pairs=[['chatgpt','chatgpt'],['openai','chatgpt'],['claude','claude'],['anthropic','claude'],['perplexity','perplexity'],['gemini','gemini'],['copilot','copilot']];
      for(var i=0;i<pairs.length;i++){ if(src.indexOf(pairs[i][0])>-1||ref.indexOf(pairs[i][0])>-1) return pairs[i][1]; }
      return 'unknown';
    }catch(e){ return 'unknown'; }
  }
  function send(event){
    try{
      var body=JSON.stringify({tracking_id:tid,event:event,url:w.location.href,agent_hint:hint(),referrer:d.referrer||''});
      if(navigator.sendBeacon){ navigator.sendBeacon(endpoint,new Blob([body],{type:'application/json'})); }
      else{ fetch(endpoint,{method:'POST',body:body,headers:{'content-type':'application/json'},keepalive:true,mode:'cors'}); }
    }catch(e){}
  }
  // Visit
  var visited=cookie(COOKIE);
  if(!visited){ setCookie(COOKIE,'1'); send('visit'); }
  // Public API
  w.synapse=function(action){ if(action==='activate'){ send('activation'); } };
})();`;
}
