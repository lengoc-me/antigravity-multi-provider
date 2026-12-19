#!/usr/bin/env node
import{execFileSync as ve}from"node:child_process";import re from"node:fs";import Lr from"node:os";import z from"node:path";import{fileURLToPath as tn}from"node:url";import{isDeepStrictEqual as lo}from"node:util";import fe from"node:fs";import Ar from"node:os";import Ee from"node:path";import{randomUUID as Er}from"node:crypto";import Hn from"node:crypto";var wt="amp_agy_session",qn="amp-studio-",ze=new Map;function Yt(){return Hn.randomBytes(32).toString("hex")}var Wn=()=>qn+Yt();function Vn(e){return ze.set(e,(ze.get(e)||0)+1),()=>{let t=ze.get(e)-1;t>0?ze.set(e,t):ze.delete(e)}}function it(e){return e.startsWith(qn)||ze.has(e)}function zn(e){let t=String(e||"").trim();if(!t)return"";if(t.length<=8)return"\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";let n=t.slice(0,Math.min(4,t.indexOf("-")>0?t.indexOf("-")+1:3)),o=t.slice(-4);return`${n}\u2022\u2022\u2022\u2022${o}`}function xt(e,t){if(typeof e!="string"||typeof t!="string")return!1;let n=Buffer.from(e,"utf8"),o=Buffer.from(t,"utf8");return n.length===0||n.length!==o.length?!1:Hn.timingSafeEqual(n,o)}function wr(e){let t={};if(!e||typeof e!="string")return t;for(let n of e.split(";")){let o=n.indexOf("=");if(o<=0)continue;let s=n.slice(0,o).trim(),r=n.slice(o+1).trim();if(s)try{t[s]=decodeURIComponent(r)}catch{t[s]=r}}return t}function Jn(e){return`${wt}=${encodeURIComponent(e)}; HttpOnly; SameSite=Strict; Path=/`}function St(e,t,n={}){let o=n.port?String(n.port):null,s=String(e.headers?.host||"").trim().toLowerCase();if(s){let g=o?new Set([`127.0.0.1:${o}`,`localhost:${o}`,`[::1]:${o}`]):null;if(!(g?g.has(s):/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(s)))return{ok:!1,status:403,reason:"Invalid Host header (loopback required)"}}let r=String(e.headers?.origin||"").trim().toLowerCase();if(r){let g=!1;try{let p=new URL(r);g=p.protocol==="http:"&&(p.hostname==="127.0.0.1"||p.hostname==="localhost"||p.hostname==="[::1]")&&(!o||p.port===o)}catch{g=!1}if(!g)return{ok:!1,status:403,reason:"Cross-origin request forbidden"}}let i=String(e.headers?.["x-amp-token"]||"").trim(),a=String(e.headers?.authorization||"").trim(),l=a.toLowerCase().startsWith("bearer ")?a.slice(7).trim():"",c=wr(e.headers?.cookie||""),d=String(c[wt]||"").trim(),m="";if(n.allowQueryToken)try{let g=new URL(e.url||"/","http://127.0.0.1");m=String(g.searchParams.get("token")||"").trim()}catch{m=""}let y=i||l||d||m;return!y||!xt(y,t)?{ok:!1,status:401,reason:"Missing or invalid Studio authentication token"}:{ok:!0,status:200,usedQueryToken:!!(!i&&!l&&!d&&m)}}var xr="http://127.0.0.1:18317";function pe(e){let t=typeof e=="string"&&/^http:\/\/127\.0\.0\.1:([0-9]{1,5})$/.exec(e),n=t?Number(t[1]):0;if(!n||n>65535||t[0]!==e)throw new Error("Expected a loopback HTTP URL in the form http://127.0.0.1:<port> with no path, credentials, query, or fragment.");return`http://127.0.0.1:${n}`}async function be(e={},{probeUrl:t,fetchImpl:n=fetch,timeoutMs:o=500}={}){let s=e?.routing;if(s?.autoDetectExternalRouter===!1&&!s.externalRouterUrl&&!t)return{detected:!1,url:"",reason:"disabled"};let r;try{r=pe(t||s?.externalRouterUrl||xr)}catch{return{detected:!1,url:"",reason:"invalid_url"}}try{let i=await n(`${r}/__router/api/health`,{redirect:"error",signal:AbortSignal.timeout(o)});if(!i.ok)return await i.body?.cancel(),{detected:!1,url:"",reason:"http_error"};let a=await i.json().catch(()=>null);return a?.ok!==!0||typeof a.service!="string"||!a.service.length?{detected:!1,url:"",reason:"invalid_health"}:{detected:!0,url:r,service:a.service,version:typeof a.version=="string"?a.version:"",byomEnabled:(a.byomEnabled??a.antigravityByomEnabled)===!0,nativeSplitEnabled:(a.nativeSplitEnabled??a.antigravityNativeSplitEnabled)===!0}}catch{return{detected:!1,url:"",reason:"unreachable"}}}var Sr=["low","medium","high","xhigh"],Yn=["minimal","low","medium","high","xhigh","max"],Xt=["orchestrator","executor"];function kt(e){let t=new Set,n=[];for(let o of Array.isArray(e)?e:[]){let s=String(o||"").toLowerCase().trim();!s||t.has(s)||(t.add(s),n.push(s))}return n.sort((o,s)=>{let r=Yn.indexOf(o),i=Yn.indexOf(s);return r>=0&&i>=0?r-i:r>=0?-1:i>=0?1:0})}function Qt(e){return String(e||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}function Xn(e){let t=e.match(/^(.+)-(minimal|low|medium|high|xhigh|max)$/i);return t?{id:t[1],effort:t[2].toLowerCase()}:{id:e,effort:""}}function lt(e,t){let n=String(e||"").trim().replace(/\/+$/,"");if(!n)throw new Error("Provider baseUrl is empty");let o="/"+String(t||"").trim().replace(/^\/+/,"");return/\/(v1|openai)$/i.test(n)&&o.startsWith("/v1/")?n+o.slice(3):/\/v1beta$/i.test(n)&&o.startsWith("/v1beta/")?n+o.slice(7):/\/v1$/i.test(n)&&o.startsWith("/v1beta/")?n.replace(/\/v1$/i,"")+o:n+o}function Ne(e){let t=typeof e=="string"?{id:e}:e||{};if(t.reasoning===!1||t.supports_reasoning===!1||t.reasoning_type==="none"||t.reasoningType==="none")return{reasoningType:"none",effortLevels:[],defaultEffort:"medium"};let n=t.effortLevels||t.effort_levels||t.reasoning_efforts||t.supported_effort_levels||t.capabilities?.effort_levels;if(Array.isArray(n)&&n.length>0){let o=kt(n);if(o.length>0)return{reasoningType:"effort",effortLevels:o,defaultEffort:t.defaultEffort||t.default_effort||(o.includes("high")?"high":o[0])}}return{reasoningType:"effort",effortLevels:[...Sr],defaultEffort:t.defaultEffort||"high"}}function Ue(e){let t=typeof e=="string"?{id:e}:e||{},n=String(t.id||"").trim().toLowerCase(),o=Number(t.inputTokenLimit||t.contextWindow||t.context_window||t.context_length||t.max_context_length||t.max_input_tokens||t.top_provider?.context_length||t.runtime?.max_input_tokens||0),s=Number(t.autoCompactLimit||t.auto_compact_token_limit||t.runtime?.auto_compact_token_limit||0),r=Number(t.outputTokenLimit||t.maxOutputTokens||t.max_completion_tokens||t.max_output_tokens||t.top_provider?.max_completion_tokens||0),i=o>0?o:0;i<=0&&(n.includes("gemini-")||n.includes("1m")||n.includes("qwen3")&&n.includes("max")?i=1048576:n.includes("claude-opus")||n.includes("claude-sonnet")?i=2e5:n.includes("gpt-5")||n.includes("gpt-6")||n.includes("o3")||n.includes("o4")?i=272e3:n.includes("swe-2")||n.includes("qwen4")||n.includes("qwen3.6")||n.includes("kimi")||n.includes("minimax")?i=262144:n.includes("deepseek")||n.includes("llama")||n.includes("mistral")||n.includes("qwen")?i=131072:i=2e5);let a=s>0?Math.min(i,s):Math.round(i*.9),l=r>0?r:64e3;return{contextWindow:i,autoCompactLimit:a,maxOutputTokens:l}}var kr=/(?:^|\/|-)(?:tts|stt|whisper|embed|embedding|bge-|rerank|imagen|gpt-image|flux|veo-|sora|kling|runway|wan-|moderation|llama-guard|polyvox-|capcut-tts)/i;function _r(e,t){let n=String(e?.capability||e?.mode||"").toLowerCase();return n?["chat","code","reasoning","vision","completion","responses","messages"].includes(n):!kr.test(String(t||""))}function Qn(e,t,n){let o=new Map,s=Array.isArray(t?.models)?t.models:[];for(let l of s){if(!l||!l.name)continue;let c=String(l.name).replace(/^models\//i,"").trim();c&&(o.set(c,l),o.set(c.toLowerCase(),l))}let r=[];Array.isArray(e?.data)?r=e.data:Array.isArray(e?.models)?r=e.models.map(l=>({...l,id:l.id||String(l.name||"").replace(/^models\//i,"")})):Array.isArray(e)&&(r=e);let i=new Set,a=[];for(let l of r){if(!l)continue;let c=String(l.id||l.name||"").replace(/^models\//i,"").trim();if(!c||i.has(c.toLowerCase())||!_r(l,c))continue;i.add(c.toLowerCase());let d=o.get(c)||o.get(c.toLowerCase())||null,m={...l,id:c,inputTokenLimit:d?.inputTokenLimit||l.inputTokenLimit,outputTokenLimit:d?.outputTokenLimit||l.outputTokenLimit},y=Ue(m),g=Ne(m);a.push({id:c,name:String(l.display_name||d?.displayName||c).trim(),ownedBy:String(l.provider_slug||l.owned_by||(c.includes("/")?c.split("/")[0]:n.name||n.id)),providerId:n.id,providerName:n.name||n.id,contextWindow:y.contextWindow,autoCompactLimit:y.autoCompactLimit,maxOutputTokens:y.maxOutputTokens,reasoningType:g.reasoningType,effortLevels:g.effortLevels,defaultEffort:g.defaultEffort})}if(s.length>0)for(let l of s){let c=String(l?.name||"").replace(/^models\//i,"").trim();if(!c||i.has(c.toLowerCase()))continue;i.add(c.toLowerCase());let d=Ue({...l,id:c}),m=Ne({...l,id:c});a.push({id:c,name:String(l.displayName||c).trim(),ownedBy:n.name||n.id,providerId:n.id,providerName:n.name||n.id,contextWindow:d.contextWindow,autoCompactLimit:d.autoCompactLimit,maxOutputTokens:d.maxOutputTokens,reasoningType:m.reasoningType,effortLevels:m.effortLevels,defaultEffort:m.defaultEffort})}return a}var Zn=72*3600*1e3;function Ce(){return process.env.GEMINI_HOME&&String(process.env.GEMINI_HOME).trim()?Ee.resolve(String(process.env.GEMINI_HOME).trim()):Ee.join(Ar.homedir(),".gemini")}function Je(){return process.env.AMP_CONFIG_PATH&&String(process.env.AMP_CONFIG_PATH).trim()?Ee.resolve(String(process.env.AMP_CONFIG_PATH).trim()):Ee.join(Ce(),"antigravity-multi-provider.json")}function Cr(){let e=String(process.env.AMP_PROVIDER_BASE_URL||"").trim(),t=String(process.env.AMP_PROVIDER_API_KEY||"").trim(),n=String(process.env.AMP_PROVIDER_NAME||"Primary Gateway").trim(),o=String(process.env.AMP_PROVIDER_PROTOCOL||"auto").trim().toLowerCase(),s=String(process.env.AMP_DEFAULT_MODEL||"").trim(),r=Number(process.env.AMP_STUDIO_PORT)||18340,i=Number(process.env.AMP_GATEWAY_PORT)||18349,a=[];e&&a.push({id:"default-provider",name:n||"Primary Gateway",baseUrl:e.replace(/\/+$/,""),apiKey:t,protocol:["auto","openai","anthropic"].includes(o)?o:"auto",enabled:!0});let l=[];if(s&&a.length>0){let c=Ue(s),d=Ne(s);l.push({id:s,name:s,providerId:a[0].id,providerName:a[0].name,contextWindow:c.contextWindow,autoCompactLimit:c.autoCompactLimit,maxOutputTokens:c.maxOutputTokens,reasoningType:d.reasoningType,effortLevels:d.effortLevels,defaultEffort:d.defaultEffort,enabled:!0})}return{version:1,studioPort:r,gatewayPort:i,gatewayEnabled:!0,defaultModel:s||"",providers:a,customModels:l,cachedCatalogModels:[]}}function eo(e,t=0){let n=String(e?.id||`provider-${t+1}`).trim()||`provider-${t+1}`,o=String(e?.name||n).trim(),s=String(e?.baseUrl||"").trim().replace(/\/+$/,""),r=String(e?.protocol||"auto").trim().toLowerCase();return{id:n,name:o,baseUrl:s,apiKey:typeof e?.apiKey=="string"?e.apiKey.trim():"",protocol:["auto","openai","anthropic"].includes(r)?r:"auto",enabled:e?.enabled!==!1}}function to(e,t){let n=String(e?.id||"").trim();if(!n)return null;let o=Ue(e),s=Ne(e),r=String(e?.providerId||"").trim(),i=t.get(r)||Array.from(t.values())[0]||null;return{id:n,name:String(e?.name||n).trim(),alias:Qt(e?.alias)||Qt(n)||"model",roles:Array.isArray(e?.roles)?Xt.filter(a=>e.roles.includes(a)):[...Xt],...typeof(e?.supportsImages??e?.multimodal)=="boolean"?{supportsImages:e.supportsImages??e.multimodal}:{},providerId:i?i.id:r||"default-provider",providerName:i?i.name:String(e?.providerName||"Provider"),contextWindow:Number(e?.contextWindow)>0?Number(e.contextWindow):o.contextWindow,autoCompactLimit:Number(e?.autoCompactLimit)>0?Number(e.autoCompactLimit):o.autoCompactLimit,maxOutputTokens:Number(e?.maxOutputTokens)>0?Number(e.maxOutputTokens):o.maxOutputTokens,reasoningType:e?.reasoningType||s.reasoningType,effortLevels:Array.isArray(e?.effortLevels)?kt(e.effortLevels):s.effortLevels,defaultEffort:String(e?.defaultEffort||s.defaultEffort),placement:e?.placement==="hidden"?"hidden":"main",enabled:e?.enabled!==!1}}function ie(e){let t=Cr(),n=e&&typeof e=="object"?e:{},o=Array.isArray(n.providers)?n.providers:t.providers,s=[],r=new Set;for(let f=0;f<o.length;f++){let x=eo(o[f],f);!x.baseUrl&&!x.name||(r.has(x.id)&&(x.id=`${x.id}-${f+1}`),r.add(x.id),s.push(x))}let i=new Map(s.map(f=>[f.id,f])),a=Array.isArray(n.customModels)?n.customModels:t.customModels,l=[],c=new Set;for(let f of a){let x=to(f,i);if(!x)continue;let b=`${x.providerId}::${x.id.toLowerCase()}`;c.has(b)||(c.add(b),l.push(x))}let d=new Set,m=new Set(l.map(f=>f.alias));for(let f of l){let x=f.alias;for(let b=2;d.has(f.alias);b++){let A=`${x}-${b}`;m.has(A)||(f.alias=A)}d.add(f.alias)}let y=Array.isArray(n.cachedCatalogModels)?n.cachedCatalogModels.filter(f=>f&&f.id).map(f=>{let x=Ue(f),b=Ne(f);return{id:String(f.id).trim(),name:String(f.name||f.id).trim(),ownedBy:String(f.ownedBy||f.owned_by||f.providerName||""),providerId:String(f.providerId||""),providerName:String(f.providerName||""),contextWindow:Number(f.contextWindow)>0?Number(f.contextWindow):x.contextWindow,autoCompactLimit:Number(f.autoCompactLimit)>0?Number(f.autoCompactLimit):x.autoCompactLimit,maxOutputTokens:Number(f.maxOutputTokens)>0?Number(f.maxOutputTokens):x.maxOutputTokens,reasoningType:f.reasoningType||b.reasoningType,effortLevels:Array.isArray(f.effortLevels)?kt(f.effortLevels):b.effortLevels,defaultEffort:f.defaultEffort||b.defaultEffort}}):[],g={};if(n.subModelPlacement&&typeof n.subModelPlacement=="object"&&!Array.isArray(n.subModelPlacement))for(let[f,x]of Object.entries(n.subModelPlacement)){let b=String(f||"").trim();b&&(x==="main"||x==="overflow"?g[b]="main":x==="hidden"&&(g[b]="hidden"))}let p={};if(n.subModelAcked&&typeof n.subModelAcked=="object"&&!Array.isArray(n.subModelAcked))for(let[f,x]of Object.entries(n.subModelAcked)){let b=String(f||"").trim();b&&x===!0&&(p[b]=!0)}let u=Array.isArray(n.unifiedModelOrder)?[...new Set(n.unifiedModelOrder.map(f=>String(f||"").trim()).filter(Boolean))]:[];return{version:1,studioPort:Number(n.studioPort)>0?Number(n.studioPort):t.studioPort,gatewayPort:Number(n.gatewayPort)>0?Number(n.gatewayPort):t.gatewayPort,gatewayEnabled:n.gatewayEnabled!==!1,defaultModel:String(n.defaultModel??t.defaultModel??"").trim(),...typeof n.customModelsFirst=="boolean"?{customModelsFirst:n.customModelsFirst}:{},subModelPlacement:g,subModelAcked:p,unifiedModelOrder:u,providers:s,customModels:l,cachedCatalogModels:y,routing:{backgroundModel:String(n.routing?.backgroundModel||"").trim(),multimodalModel:String(n.routing?.multimodalModel||"").trim(),promptCacheControl:n.routing?.promptCacheControl!==!1,unlockOrchestrator:n.routing?.unlockOrchestrator===!0,externalRouterUrl:n.routing?.externalRouterUrl==null||n.routing.externalRouterUrl===""?"":pe(n.routing.externalRouterUrl),autoDetectExternalRouter:n.routing?.autoDetectExternalRouter!==!1},ideSettingsPath:String(n.ideSettingsPath||"").trim(),agyCliSettingsPath:String(n.agyCliSettingsPath||"").trim(),syncedAgyModelKeys:Array.isArray(n.syncedAgyModelKeys)?n.syncedAgyModelKeys.map(f=>String(f||"").trim()).filter(Boolean):[]}}function ue(e,t){let n=Ee.dirname(e);fe.mkdirSync(n,{recursive:!0,mode:448});let o=`${e}.${Er()}.tmp`;try{fe.writeFileSync(o,t,{mode:384,flag:"wx"}),fe.renameSync(o,e)}finally{fe.existsSync(o)&&fe.unlinkSync(o)}}function no(e,t){ue(e,JSON.stringify(t,null,2)+`
`)}function oo(e,t){if(!e?.apiKey)return"";try{let n=new URL(t);if(["http:","https:"].includes(n.protocol)&&n.origin===new URL(e.baseUrl).origin)return e.apiKey}catch{}return""}function $(e){let t=e||Je();try{if(fe.existsSync(t)){let o=JSON.parse(fe.readFileSync(t,"utf8"));if(o?.routing?.externalRouterUrl!=null&&o.routing.externalRouterUrl!=="")try{pe(o.routing.externalRouterUrl)}catch{o.routing={...o.routing,externalRouterUrl:"",autoDetectExternalRouter:!1}}return ie(o)}}catch{}let n=ie({});try{no(t,n)}catch{}return n}function Ye(e,t){let n=t||Je(),o=$(n),s=new Map(o.providers.map(a=>[a.id,a])),r={...o,...e||{},routing:{...o.routing,...e?.routing}};Array.isArray(e?.providers)&&(r.providers=e.providers.map((a,l)=>{let c=String(a?.id||`provider-${l+1}`).trim(),d=oo(s.get(c),a?.baseUrl),m=typeof a?.apiKey=="string"?a.apiKey.trim():"",y=m.includes("\u2022\u2022\u2022\u2022"),g=d;return a?.clearApiKey===!0?g="":m&&!y&&(g=m),{...a,id:c,apiKey:g}}));let i=ie(r);return no(n,i),i}function ro(e){return e&&String(e).trim()?`${Ee.resolve(String(e).trim())}.live-sub.json`:process.env.AMP_CONFIG_PATH&&String(process.env.AMP_CONFIG_PATH).trim()?`${Ee.resolve(String(process.env.AMP_CONFIG_PATH).trim())}.live-sub.json`:Ee.join(Ce(),"antigravity-live-sub-models.json")}function Zt(e){if(!e||typeof e!="object"||Array.isArray(e))return[];let t=e.models;if(!t||typeof t!="object"||Array.isArray(t))return[];let n=[],o=new Set;if(Array.isArray(e.agentModelSorts)){let a=e.agentModelSorts.find(c=>c&&typeof c=="object"&&/^recommended$/i.test(c.displayName)),l=Array.isArray(a?.groups)?a.groups:[];for(let c of l)if(c&&Array.isArray(c.modelIds))for(let d of c.modelIds){let m=String(d||"").trim();m&&!/^byom\//i.test(m)&&!o.has(m)&&(o.add(m),n.push(m))}}let s=new Set,r=[],i=e.groupedModels&&typeof e.groupedModels=="object"&&!Array.isArray(e.groupedModels)?e.groupedModels:{};for(let[a,l]of Object.entries(i)){if(!a||/^byom\//i.test(a)||!l||typeof l!="object")continue;let c=Array.isArray(l.supportedThinkingLevels)?l.supportedThinkingLevels.map(p=>String(p?.thinkingSuffix||"").trim().toLowerCase()).filter(Boolean):[],d=c.map(p=>`${a}-${p}`).filter(p=>Object.hasOwn(t,p));if(Object.hasOwn(t,a)&&!d.includes(a)&&d.unshift(a),d.length===0)continue;for(let p of d)s.add(p);s.add(a);let m=t[d[0]]||{};if(String(m.modelUrl||"").includes("127.0.0.1"))continue;let y=o.size===0?m.recommended!==!1:o.has(a)||d.some(p=>o.has(p)),g=Math.min(...[a,...d].map(p=>n.indexOf(p)).filter(p=>p>=0),9999);r.push({id:a,name:String(l.displayName||m.displayName||a).trim(),memberKeys:d,contextWindow:Number(m.maxTokens)>0?Number(m.maxTokens):1048576,maxOutputTokens:Number(m.maxOutputTokens)>0?Number(m.maxOutputTokens):65536,effortLevels:c,defaultPlacement:y?"main":"hidden",_recIdx:g})}for(let[a,l]of Object.entries(t)){if(!a||s.has(a)||/^byom\//i.test(a)||!l||typeof l!="object"||String(l.modelUrl||"").includes("127.0.0.1")||a==="gemini-pro-orchestrator"&&!o.has(a))continue;let c=o.size===0?l.recommended!==!1:o.has(a),d=n.indexOf(a);r.push({id:a,name:String(l.displayName||a).trim(),memberKeys:[a],contextWindow:Number(l.maxTokens)>0?Number(l.maxTokens):1048576,maxOutputTokens:Number(l.maxOutputTokens)>0?Number(l.maxOutputTokens):65536,effortLevels:l.supportsThinking?["low","medium","high"]:[],defaultPlacement:c?"main":"hidden",_recIdx:d>=0?d:9999})}return r.sort((a,l)=>a.defaultPlacement!==l.defaultPlacement?a.defaultPlacement==="main"?-1:1:a._recIdx-l._recIdx),r.map(({_recIdx:a,...l})=>l)}function so(e,t){try{let n=Zt(e);if(n.length===0)return[];let o=ro(t),s=null;try{fe.existsSync(o)&&(s=JSON.parse(fe.readFileSync(o,"utf8")))}catch{}let r=!!(s&&Array.isArray(s.models)&&s.models.length>0),i=s?.seenAt&&typeof s.seenAt=="object"?s.seenAt:{},a=Date.now(),l={};for(let c of n)l[c.id]=Number(i[c.id])>0?Number(i[c.id]):r?a:a-Zn-1e3;return ue(o,JSON.stringify({updatedAt:new Date(a).toISOString(),seenAt:l,models:n},null,2)+`
`),n}catch{return[]}}function Mr(e,t){let n=ro(t);try{if(!fe.existsSync(n))return[];let o=JSON.parse(fe.readFileSync(n,"utf8"));if(!o||!Array.isArray(o.models))return[];let s=o.seenAt&&typeof o.seenAt=="object"?o.seenAt:{},r=e?.subModelAcked||{},i=e?.subModelPlacement||{},a=Date.now();return o.models.filter(l=>l&&typeof l.id=="string"&&l.id.trim()).map(l=>{let c=Number(s[l.id]||0),d=c>0&&a-c<=Zn&&!r[l.id],m=l.defaultPlacement==="main"?"main":"hidden",y=i[l.id];return{...l,defaultPlacement:m,placement:y==="hidden"?"hidden":y==="main"||y==="overflow"?"main":m,isNew:d,firstSeenAt:c||void 0}})}catch{return[]}}function Xe(e,t){let n=ie(e),o=Mr(n,t),s=new Set(o.map(a=>a.id)),r=Object.fromEntries(Object.entries(n.subModelPlacement||{}).filter(([a])=>s.size===0||s.has(a))),i=(n.unifiedModelOrder||[]).filter(a=>n.customModels.some(l=>l.id===a)||s.size===0||s.has(a));return{...n,subModelPlacement:r,unifiedModelOrder:i,builtinModels:o,providers:n.providers.map(a=>{let l=!!(a.apiKey&&a.apiKey.length>0);return{id:a.id,name:a.name,baseUrl:a.baseUrl,protocol:a.protocol,enabled:a.enabled,hasApiKey:l,apiKeyMasked:l?zn(a.apiKey):""}})}}function _t(e,{redact:t=!1}={}){let n=ie(e);return{format:"antigravity-multi-provider-bundle",version:1,exportedAt:new Date().toISOString(),redacted:!!t,defaultModel:n.defaultModel,routing:n.routing,providers:n.providers.map(o=>({id:o.id,name:o.name,baseUrl:o.baseUrl,apiKey:t?"":o.apiKey||"",protocol:o.protocol,enabled:o.enabled!==!1})),customModels:n.customModels.map(o=>({id:o.id,name:o.name,alias:o.alias,roles:o.roles,...o.supportsImages!==void 0?{supportsImages:o.supportsImages}:{},providerId:o.providerId,providerName:o.providerName,contextWindow:o.contextWindow,autoCompactLimit:o.autoCompactLimit,maxOutputTokens:o.maxOutputTokens,reasoningType:o.reasoningType,effortLevels:o.effortLevels,defaultEffort:o.defaultEffort,enabled:o.enabled!==!1}))}}function At(e,t,{replace:n=!1}={}){if(!e||typeof e!="object")throw new Error("Invalid config bundle: expected JSON object");let o=Array.isArray(e.providers)?e.providers:[],s=Array.isArray(e.customModels)?e.customModels:[];if(o.length===0&&s.length===0)throw new Error("Config bundle contains no providers or customModels");for(let y of o){let g=String(y?.baseUrl||"").trim();if(!g)throw new Error(`Provider '${y?.name||y?.id||"unknown"}' is missing baseUrl`);let p;try{p=new URL(g)}catch{throw new Error(`Invalid provider baseUrl: ${g}`)}if(p.protocol!=="http:"&&p.protocol!=="https:")throw new Error(`Provider baseUrl must use http:// or https://: ${g}`)}let r=$(t),i=new Map(r.providers.map(y=>[y.id,y])),a=new Map(n?[]:i);for(let y=0;y<o.length;y++){let g=eo(o[y],y),p=o[y]?.clearApiKey===!0?"":g.apiKey&&!g.apiKey.includes("\u2022\u2022\u2022\u2022")?g.apiKey:oo(i.get(g.id),g.baseUrl);a.set(g.id,{...g,apiKey:p,clearApiKey:!p})}let l=Array.from(a.values()),c=y=>`${String(y.providerId||"").toLowerCase()}::${String(y.id||"").toLowerCase()}`,d=new Map(n?[]:r.customModels.map(y=>[c(y),y]));for(let y of s){let g=to(y,a);g&&d.set(c(g),g)}return{saved:Ye({providers:l,customModels:Array.from(d.values()),routing:e.routing,defaultModel:String(e.defaultModel||r.defaultModel||"").trim()},t),importedProviders:o.length,importedModels:s.length}}function ct(e){return String(e||"").trim().replace(/^gemini-api:\/\//i,"").replace(/^https?:\/{1,2}(?:127\.0\.0\.1|localhost)(?::\d+)?\//i,"").replace(/^(?:v1(?:beta|alpha|internal)\/)?models\//i,"")}function Qe(e,t,n=""){let o=ie(e),s=o.providers.filter(A=>A.enabled!==!1&&A.baseUrl);if(s.length===0)throw new Error("No enabled LLM providers configured. Open Multi-Provider Studio or call amp_configure_provider first.");let r=ct(t||o.defaultModel);if(r||(r=o.customModels.find(S=>S.enabled&&s.some(v=>v.id===S.providerId))?.id||o.cachedCatalogModels.find(S=>s.some(v=>v.id===S.providerId))?.id||""),!r)throw new Error("No target model specified and no default model configured.");let i=/^byom\//i.test(r);i&&(r=r.slice(5));let a=A=>s.some(S=>S.id===A.providerId)&&(!n||A.providerId===n),l=A=>!n||A.providerId===n,c=o.customModels.filter(l),d=o.cachedCatalogModels.filter(l),m=A=>A.find(S=>S.enabled!==!1&&a(S))||A[0],y=A=>{let S=A.toLowerCase();return i?c.find(v=>v.alias===S)||m(c.filter(v=>v.id.toLowerCase()===S)):m(c.filter(v=>v.id.toLowerCase()===S))||c.find(v=>v.alias===S)||m(d.filter(v=>v.id.toLowerCase()===S))},g=Xn(r),p=y(r),u=p||g.effort&&y(g.id);if(i&&!u||u&&(u.enabled===!1||!a(u))||n&&!s.some(A=>A.id===n))throw new Error("Requested model or provider is not enabled.");let f=n||u?.providerId||"",x=s.find(A=>A.id===f)||s[0],b=u||{id:r,name:r,providerId:x.id,providerName:x.name,...Ue(r),...Ne(r)};return{modelId:u?.id||r,provider:x,modelMeta:b,effort:!p&&u?g.effort:""}}import{isDeepStrictEqual as Pr}from"node:util";var ao=/"(?:\\[\s\S]|[^"\\])*"|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|[{}[\]:,]|[^\s{}[\]:,"/]+|\S/g,io=e=>e.startsWith("//")||e.startsWith("/*");function en(e){let t=(e||"").replace(/^\uFEFF/,"").match(ao)?.filter(o=>!io(o))||[];if(!t.length)return{};let n=JSON.parse(t.filter((o,s)=>o!==","||!["}","]"].includes(t[s+1])).join(" "));if(!n||typeof n!="object"||Array.isArray(n))throw new Error("Settings must contain a JSON object.");return n}function Ir(e){let t=[...e.matchAll(ao)].filter(([s])=>!io(s)),n=[],o=1;for(;t[o]?.[0]!=="}";){let s=t[o++];o++;let r=t[o++];if(r[0]==="{"||r[0]==="["){let l=1;for(;l;){let[c]=t[o++];(c==="{"||c==="[")&&l++,(c==="}"||c==="]")&&l--}}let i=t[o-1].index+t[o-1][0].length,a=t[o]?.[0]===","?t[o++].index:null;n.push({name:JSON.parse(s[0]),start:s.index,value:r.index,end:i,comma:a})}return{entries:n,open:t[0].index}}function ne(e,t,n,o){let s=en(e),r=/^[\s\uFEFF]*$/.test(e||"")?`{}
`:e,i=/^\s*(?:\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|\s)*$/.test(r)?`${r}
{}
`:r,{entries:a,open:l}=Ir(i),c=a.filter(f=>f.name===t);if(c.length>1)throw new Error("Duplicate AMP-owned setting.");if(!o&&Pr(s[t],n))return e;let d=c[0];if(d){if(n!==void 0||o){let b=i.slice(d.value,d.end);return i.slice(0,d.value)+(o?o(b):JSON.stringify(n))+i.slice(d.end)}let f=d.comma??a[a.indexOf(d)-1]?.comma;return[[d.start,d.end],...f==null?[]:[[f,f+1]]].sort((b,A)=>A[0]-b[0]).reduce((b,[A,S])=>b.slice(0,A)+b.slice(S),i)}if(n===void 0&&!o)return e;let m=a[0],y=m?i.lastIndexOf(`
`,m.start-1)+1:-1,g=m&&/^[ \t]*$/.test(i.slice(y,m.start))?i.slice(y,m.start):"  ",p=i.includes(`\r
`)?`\r
`:`
`,u=`${p}${g}${JSON.stringify(t)}: ${o?o("{}"):JSON.stringify(n)}${m?",":p}`;return i.slice(0,l+1)+u+i.slice(l+1)}var Me="jetski.cloudCodeUrl",le="codeiumDev.languageServerEnv",$e="codeiumDev.disableOneLS",me="GOOGLE_GEMINI_BASE_URL",Z="GEMINI_API_KEY",se="amp-local",Ze=["CLOUD_CODE_URL","GOOGLE_GEMINI_BASE_URL","AICODE_ENDPOINT_URL"],rn="antigravity-multi-provider-gateway.vbs",de=e=>e&&typeof e=="object"&&!Array.isArray(e),co=(e,t)=>typeof t=="string"&&t.trim()!==""&&e===t;function ae(e){try{return re.readFileSync(e,"utf8")}catch(t){if(t.code==="ENOENT")return null;throw t}}function we(e){try{return en(e)}catch{throw new Error("Settings contain invalid JSON or JSONC and were left unchanged.")}}function Pe(e,t,n,o=!1){if(t===n)return!1;if(o){re.mkdirSync(z.dirname(e),{recursive:!0,mode:448});try{re.writeFileSync(`${e}.bak-amp`,t??`{}
`,{flag:"wx",mode:384})}catch(s){if(s.code!=="EEXIST")throw s}}return ue(e,n),!0}var nn=e=>JSON.stringify(e,null,2)+`
`;function Ie(e,t){return pe(t.gatewayUrl||t.externalRouterUrl||`http://127.0.0.1:${e?.gatewayPort||18349}`)}function Tr(e="",t=Ce()){let n=e||process.env.AMP_AGY_CLI_SETTINGS_PATH||process.env.AGY_CLI_SETTINGS_PATH;return n?z.resolve(n):z.join(t,"antigravity-cli","settings.json")}var uo=(e,t)=>Tr(t.cliSettingsPath||t.settingsPath||e?.agyCliSettingsPath,t.geminiHome);function Or(e="",t=process.platform){let n=e||process.env.AMP_IDE_SETTINGS_PATH;if(n)return z.resolve(n);let o=Lr.homedir(),s=t==="win32"?process.env.APPDATA||z.join(o,"AppData","Roaming"):t==="darwin"?z.join(o,"Library","Application Support"):process.env.XDG_CONFIG_HOME||z.join(o,".config");return z.join(s,"Antigravity IDE","User","settings.json")}var sn=(e,t)=>Or(t.ideSettingsPath||t.settingsPath||e?.ideSettingsPath,t.platform);function po(e,t){return`gemini-api://${t}/models/${encodeURIComponent(e)}`}function Rr(e,{gatewayUrl:t="http://127.0.0.1:18349"}={}){let n=String(e.name||e.id).trim(),o=String(e.providerName||"").trim();return{modelName:po(e.id,t),label:o&&!n.toLowerCase().includes(o.toLowerCase())?`${n} (${o})`:n}}function fo(e){return Array.isArray(e)?e.map(t=>({entry:t})):de(e)?Object.entries(e).map(([t,n])=>({legacyKey:t,entry:de(n)?{...n,modelName:n.modelName||`gemini-api://${t}`,label:n.label||t}:{modelName:typeof n=="string"?n:`gemini-api://${t}`,label:t}})):[]}function mo(e,t){let n=new Map;for(let o of e.syncedAgyModelKeys){for(let s of[o,po(o,t),`gemini-api://${o}`])n.set(s,o);if(o.startsWith("gemini-api://"))try{n.set(o,decodeURIComponent(new URL(o.slice(13)).pathname.slice(8)))}catch{}}return n}function go(e,t,n){let o=ie(e),s=uo(o,t),r=Ie(o,t),i=ae(s),a=we(i),l=`${s}.amp-pending-ownership.json`,c=ae(l),d=c===null?[]:JSON.parse(c)?.modelNames;if(!Array.isArray(d)||d.some(w=>typeof w!="string"||!/^gemini-api:\/\/http:\/\/127\.0\.0\.1(?::\d+)?\/models\/[^/?#]+$/.test(w)))throw new Error("Invalid AMP CLI pending ownership record.");let m=de(a.customModelsConfig)?a.customModelsConfig:{},y=fo(m.customModels),g=mo(o,r),p=new Set(d),u=y.filter(({legacyKey:w,entry:_})=>!g.has(w)&&!g.has(_?.modelName)&&!p.has(_?.modelName)).map(({entry:w})=>w),f=y.length-u.length,x=new Set(o.providers.filter(w=>w.enabled&&w.baseUrl).map(w=>w.id)),b=new Set(u.map(w=>w?.modelName)),A=[],S=[];if(!n)for(let w of o.customModels.filter(_=>_.enabled&&x.has(_.providerId))){let _=Rr(w,{gatewayUrl:r});b.has(_.modelName)||(b.add(_.modelName),u.push(_),A.push(w.id),S.push(_.modelName))}let v=f>0||A.length>0||!n&&de(m.customModels),I=nn({...a,customModelsConfig:{...m,customModels:u}}),k=v&&Pe(s,i,I,!0);try{lo(S,o.syncedAgyModelKeys)||Ye({syncedAgyModelKeys:S},t.configPath)}catch{if(k)try{if(ae(s)!==I)throw new Error("Settings changed concurrently.");i===null?re.unlinkSync(s):ue(s,i)}catch{let _={ok:!1,settingsPath:s,gatewayUrl:r,settingsChanged:!0};try{return ue(l,nn({modelNames:[...new Set([...d,...S])]})),{..._,recoveryPath:l,error:"Could not save CLI ownership tracking or restore settings. Pending ownership was saved for recovery."}}catch{return{..._,error:"Could not save CLI ownership tracking, restore settings, or write a recovery record. The original backup was retained."}}}return{ok:!1,settingsPath:s,gatewayUrl:r,settingsChanged:!1,error:"Could not save CLI ownership tracking; CLI settings were left unchanged."}}if(c!==null)try{re.unlinkSync(l)}catch{return{ok:!1,settingsPath:s,gatewayUrl:r,settingsChanged:k,recoveryPath:l,error:"CLI ownership tracking was saved, but the pending ownership record could not be removed."}}return{ok:!0,settingsPath:s,gatewayUrl:r,settingsChanged:k,...n?{removedCount:f}:{syncedCount:A.length,syncedKeys:A}}}var dt=(e,t={})=>go(e,t,!1),Nr=(e,t={})=>go(e,t,!0);function Ur(e,t={}){let n=ie(e),o=uo(n,t),s=Ie(n,t),r=mo(n,s),i=ae(o),a=[],l;try{let c=we(i);a=fo(c.customModelsConfig?.customModels).map(({legacyKey:d,entry:m})=>r.get(d)??r.get(m?.modelName)).filter(Boolean)}catch(c){l=c.message}return{settingsPath:o,gatewayUrl:s,syncedCount:a.length,syncedKeys:a,envSnippet:`GOOGLE_GEMINI_BASE_URL=${s} GEMINI_API_KEY=${se} agy models`,...l?{error:l}:{}}}function Be(e,t,n,o){return{settingsPath:e,gatewayUrl:t,installed:o!==null||re.existsSync(z.dirname(e)),backupExists:re.existsSync(`${e}.bak-amp`),inSync:n[Me]===t&&n[$e]===!0&&n[le]?.[me]===t&&n[le]?.[Z]===se}}function $r(e,t={}){let n=sn(e,t),o=Ie(e,t),s=ae(n);try{return Be(n,o,we(s),s)}catch(r){return{...Be(n,o,{},s),error:r.message}}}function an(e,t={}){let n=sn(e,t),o=Ie(e,t),s=ae(n),r=we(s),i=Be(n,o,r,s);if(i.inSync)return{...i,ok:!0,settingsChanged:!1};let a=`${n}.install-amp`,l=ae(a),c=ho(l),d={cloud:r[Me],oneLs:r[$e],base:r[le]?.[me],key:r[le]?.[Z]},m={cloud:o,oneLs:!0,base:o,key:se},y=Object.fromEntries(Object.entries(d).map(([b,A])=>[b,c&&lo(A,c.applied[b])?c.original[b]:A]));c&&d.key===se&&d.base!==c.applied.base&&!co(d.base,c.original.base)&&delete y.key,c&&d.base===c.applied.base&&d.key!==se&&(y.base=d.base),de(r[le])?c&&(y.env=c.original.env):y.env=r[le];let g=!!(de(r[le])&&(c?.envWasObject??!0)),p=ne(s,Me,m.cloud);p=ne(p,$e,m.oneLs);let u=b=>ne(ne(b,me,m.base),Z,m.key);p=de(r[le])?ne(p,le,void 0,u):ne(p,le,{[me]:o,[Z]:se});let f=we(p);ue(a,nn({original:y,applied:m,envWasObject:g}));let x;try{x=Pe(n,s,p,!0)}catch(b){throw l===null?re.unlinkSync(a):ue(a,l),b}return{...Be(n,o,f,p),ok:!0,settingsChanged:x}}function ho(e){if(e===null)return null;let t=we(e);if(!de(t.original)||!de(t.applied)||t.applied.key!==se||typeof t.envWasObject!="boolean")throw new Error("Invalid AMP IDE install snapshot.");return t}function Br(e,t={}){let n=sn(e,t),o=Ie(e,t),s=ae(n),r=we(s),i=`${n}.install-amp`,a=ho(ae(i)),l=r[le];if(!a){let b=Be(n,o,r,s);if(!b.backupExists||s===null)return{...b,ok:!0,settingsChanged:!1};let A=_=>typeof _=="string"&&/^http:\/\/127\.0\.0\.1(?::\d+)?$/.test(_),S=de(l)&&l[Z]!==void 0&&l[Z]!==se,v=!S&&(l?.[me]===o||l?.[Z]===se&&A(l?.[me])),I=!S&&(r[Me]===o||v&&r[Me]===l[me]),k=s;I&&(k=ne(k,Me,void 0)),(v||I)&&r[$e]===!0&&(k=ne(k,$e,void 0)),de(l)&&(v||l[Z]===se)&&(k=ne(k,le,void 0,_=>(v&&(_=ne(_,me,void 0)),l[Z]===se?ne(_,Z,void 0):_)));let w=Pe(n,s,k);return{...Be(n,o,we(k),k),ok:!0,settingsChanged:w}}let{original:c,applied:d,envWasObject:m}=a,y=s;r[Me]===d.cloud&&(y=ne(y,Me,c.cloud)),r[$e]===d.oneLs&&(y=ne(y,$e,c.oneLs));let g=de(l)&&l[Z]===d.key,p=de(l)&&l[me]===d.base,u=g&&!p&&!co(l[me],c.base)&&c.key!==void 0&&c.key!==se;if(g||p&&l[Z]===void 0&&c.key===void 0){let A=ne(y,le,void 0,S=>(p&&(S=ne(S,me,c.base)),g&&(S=ne(S,Z,u?void 0:c.key)),S));y=!m&&!Object.keys(we(A)[le]).length?ne(y,le,c.env):A}let f=s!==null&&Pe(n,s,y),x;try{re.unlinkSync(i)}catch{x="IDE settings were restored, but the AMP install snapshot could not be removed."}return{...Be(n,o,we(y),y),ok:!x,settingsChanged:f,...x?{error:x}:{},...u?{credentialRestoreSkipped:u,warning:"The Gemini base URL changed while synced; the saved API key was not restored."}:{}}}function ln(e,t){let n=o=>typeof o=="string"&&/^[a-z]:\\(?:[^<>:"/|?*%^!&'\x00-\x1f]+\\)*[^<>:"/|?*%^!&'\x00-\x1f]+$/i.test(o)&&z.win32.basename(o).toLowerCase()===t;for(let o of e)if(n(o))try{let s=re.realpathSync(o);if(n(s)&&re.statSync(s).isFile())return s}catch{}return null}function Dr(e){let t=e.desktopExecutablePaths??[process.env.LOCALAPPDATA&&z.win32.join(process.env.LOCALAPPDATA,"Programs","Antigravity","Antigravity.exe"),...[process.env.ProgramFiles,process.env["ProgramFiles(x86)"]].map(n=>n&&z.win32.join(n,"Antigravity","Antigravity.exe"))];return ln(t,"antigravity.exe")}var cn=e=>ln(e.nodeExecutable!==void 0?[e.nodeExecutable]:[process.execPath,process.env.ProgramFiles&&z.win32.join(process.env.ProgramFiles,"nodejs","node.exe"),process.env.LOCALAPPDATA&&z.win32.join(process.env.LOCALAPPDATA,"Programs","nodejs","node.exe"),"C:\\Program Files\\nodejs\\node.exe"],"node.exe");function yo(e=18349,t={}){if((t.platform||process.platform)!=="win32")return!1;let n=cn(t),o=dn(t),s=Number(e);if(!n||!o||!Number.isInteger(s)||s<1024||s>65535)return!1;let i=["$si = New-CimInstance -ClassName Win32_ProcessStartup -ClientOnly -Property @{ ShowWindow = [uint16]0 };",`$r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = '${`"${n}" "${o}" gateway --port ${s}`.replace(/'/g,"''")}'; ProcessStartupInformation = $si };`,"if ($r -and $r.ReturnValue -eq 0) { Write-Output 'OK' } else { exit 1 }"].join(" ");try{return ve("powershell.exe",["-NoProfile","-NonInteractive","-ExecutionPolicy","Bypass","-Command",i],{encoding:"utf8",windowsHide:!0,timeout:5e3,stdio:["ignore","pipe","ignore"]}).includes("OK")}catch{return!1}}function dn(e){let t=e.cliScriptPath!==void 0?[e.cliScriptPath]:[tn(new URL("./cli.mjs",import.meta.url)),tn(new URL("../bin/cli.mjs",import.meta.url)),tn(new URL("../../bin/cli.mjs",import.meta.url))];return ln(t,"cli.mjs")}function on(e,{remove:t=!1}={}){try{ve("schtasks.exe",["/Query","/TN","\\LncAmpGatewayDaemon"],{stdio:"ignore",windowsHide:!0,timeout:3e3})}catch{return}try{if(t||!e){ve("schtasks.exe",["/Delete","/TN","\\LncAmpGatewayDaemon","/F"],{stdio:"ignore",windowsHide:!0,timeout:4e3});return}let o=`$a = New-ScheduledTaskAction -Execute 'wscript.exe' -Argument '${`//B //NoLogo "${e}"`.replace(/'/g,"''")}'; Set-ScheduledTask -TaskName 'LncAmpGatewayDaemon' -Action $a | Out-Null`;ve("powershell.exe",["-NoProfile","-NonInteractive","-ExecutionPolicy","Bypass","-Command",o],{stdio:"ignore",windowsHide:!0,timeout:6e3})}catch{}}function un(e,t){let n=(t.platform||process.platform)==="win32",o=z.resolve(t.launcherPath||z.join(t.geminiHome||Ce(),n?"launch-antigravity-amp.cmd":"env-amp.sh")),s=n?/\.cmd$/i.test(o)?o.replace(/\.cmd$/i,".vbs"):`${o}.vbs`:"",r=Ie(e,t),i=pe(`http://127.0.0.1:${e?.gatewayPort||18349}`).split(":").at(-1),a=`http://127.0.0.1:${i}/healthz`,l=`fetch('${a}',{redirect:'error',signal:AbortSignal.timeout(800)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))`,c={CLOUD_CODE_URL:r,GOOGLE_GEMINI_BASE_URL:r,AICODE_ENDPOINT_URL:r,GEMINI_API_KEY:se},d="Generated by antigravity-multi-provider",m=n?Dr(t):null,y=n?cn(t):null,g=n?dn(t):null,p=y&&g?[`"${y}" -e "${l}" >nul 2>&1`,"if errorlevel 1 (",`  "${y}" -e "require('node:child_process').spawn(process.execPath,process.argv.slice(1),{windowsHide:true,detached:true,stdio:'ignore'}).unref()" "${g}" gateway --port ${i} >nul 2>&1`,`  "${y}" -e "(async()=>{for(let i=0;i<25;i++){try{const r=await fetch('${a}',{redirect:'error',signal:AbortSignal.timeout(400)});if(r.ok)process.exit(0)}catch{}await new Promise(r=>setTimeout(r,200))}process.exit(1)})()" >nul 2>&1`,")"]:[],u=n?m&&["@echo off",`REM ${d}`,"setlocal DisableDelayedExpansion",...Object.entries(c).map(([_,P])=>`set "${_}=${P}"`),`if not exist "${m}" (`,"  >&2 echo Antigravity executable not found. Run AMP sync again after installing it.","  exit /b 1",")",...p,`start "" "${m}"`]:[`# ${d}`,...Object.entries(c).map(([_,P])=>`export ${_}="${P}"`)],f=u?[...u,""].join(n?`\r
`:`
`):null,x=n&&m?[`' ${d}`,"Option Explicit","Dim sh, fs, env, exePath, nodePath, cliPath, cmdLine, i",'Set sh = CreateObject("WScript.Shell")','Set fs = CreateObject("Scripting.FileSystemObject")','Set env = sh.Environment("Process")',...Object.entries(c).map(([_,P])=>`env("${_}") = "${P}"`),`exePath = "${m}"`,"If Not fs.FileExists(exePath) Then WScript.Quit 1",...y&&g?[`nodePath = "${y}"`,`cliPath = "${g}"`,"If fs.FileExists(nodePath) And fs.FileExists(cliPath) Then",`  cmdLine = """" & nodePath & """ -e ""${l}"""`,"  If sh.Run(cmdLine, 0, True) <> 0 Then",`    sh.Run """" & nodePath & """ """ & cliPath & """ gateway --port ${i}", 0, False`,"    For i = 1 To 25","      WScript.Sleep 200","      If sh.Run(cmdLine, 0, True) = 0 Then Exit For","    Next","  End If","End If"]:[],'sh.Run """" & exePath & """", 1, False']:null,b=x?[...x,""].join(`\r
`):null,A=ae(o),S=s?ae(s):null,v=(_,P)=>_?.split(/\r?\n/).some(T=>T===`${P} ${d}`)===!0,I=v(A,n?"REM":"#"),k=s?v(S,"'"):!1;return{raw:A,text:f,rawVbs:S,vbsText:b,vbsFile:s,vbsInstalled:k,status:{installed:I,inSync:f!==null&&A===f&&(!b||S===b),envFile:o,launcherPath:o,...s?{silentLauncherPath:s}:{}}}}function pn(){let e="HKCU\\Environment",t=(n,o)=>{let s=new RegExp(`^\\s*${o}\\s+REG_(?:EXPAND_)?SZ\\s+(.*)$`,"i"),r=n.split(/\r?\n/).find(i=>s.test(i));return r?r.match(s)[1].trim():null};return{getAll(){try{let n=ve("reg.exe",["query",e],{encoding:"utf8",stdio:["ignore","pipe","ignore"],windowsHide:!0}),o={};for(let s of n.split(/\r?\n/)){let r=/^\s*([^\s]+)\s+REG_(?:EXPAND_)?SZ\s*(.*)$/i.exec(s);r&&(o[r[1].toUpperCase()]=r[2].trim())}return o}catch{return{}}},get(n){try{let o=ve("reg.exe",["query",e,"/v",n],{encoding:"utf8",stdio:["ignore","pipe","ignore"],windowsHide:!0});return t(o,n)}catch{return null}},set(n,o){ve("reg.exe",["add",e,"/v",n,"/t","REG_SZ","/d",o,"/f"],{stdio:"ignore",windowsHide:!0})},remove(n){try{ve("reg.exe",["delete",e,"/v",n,"/f"],{stdio:"ignore",windowsHide:!0})}catch{}},broadcast(){try{ve("powershell.exe",["-NoProfile","-NonInteractive","-Command",`Add-Type -Namespace Win32 -Name Native -MemberDefinition '[DllImport("user32.dll",SetLastError=true,CharSet=CharSet.Auto)] public static extern IntPtr SendMessageTimeout(IntPtr hWnd,uint Msg,UIntPtr wParam,string lParam,uint fuFlags,uint uTimeout,out UIntPtr lpdwResult);' -ErrorAction SilentlyContinue; $r=[UIntPtr]::Zero; [void][Win32.Native]::SendMessageTimeout([IntPtr]0xffff,0x1A,[UIntPtr]::Zero,'Environment',2,1000,[ref]$r)`],{stdio:"ignore",windowsHide:!0,timeout:4e3})}catch{}}}}function jr(e=""){try{let t=ve("schtasks.exe",["/Query","/TN","\\LncAmpGatewayDaemon","/XML"],{encoding:"utf8",stdio:["ignore","pipe","ignore"],windowsHide:!0,timeout:3e3}),n=(/<Command>([^<]*)<\/Command>/i.exec(t)?.[1]||"").trim(),o=(/<Arguments>([^<]*)<\/Arguments>/i.exec(t)?.[1]||"").replace(/&quot;/g,'"').replace(/&amp;/g,"&").trim(),s=/(?:^|\s)\/\/B(?:\s|$)/i.test(o),r=/"([^"]+\.vbs)"/i.exec(o)||/([A-Za-z]:\\[^\s"]+\.vbs)/i.exec(o),i=r?r[1]:"",a=!!(i&&re.existsSync(i)),l=!e||i&&z.win32.resolve(i).toLowerCase()===z.win32.resolve(e).toLowerCase();return{registered:!0,command:n,silent:s,targetExists:a,matchesStartupPath:l,healthy:!!(s&&a&&l)}}catch{return{registered:!1,silent:!1,targetExists:!1,matchesStartupPath:!0,healthy:!0}}}function Gr(e,t){let n=t&&!e.geminiHome&&!e.launcherPath&&!e.platform&&!e.startupDir;if(!t||!e.envStore&&!n)return null;let o=e.envStore||pn();if(typeof o.getAll=="function"){let s=o.getAll(),r=i=>Object.hasOwn(s,i.toUpperCase())?s[i.toUpperCase()]:null;return{CLOUD_CODE_URL:r("CLOUD_CODE_URL"),GOOGLE_GEMINI_BASE_URL:r("GOOGLE_GEMINI_BASE_URL"),AICODE_ENDPOINT_URL:r("AICODE_ENDPOINT_URL"),GEMINI_API_KEY:r("GEMINI_API_KEY")}}return{CLOUD_CODE_URL:o.get("CLOUD_CODE_URL"),GOOGLE_GEMINI_BASE_URL:o.get("GOOGLE_GEMINI_BASE_URL"),AICODE_ENDPOINT_URL:o.get("AICODE_ENDPOINT_URL"),GEMINI_API_KEY:o.get("GEMINI_API_KEY")}}function fn(e){return e.startupDir?z.resolve(e.startupDir):process.env.APPDATA?z.win32.join(process.env.APPDATA,"Microsoft","Windows","Start Menu","Programs","Startup"):""}function bo(e,t){return t?e.persistEnv!==void 0?!!e.persistEnv:e.envStore||e.startupDir?!0:!e.geminiHome&&!e.launcherPath&&!e.platform:!1}function vo(e){let t=ae(e);if(!t)return null;try{let n=JSON.parse(t);return n?.managedBy==="antigravity-multi-provider"?n:null}catch{return null}}var Kr=(e,t={})=>{let n=un(e,t),o=Ie(e,t),s=pe(`http://127.0.0.1:${e?.gatewayPort||18349}`).split(":").at(-1),r=(t.platform||process.platform)==="win32",i=z.join(t.geminiHome||Ce(),"amp-user-env.json"),a=vo(i),l=r?fn(t):"",c=l?z.join(l,rn):"",d=c?ae(c):null,m=!!(d&&d.includes("Generated by antigravity-multi-provider")),y=!!(m&&d.includes(`http://127.0.0.1:${s}/healthz`)),g=Gr(t,r),p=g?!!g.GEMINI_API_KEY:!!a?.vars?.includes(Z),u=g?g.GEMINI_API_KEY===se:!1,f=g?Ze.filter(v=>g[v]===o).length:null,x=g?f!==Ze.length:!1,b=!!(a&&a.gatewayUrl===o&&Array.isArray(a.vars)&&a.vars.includes(Z)),A=g?!!(b&&!x&&p):b,S=t.scheduledTaskStatus!==void 0?t.scheduledTaskStatus:r&&!t.startupDir&&!t.geminiHome&&!t.launcherPath&&!t.platform&&!t.envStore?jr(c):null;return{...n.status,persistentEnv:{enabled:!!a,gatewayUrl:a?.gatewayUrl||"",inSync:A,markerInSync:b,checkedLiveEnv:!!g,hasApiKey:p,apiKeyManaged:u,urlDrift:x,...f!==null?{matchedUrlVars:f,expectedUrlVars:Ze.length}:{}},startupGateway:{installed:m,inSync:y,path:c||""},...S?{scheduledTask:S}:{}}};function mn(e,t={}){let{raw:n,text:o,rawVbs:s,vbsText:r,vbsFile:i,vbsInstalled:a,status:l}=un(e,t);if(n!==null&&!l.installed)throw new Error("Launcher path already contains a file not managed by AMP.");if(s!==null&&!a)throw new Error("Silent launcher path already contains a file not managed by AMP.");if(o===null)throw new Error("Antigravity executable not found at a safe absolute installation path.");let c=Pe(l.envFile,n,o),d=r!==null&&i?Pe(i,s,r):!1,m=(t.platform||process.platform)==="win32",y=Ie(e,t),g=z.join(t.geminiHome||Ce(),"amp-user-env.json"),p=!1,u=!1,f=!1,x=!1,b=!!t.useExternalRouter,A=m?fn(t):"",S=A?z.join(A,rn):"";if(bo(t,m)){let v=t.envStore||pn();for(let P of Ze)v.get(P)!==y&&(v.set(P,y),p=!0);v.get(Z)||(v.set(Z,se),p=!0);let k=JSON.stringify({managedBy:"antigravity-multi-provider",gatewayUrl:y,vars:[...Ze,Z]},null,2)+`
`;Pe(g,ae(g),k)&&(p=!0),(p||t.forceBroadcast===!0)&&typeof v.broadcast=="function"&&v.broadcast(),f=!0;let w=S?ae(S):null,_=!!(w&&w.includes("Generated by antigravity-multi-provider"));if(b)_&&S&&(re.unlinkSync(S),u=!0),t.startupDir||on(S,{remove:!0}),x=!1;else if(S){let P=cn(t),T=dn(t),N=pe(`http://127.0.0.1:${e?.gatewayPort||18349}`).split(":").at(-1);if(P&&T){let q=`fetch('${`http://127.0.0.1:${N}/healthz`}',{redirect:'error',signal:AbortSignal.timeout(800)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))`,H=["' Generated by antigravity-multi-provider","Option Explicit","Dim sh, fs, nodePath, cliPath, cmdLine",'Set sh = CreateObject("WScript.Shell")','Set fs = CreateObject("Scripting.FileSystemObject")',`nodePath = "${P}"`,`cliPath = "${T}"`,"If fs.FileExists(nodePath) And fs.FileExists(cliPath) Then",`  cmdLine = """" & nodePath & """ -e ""${q}"""`,"  If sh.Run(cmdLine, 0, True) <> 0 Then",`    sh.Run """" & nodePath & """ """ & cliPath & """ gateway --port ${N}", 0, False`,"  End If","End If",""].join(`\r
`);if(w!==null&&!_)throw new Error("Startup gateway path already contains a file not managed by AMP.");u=Pe(S,w,H),x=!0,t.startupDir||on(S,{remove:!1})}}}return{...l,installed:!0,inSync:!0,ok:!0,persistentEnv:{enabled:f,gatewayUrl:f?y:"",inSync:f},startupGateway:{installed:x,inSync:x&&!b,path:S||""},envChanged:p,startupChanged:u,settingsChanged:c||d||p||u}}function Fr(e,t={}){let{status:n,vbsFile:o,vbsInstalled:s}=un(e,t);n.installed&&re.unlinkSync(n.envFile),s&&o&&re.unlinkSync(o);let r=(t.platform||process.platform)==="win32",i=z.join(t.geminiHome||Ce(),"amp-user-env.json"),a=vo(i),l=r?fn(t):"",c=l?z.join(l,rn):"",d=c?ae(c):null,m=!!(d&&d.includes("Generated by antigravity-multi-provider")),y=!1,g=!1;if(r&&a&&(bo(t,r)||t.envStore)){let p=t.envStore||pn();for(let u of Ze){let f=p.get(u);f&&f===a.gatewayUrl&&(p.remove(u),y=!0)}p.get(Z)===se&&(p.remove(Z),y=!0);try{re.unlinkSync(i),y=!0}catch{}y&&typeof p.broadcast=="function"&&p.broadcast()}return r&&m&&c&&(re.unlinkSync(c),g=!0),r&&!t.startupDir&&on(c,{remove:!0}),{...n,installed:!1,inSync:!1,ok:!0,persistentEnv:{enabled:!1,gatewayUrl:"",inSync:!1},startupGateway:{installed:!1,path:c||""},settingsChanged:n.installed||s||y||g}}function gn(e,t,n,o,s){let r={...t,settingsPath:void 0},i=(d,m)=>{try{return d(e,m)}catch(y){return{ok:!1,error:y.message,settingsChanged:!1}}},a=i(n,t),l=i(o,r),c=i(s,r);return{...a,ok:a.ok!==!1&&l.ok!==!1&&c.ok!==!1,cli:a,ide:l,desktop:c,settingsChanged:!!(a.settingsChanged||l.settingsChanged||c.settingsChanged)}}var Et=(e,t={})=>gn(e,t,dt,an,mn),Ct=(e,t={})=>gn(e,t,Nr,Br,Fr),De=(e,t={})=>gn(e,t,Ur,$r,Kr);import Ao from"node:fs";import hn from"node:fs";import Hr from"node:net";import{createHmac as xo,randomBytes as qr}from"node:crypto";var B="2.3.6";var yn=(e,t)=>`${e||Je()}.gateway-${t}.runtime`,bn=()=>qr(32).toString("hex"),ut=e=>typeof e=="string"&&/^[a-f0-9]{64}$/.test(e),So=(e,t)=>xo("sha256",e).update(`amp-gateway:${t}`).digest("hex"),ko=(e,t,n)=>xo("sha256",e).update(`amp-shutdown:${t}:${n}`).digest("hex"),wo=3e4,Wr=128;function vn(e){let t=hn.lstatSync(e);return!t.isFile()||t.size!==64||process.getuid&&(t.uid!==process.getuid()||t.mode&63)?"":hn.readFileSync(e,"utf8")}function _o(e){let t=bn(),n=new Map,o;return{sign:s=>ut(s)?So(t,s):null,verifyShutdown:(s,r,i)=>{let a=Number(s);if(!Number.isFinite(a)||Math.abs(Date.now()-a)>wo||!ut(r)||!ut(i))return!1;let l=Date.now();for(let[d,m]of n)m<=l&&n.delete(d);if(n.has(r))return!1;let c=ko(t,String(s),r);if(!xt(i,c))return!1;if(n.size>=Wr){let d=n.keys().next().value;d&&n.delete(d)}return n.set(r,l+wo),!0},publish(s){try{let r=yn(e,s);ue(r,t),o=r}catch{}},remove(){try{o&&vn(o)===t&&hn.unlinkSync(o)}catch{}}}}async function Le(e,t){try{let n=vn(yn(e,t));if(!ut(n))return!1;let o=bn(),s=await fetch(`http://127.0.0.1:${t}/healthz/ownership?challenge=${o}`,{signal:AbortSignal.timeout(1e3),redirect:"error"}),r=s.headers.get("x-amp-gateway-proof");return await s.body?.cancel(),s.ok&&xt(r,So(n,o))}catch{return!1}}function et(e,{timeoutMs:t=400}={}){let n=Number(e);return!Number.isInteger(n)||n<1||n>65535?Promise.resolve(!1):new Promise(o=>{let s=!1,r=a=>{s||(s=!0,i.destroy(),o(a))},i=Hr.connect({host:"127.0.0.1",port:n});i.setTimeout(t),i.once("connect",()=>r(!0)),i.once("timeout",()=>r(!1)),i.once("error",()=>r(!1))})}async function je(e,{timeoutMs:t=1e3}={}){let n=Number(e);if(!Number.isInteger(n)||n<1||n>65535)return{reachable:!1,ok:!1,isAmpService:!1,version:"",expectedVersion:B,versionMismatch:!1};try{let o=await fetch(`http://127.0.0.1:${n}/healthz`,{signal:AbortSignal.timeout(t),redirect:"error"});if(!o.ok)return await o.body?.cancel(),{reachable:!0,ok:!1,isAmpService:!1,status:o.status,version:"",expectedVersion:B,versionMismatch:!1};let s=await o.json().catch(()=>null),r=s?.service==="antigravity-multi-provider-gateway"&&s?.ok===!0,i=r&&typeof s?.version=="string"?s.version.trim():"";return{reachable:!0,ok:r,isAmpService:r,version:i,expectedVersion:B,versionMismatch:!!(r&&i&&i!==B),uptimeSec:Number.isFinite(Number(s?.uptimeSec))?Number(s.uptimeSec):null,inFlightRequests:Number.isFinite(Number(s?.inFlightRequests))?Number(s.inFlightRequests):0,port:n}}catch{return{reachable:!1,ok:!1,isAmpService:!1,version:"",expectedVersion:B,versionMismatch:!1,port:n}}}async function Mt(e,t,{timeoutMs:n=1500}={}){let o=Number(t);if(!await Le(e,o))return{ok:!1,reason:"unverified"};let s="";try{s=vn(yn(e,o))}catch{return{ok:!1,reason:"unverified"}}if(!ut(s))return{ok:!1,reason:"unverified"};let r=String(Date.now()),i=bn(),a=ko(s,r,i);try{let l=await fetch(`http://127.0.0.1:${o}/__amp/admin/shutdown`,{method:"POST",headers:{"X-AMP-Timestamp":r,"X-AMP-Nonce":i,"X-AMP-Shutdown-Proof":a},signal:AbortSignal.timeout(n),redirect:"error"}),c=await l.json().catch(()=>null);return l.ok?{ok:!0,shuttingDown:!0,data:c}:l.status===409?{ok:!1,reason:"busy",status:409,data:c}:l.status===404?{ok:!1,reason:"unsupported",status:404}:{ok:!1,reason:"http_error",status:l.status,data:c}}catch{return{ok:!1,reason:"unreachable"}}}async function Pt(e,t=3e3){let n=Date.now()+t;for(;Date.now()<n;){if(!await et(e,{timeoutMs:250}))return!0;await new Promise(o=>setTimeout(o,100))}return!await et(e,{timeoutMs:250})}var wn=20,Eo=e=>`${e||Je()}.diagnostics.json`;function ge(e){let n=String(e||"").replace(/\s+/g," ").trim().replace(/\bsk-[A-Za-z0-9_-]{10,}\b/g,"sk-***").replace(/\bAIza[0-9A-Za-z_-]{10,}\b/g,"AIza***").replace(/\bgh[pousr]_[A-Za-z0-9]{10,}\b/g,"gh***");return n.length>240?`${n.slice(0,237)}...`:n}function xn(e){try{let t=Eo(e);if(!Ao.existsSync(t))return{lastModelTests:[],lastRepair:null};let n=JSON.parse(Ao.readFileSync(t,"utf8"));return{lastModelTests:Array.isArray(n?.lastModelTests)?n.lastModelTests.slice(0,wn):[],lastRepair:n?.lastRepair&&typeof n.lastRepair=="object"?n.lastRepair:null}}catch{return{lastModelTests:[],lastRepair:null}}}function Co(e,t){try{ue(Eo(e),JSON.stringify({lastModelTests:Array.isArray(t.lastModelTests)?t.lastModelTests.slice(0,wn):[],lastRepair:t.lastRepair||null},null,2)+`
`)}catch{}}function tt(e,t={}){let n=String(t.model||"").trim();if(!n)return null;let o=String(t.providerId||"").trim(),s={model:n,providerId:o,providerName:String(t.providerName||"").trim(),kind:t.kind==="tools"?"tools":"chat",ok:!!t.ok,status:Number.isFinite(Number(t.status))?Number(t.status):t.ok?200:0,latencyMs:Number.isFinite(Number(t.latencyMs))?Math.max(0,Math.round(Number(t.latencyMs))):0,error:t.ok?"":ge(t.error||"Test failed"),testedAt:new Date().toISOString()},r=xn(e),i=l=>`${l.providerId||""}::${l.model.toLowerCase()}::${l.kind}`,a=r.lastModelTests.filter(l=>i(l)!==i(s));return a.unshift(s),Co(e,{...r,lastModelTests:a.slice(0,wn)}),s}function Vr(e,t){let n=xn(e);Co(e,{...n,lastRepair:t})}function zr(e,t,n,o){return n?.url?n.url:o?.url?o.url:pe(`http://127.0.0.1:${e?.gatewayPort||18349}`)}async function Te(e,t={}){let n=ie(e),o=t.configPath,s=(t.platform||process.platform)==="win32",r=Number(n.gatewayPort)||18349,i=n.gatewayEnabled!==!1,a=t.externalRouter||await be(n),l=t.gatewayInfo||null,c=xn(o),d=!!l?.running,m=l?.url||"",y=!!(l?.ownershipVerified??(d&&!l?.ownershipConflict)),g=!!l?.ownershipConflict,p=typeof l?.version=="string"?l.version:"",u=Number.isFinite(Number(l?.inFlightRequests))?Number(l.inFlightRequests):0,f=l?.updateDeferred||"",x=l?.lastError?ge(l.lastError):"";if(i&&t.probeGateway!==!1){let C=await je(r,{timeoutMs:t.timeoutMs||800});if(C.reachable)await Le(o,r)&&C.isAmpService?(d=!0,m=`http://127.0.0.1:${r}`,y=!0,g=!1,p=C.version||p,u=C.inFlightRequests||0):l?.running||(d=!1,y=!1,g=!0);else if(!l?.running){let K=await et(r,{timeoutMs:250});d=!1,y=!1,g=K}}let b=!!(d&&p&&p!==B),A=zr(n,t,a,{url:m}),S=!!((o||process.env.AMP_CONFIG_PATH||t.envStore)&&!t.ideSettingsPath&&!n.ideSettingsPath),v=De(n,{...t,configPath:o,gatewayUrl:A}),I=v.desktop||{},k=v.cli||{},w=S?{installed:!1,inSync:!1,isolated:!0}:v.ide||{},_=I.persistentEnv||{},P=I.startupGateway||{},T=I.scheduledTask||null,N=!!(_.enabled||I.installed||P.installed||n.syncedAgyModelKeys.length>0||w.inSync),G=t.env||process.env,q=!!(t.checkProcessEnv||t.inHostContext||process.env.ANTIGRAVITY_SIDECAR_WEB_PORT),H=typeof G.GOOGLE_GEMINI_BASE_URL=="string"?G.GOOGLE_GEMINI_BASE_URL.trim():"",D=!!(typeof G.GEMINI_API_KEY=="string"&&G.GEMINI_API_KEY.trim()),j=H===A,O={checked:q,hasBaseUrl:!!H,matchesTargetUrl:j,hasApiKey:D},E=[],U=!1,L="",h=C=>{U=!0,L||(L=C)};i&&g?E.push({code:"GATEWAY_OWNERSHIP_CONFLICT",severity:"error",message:`Port ${r} is occupied by a listener whose AMP ownership could not be verified.`,action:"check-port"}):i&&!d&&!a.detected&&E.push({code:"GATEWAY_OFFLINE",severity:N?"error":"warning",message:x||`Local AMP gateway on 127.0.0.1:${r} is offline.`,action:"repair"}),b&&E.push({code:"GATEWAY_VERSION_MISMATCH",severity:"warning",message:f==="busy"?`Gateway v${p} is running (plugin v${B}); restart deferred while a request is active.`:`Gateway v${p} is running while plugin v${B} is installed.`,action:"restart-gateway"}),N&&s&&(_.enabled&&!_.hasApiKey?E.push({code:"DESKTOP_ENV_MISSING_KEY",severity:"error",message:"Windows User Environment is missing GEMINI_API_KEY (causes 'api key is required' errors).",action:"repair"}):_.enabled&&_.urlDrift&&E.push({code:"DESKTOP_ENV_URL_DRIFT",severity:"warning",message:"Windows User Environment gateway URLs are out of sync.",action:"repair"}),I.inSync===!1&&E.push({code:"LAUNCHER_OUT_OF_SYNC",severity:"warning",message:"Antigravity Desktop launcher scripts are missing or outdated.",action:"repair"}),!a.detected&&!P.inSync&&E.push({code:"STARTUP_GATEWAY_MISSING",severity:"warning",message:"Windows Startup gateway auto-start script is missing or outdated.",action:"repair"}),T?.registered&&!T.healthy&&E.push({code:"SCHEDULED_TASK_BROKEN",severity:"warning",message:"Legacy Windows Scheduled Task LncAmpGatewayDaemon needs silent path repair.",action:"repair"})),k.error&&E.push({code:"CLI_SYNC_ERROR",severity:"error",message:ge(k.error),action:"check-cli"}),w.error?E.push({code:"IDE_SYNC_ERROR",severity:"error",message:ge(w.error),action:"check-ide"}):N&&w.installed&&!w.inSync&&E.push({code:"IDE_OUT_OF_SYNC",severity:"warning",message:"Antigravity IDE settings are out of sync.",action:"repair"}),q&&N&&_.enabled&&(D?j||(E.push({code:"RESTART_REQUIRED_ENV_DRIFT",severity:"warning",message:`Antigravity process environment points to ${H||"(unset)"} instead of ${A}. Restart Antigravity.`,action:"restart-antigravity"}),h("Restart Antigravity so the running process picks up the updated gateway URL.")):(E.push({code:"RESTART_REQUIRED_MISSING_ENV",severity:"error",message:"Antigravity is running without GEMINI_API_KEY in its process environment. Restart Antigravity.",action:"restart-antigravity"}),h("Restart Antigravity so the running process picks up GEMINI_API_KEY=amp-local."))),t.settingsChanged?h("Configuration changed. Restart Antigravity to apply the updated environment."):!U&&c.lastRepair?.restartRequired&&(q&&D&&j||h(c.lastRepair.restartReason||"Restart Antigravity to apply recent AMP repairs."));let M=n.providers.filter(C=>C.enabled!==!1),R=n.customModels.filter(C=>C.enabled!==!1&&M.some(K=>K.id===C.providerId));return{ok:!E.some(C=>C.severity==="error"),checkedAt:new Date().toISOString(),pluginVersion:B,optedIn:N,externalRouter:a,targetUrl:A,gateway:{enabled:i,running:d,url:m||(i?`http://127.0.0.1:${r}`:""),version:p,expectedVersion:B,versionMismatch:b,ownershipVerified:y,ownershipConflict:g,inFlightRequests:u,updateDeferred:f,lastError:x},desktop:{launcherInstalled:!!I.installed,launcherInSync:!!I.inSync,persistentEnvEnabled:!!_.enabled,persistentEnvInSync:!!_.inSync,checkedLiveEnv:!!_.checkedLiveEnv,hasApiKey:!!_.hasApiKey,apiKeyManaged:!!_.apiKeyManaged,urlDrift:!!_.urlDrift,startupGatewayInstalled:!!P.installed,startupGatewayInSync:!!P.inSync,scheduledTask:T,processEnv:O},cli:{syncedCount:Number(k.syncedCount||0),error:k.error?ge(k.error):""},ide:{installed:!!w.installed,inSync:!!w.inSync,error:w.error?ge(w.error):""},providers:{total:n.providers.length,enabled:M.length,withKeyCount:M.filter(C=>!!C.apiKey).length,enabledModels:R.length},lastModelTests:c.lastModelTests,lastRepair:c.lastRepair,restartRequired:U,restartReason:L,issues:E}}async function Ge(e,t={}){let n=ie(e),o=t.configPath,s=t.force===!0;if(!s&&!t.envStore&&(o||process.env.AMP_CONFIG_PATH)){let f=await Te(n,t);return{ok:f.ok,skipped:!0,reason:"isolated-config",repaired:!1,actions:[],errors:[],restartRequired:f.restartRequired,before:f,after:f}}let r=await Te(n,t);if(!s&&!r.optedIn)return{ok:r.ok,skipped:!0,reason:"not-opted-in",repaired:!1,actions:[],errors:[],restartRequired:r.restartRequired,before:r,after:r};if(r.gateway.ownershipConflict)return{ok:!1,skipped:!0,reason:"ownership-conflict",repaired:!1,actions:[],errors:["Gateway port ownership could not be verified; repair aborted."],restartRequired:r.restartRequired,before:r,after:r};let i=[],a=[],l=null,c=!1,d=Number(n.gatewayPort)||18349;if(n.gatewayEnabled!==!1&&t.allowGatewayRestart!==!1){if(r.gateway.versionMismatch&&r.gateway.ownershipVerified){let f=await Mt(o,d);if(l=f,f.ok){let x=await Pt(d,3e3);x&&typeof t.ensureGateway=="function"?(await t.ensureGateway(),i.push(`Restarted gateway from v${r.gateway.version} to v${B}`)):x||a.push("Gateway shutdown was accepted but the port did not close in time.")}else f.reason==="busy"?i.push(`Deferred gateway restart (v${r.gateway.version} -> v${B}): active request in flight.`):f.reason==="unsupported"&&a.push(`Running gateway v${r.gateway.version} predates safe remote restart. Restart the gateway once to load v${B}.`)}else if(!r.gateway.running&&!r.externalRouter.detected&&typeof t.ensureGateway=="function")try{await t.ensureGateway(),i.push("Started local AMP gateway")}catch(f){a.push(ge(f?.message||f))}}let m=(t.platform||process.platform)==="win32",y=r.targetUrl,g={...t,configPath:o,gatewayUrl:y,useExternalRouter:!!r.externalRouter.url};if(m&&(s||!r.desktop.launcherInSync||r.desktop.persistentEnvEnabled&&!r.desktop.persistentEnvInSync||!r.externalRouter.detected&&!r.desktop.startupGatewayInSync||r.desktop.scheduledTask?.registered&&!r.desktop.scheduledTask?.healthy))try{let x=mn(n,{...g,forceBroadcast:!!(s||r.desktop.urlDrift||!r.desktop.hasApiKey)});x.settingsChanged&&(x.envChanged&&(c=!0),i.push(x.envChanged?"Repaired Windows Desktop env, launcher & Startup gateway":"Repaired Windows Desktop launcher / Startup gateway"))}catch(x){a.push(`Desktop repair: ${ge(x?.message||x)}`)}if(!r.ide.isolated&&!r.ide.error&&r.ide.installed&&(s||!r.ide.inSync))try{an(n,{...g,settingsPath:void 0}).settingsChanged&&(c=!0,i.push("Repaired Antigravity IDE settings"))}catch(f){a.push(`IDE repair: ${ge(f?.message||f)}`)}if(!r.cli.error&&(s||n.syncedAgyModelKeys.length>0))try{let f=dt(n,g);f.ok===!1?a.push(`CLI repair: ${ge(f.error||"failed")}`):f.settingsChanged&&(c=!0,i.push("Repaired Antigravity CLI custom models"))}catch(f){a.push(`CLI repair: ${ge(f?.message||f)}`)}let p=i.length>0||c,u=await Te(n,{...t,settingsChanged:c,gatewayInfo:l?.reason==="busy"?{...t.gatewayInfo||r.gateway,updateDeferred:"busy"}:t.gatewayInfo||(p?void 0:r.gateway)});return(i.length>0||a.length>0||c)&&Vr(o,{at:new Date().toISOString(),actions:i,errors:a,restartRequired:u.restartRequired,restartReason:u.restartReason}),{ok:a.length===0&&u.ok,skipped:!1,repaired:p,settingsChanged:c,actions:i,errors:a,gatewayRestart:l,restartRequired:u.restartRequired,restartReason:u.restartReason,before:r,after:u}}import{execFile as $n}from"node:child_process";import Bn from"node:fs";import Ms from"node:http";import{fileURLToPath as Ps}from"node:url";import Yr from"node:http";import Xr from"node:https";import Oe from"node:crypto";var Sn=class{#e=new Map;constructor({threshold:t=3,cooldownMs:n=3e4,now:o=Date.now}={}){this.threshold=t,this.cooldownMs=n,this.now=o}acquire(t){let n=this.#e.get(t)||{failures:0,openedAt:null,probe:!1,generation:0,lastStatus:503};if(n.openedAt!==null){if(n.probe||this.now()-n.openedAt<this.cooldownMs)return null;n.probe=!0}this.#e.set(t,n);let o=n.generation,s=!1;return r=>{s||o!==n.generation||(s=!0,r===429||r>=500&&r<600?(n.lastStatus=r,(++n.failures>=this.threshold||n.probe)&&(n.openedAt=this.now(),n.generation++)):(n.failures=0,n.probe&&n.generation++,n.openedAt=null),n.probe=!1)}}lastStatus(t){return this.#e.get(t)?.lastStatus||503}};function Mo(e){let t=e?.generateContentRequest||e?.generate_content_request||e?.request||e,n=t?.contents||t?.messages||t?.input||[];return[...It(t?.systemInstruction?.parts||t?.system_instruction?.parts),...It(t?.system),...Array.isArray(n)?n.flatMap(o=>{let s=o?.parts||o?.content;return typeof s=="string"?[{text:s}]:Array.isArray(s)?s:o?.type?[o]:[]}):[]]}function It(e){return Array.isArray(e)?e:[]}function Po(e){return Mo(e).some(t=>t&&(t.inlineData||t.inline_data||t.fileData||t.file_data||t.image_url||t.image||["image","image_url","input_image","video","video_url","input_video","file","input_file","document","input_audio","audio"].includes(t.type)))}function Tt(e){let t=e?.generateContentRequest||e?.generate_content_request||e?.request||e;return Math.ceil(Buffer.byteLength(JSON.stringify({contents:t?.contents??t?.messages??t?.input??t?.prompt,system:t?.systemInstruction??t?.system_instruction??t?.system??t?.instructions,tools:t?.tools??t?.functionDeclarations??t?.function_declarations}))/4)}function Jr(e,t){let n=e?.generateContentRequest||e?.generate_content_request||e?.request||e,o=n?.contents||n?.messages||n?.input,s=c=>Array.isArray(c)?c.length>0:!!c;if([n?.tools,n?.functionDeclarations,n?.function_declarations,n?.functions].some(s)||Po(e)||Tt(e)>4e3||Array.isArray(o)&&o.some(c=>s(c?.tool_calls)||c?.role==="tool")||Mo(e).some(c=>c?.functionCall||c?.functionResponse||c?.function_call||c?.function_response))return!1;let r=It(o).filter(c=>c?.role==="user").at(-1),i=r?r.parts??r.content:typeof o=="string"?o:o===void 0?n?.prompt:void 0,a=[t,e?.model,n?.model,e?.tier,e?.metadata?.tier,e?.metadata?.requestType];return e?.metadata?.utility===!0||a.some(c=>typeof c=="string"&&/\bflash[-_]lite\b/i.test(c))?!0:[...a,...typeof i=="string"?[i]:It(i).filter(c=>!c?.role&&!c?.thought).map(c=>c?.text)].some(c=>typeof c=="string"&&(/^\s*\/compact(?:\s|$)/i.test(c)||/^\s*(?:(?:please\s+)?(?:generate|create|write|provide|suggest)\s+(?:only\s+)?(?:a\s+)?(?:short\s+|brief\s+|concise\s+)?(?:conversation\s+|chat\s+|session\s+)?title\b|title[-_ ]generation\b|you are a title generator\b)/i.test(c)))}function Io(e,{enabled:t=!0,skipCache:n=!1}={}){if(!t||n)return e;let o=structuredClone(e);typeof o.system=="string"&&o.system&&(o.system=[{type:"text",text:o.system}]);let s=o.messages||[],r=s.filter(c=>c.role==="user").slice(-2);for(let c of r)typeof c.content=="string"&&c.content&&(c.content=[{type:"text",text:c.content}]);let i=[o.system?.at?.(-1),o.tools?.at(-1),...r.map(c=>c.content?.at?.(-1))],l=4-[o,...Array.isArray(o.system)?o.system:[],...o.tools||[],...s.flatMap(c=>Array.isArray(c.content)?c.content:[])].filter(c=>c?.cache_control).length;for(let c of i)l>0&&c&&typeof c=="object"&&!c.cache_control&&(c.cache_control={type:"ephemeral"},l--);return o}var Lt=class{constructor({circuitBreaker:t=new Sn}={}){this.circuitBreaker=t}route(t,n,o){let s=Qe(t,n),r=t.routing?.backgroundModel&&Jr(o,n);return r&&(s=Qe(t,t.routing.backgroundModel)),(s.modelMeta.supportsImages===!1||s.modelMeta.supportsImages!==!0&&!/(?:gemini|claude|gpt-4o|gpt-[56]|vision|[/-]vl\b)/i.test(s.modelId))&&t.routing?.multimodalModel&&Po(o)&&(s=Qe(t,t.routing.multimodalModel)),{target:s,effort:r?"minimal":s.effort,skipCache:!!r}}};var Rt="c2tpcF90aG91Z2h0X3NpZ25hdHVyZV92YWxpZGF0b3I=";function Lo(e){return typeof e=="string"&&/^(?:amp-|agy-openai-reasoning-v1:|agy-anthropic-sig-v1:|agy-raw-sig-v1:)/.test(e)}var Ot=class{#e=new Map;#t=0;#n=0;constructor({maxEntries:t=500,ttlMs:n=18e5,now:o=Date.now}={}){this.maxEntries=Number.isSafeInteger(t)&&t>0?t:500,this.ttlMs=Number.isFinite(n)&&n>0?n:18e5,this.now=o}set(t,n){for(this.prune(),this.#e.delete(t),this.#e.set(t,{value:n,expires:this.now()+this.ttlMs});this.#e.size>this.maxEntries;)this.#e.delete(this.#e.keys().next().value);return this}get(t){let n=this.#e.get(t);if(this.#e.delete(t),!n||n.expires<=this.now()){this.#n++;return}return this.#e.set(t,n),this.#t++,n.value}delete(t){return this.#e.delete(t)}prune(){let t=this.#e.size,n=this.now();for(let[o,s]of this.#e)s.expires<=n&&this.#e.delete(o);return t-this.#e.size}stats(){return this.prune(),{size:this.#e.size,maxEntries:this.maxEntries,ttlMs:this.ttlMs,hits:this.#t,misses:this.#n}}};var kn=new Map;function Ut(e,{method:t="GET",headers:n={},body:o=null,timeoutMs:s=45e3,signal:r,onEvent:i}={}){return new Promise((a,l)=>{let c;try{c=new URL(e)}catch(p){return l(new Error(`Invalid upstream URL "${e}": ${p.message}`))}let d=c.protocol==="https:"?Xr:Yr,m=o==null?null:Buffer.isBuffer(o)?o:Buffer.from(typeof o=="string"?o:JSON.stringify(o),"utf8"),y={...n};m&&!y["Content-Length"]&&!y["content-length"]&&(y["Content-Length"]=String(m.length));let g=d.request(c,{method:t,headers:y,timeout:s,signal:r},p=>{if(i&&p.statusCode>=200&&p.statusCode<300&&/^text\/event-stream\b/i.test(p.headers["content-type"]||""))return Qr(p,i).then(x=>a({status:p.statusCode,headers:p.headers,data:x}),l);let u=[],f=0;p.on("error",l),p.on("data",x=>{if(f+=x.length,f>32*1024*1024)return p.destroy(new Error("Provider response exceeds limit"));u.push(x)}),p.on("end",()=>{let x=Buffer.concat(u).toString("utf8"),b=null;try{b=x?JSON.parse(x):null}catch{b=null}a({status:p.statusCode||200,headers:p.headers,data:b,rawText:x})})});g.on("error",l),g.on("timeout",()=>g.destroy(new Error(`Request timed out after ${s}ms`))),m&&m.length>0&&g.write(m),g.end()})}async function Qr(e,t){e.setEncoding("utf8");let n="",o=0,s=async r=>{let i=r.split(/\r?\n/).filter(l=>l.startsWith("data:")).map(l=>l.slice(5).trimStart()).join(`
`);if(!i||i==="[DONE]")return;let a=JSON.parse(i);if(!Ke(a))throw new Error("Invalid provider stream event.");if(a?.error||a?.type==="error")throw new Error("Provider returned a streaming error.");await t(a)};for await(let r of e){if(o+=Buffer.byteLength(r),o>32*1024*1024)throw new Error("Provider response exceeds limit");n+=r;let i;for(;i=/\r?\n\r?\n/.exec(n);)await s(n.slice(0,i.index)),n=n.slice(i.index+i[0].length)}return n.trim()&&await s(n),t.result()}function To(e,t,n,o){let s=new Map,r=new Map,i={},a={},l=!1,c=!1,d=new Set,m=async(g,p)=>{let u=l&&!d.has(g)?`
`:"";d.add(g),l=!0,await t({index:0,text:u+p,usage:a})},y=async g=>{let p=await n?.(e,g);if(e==="openai"){i.id=g.id||i.id,i.model=g.model||i.model,g.usage&&(a=g.usage);for(let[u,f]of Y(g.choices).entries()){let x=f.index??u,b=s.get(x)||{index:x,message:{role:"assistant",content:"",reasoning_content:""},calls:new Map};s.set(x,b);let A=f.delta||f.message||{};typeof A.content=="string"&&A.content&&(b.message.content+=A.content,p||await t({index:x,text:A.content,usage:a})),b.message.reasoning_content+=A.reasoning_content||"";for(let S of Y(A.tool_calls)){let v=S.index??0,I=b.calls.get(v)||pt("","","");I.id||=S.id,I.function.name+=S.function?.name||"",I.function.arguments+=S.function?.arguments||"",b.calls.set(v,I),!p&&o&&I.id&&I.function.name&&await o({index:x,usage:a,id:I.id,...I.function})}b.finish_reason=f.finish_reason||b.finish_reason}return}if(g.type==="message_start")i=g.message||{},a={...i.usage};else if(g.type==="content_block_start"){let u=g.content_block;if(!u)return;r.set(g.index,{...u}),!p&&u.type==="text"&&u.text&&await m(g.index,u.text),!p&&u.type==="tool_use"&&await o?.({index:0,usage:a,id:u.id,name:u.name,arguments:""})}else if(g.type==="content_block_delta"){let u=r.get(g.index);if(!u)return;let f=g.delta;f?.type==="text_delta"&&f.text?(u.text=(u.text||"")+f.text,p||await m(g.index,f.text)):f?.type==="input_json_delta"?(u.partial=(u.partial||"")+f.partial_json,p||await o?.({index:0,usage:a,id:u.id,name:u.name,arguments:u.partial})):f?.type==="thinking_delta"&&(u.thinking=(u.thinking||"")+f.thinking)}else g.type==="message_delta"?(i.stop_reason=g.delta?.stop_reason,a={...a,...g.usage}):g.type==="message_stop"&&(c=!0)};return y.result=()=>{if(e==="anthropic"){if(!c||!i.stop_reason)throw Object.assign(new Error("Truncated Anthropic stream: missing message_stop or stop reason."),{code:"AMP_TRUNCATED_MESSAGES_STREAM"});return{...i,usage:a,content:[...r.values()].map(({partial:g,...p})=>g!==void 0?{...p,input:Ke(g)}:p)}}if(!s.size||[...s.values()].some(g=>!g.finish_reason))throw new Error("Incomplete OpenAI stream.");return{...i,object:"chat.completion",usage:a,choices:[...s.values()].map(({calls:g,...p})=>(g.size&&(p.message.tool_calls=[...g.values()]),p))}},y}var Y=e=>Array.isArray(e)?e:[],Ro={type:"object",properties:{}};function Ke(e){try{let t=typeof e=="string"?JSON.parse(e):e;return t&&typeof t=="object"&&!Array.isArray(t)?t:null}catch{return null}}function Bt(e,t,n){return{type:"function",function:{name:e,...t?{description:t}:{},parameters:n||Ro}}}function pt(e,t,n){return{id:e,type:"function",function:{name:t,arguments:typeof n=="string"?n:JSON.stringify(n??{})}}}function $t(e){return{type:"image_url",image_url:{url:e}}}function Zr(e){return e?.type==="url"&&e.url?$t(e.url):e?.type==="base64"&&e.data?$t(`data:${e.media_type};base64,${e.data}`):null}function Oo(e){return typeof e=="string"?e?[{type:"text",text:e}]:[]:Y(e).flatMap(t=>{if(t?.type==="text"&&t.text)return[{type:"text",text:t.text}];if(t?.type==="image_url"){let n=t.image_url?.url||t.image_url,o=typeof n=="string"&&n.match(/^data:(image\/[^;,]+);base64,(.+)$/s);if(o)return[{type:"image",source:{type:"base64",media_type:o[1],data:o[2]}}];if(typeof n=="string"&&/^https?:\/\//i.test(n))return[{type:"image",source:{type:"url",url:n}}];throw new Error("Anthropic requires an inline image or HTTP(S) image URL.")}if(t?.type==="file"){if(t.file?.file_data&&/^data:application\/pdf;base64,/i.test(t.file.file_data))return[{type:"document",source:{type:"base64",media_type:"application/pdf",data:t.file.file_data.split(",")[1]}}];if(/^https?:\/\//i.test(t.file?.file_url||""))return[{type:"document",source:{type:"url",url:t.file.file_url}}];throw new Error("Anthropic requires an inline PDF or HTTP(S) document URL.")}if(t?.type==="video_url"||t?.type==="input_audio")throw new Error("This Anthropic adapter cannot translate video or audio.");return[]})}function An(e){return e.every(t=>t.type==="text")?e.map(t=>t.text).join(`
`):e}function Fe(e={}){e||={};let t=Number(e.cached_tokens??e.cache_read_input_tokens??e.prompt_tokens_details?.cached_tokens??e.input_tokens_details?.cached_tokens)||0,n=Number(e.prompt_tokens??(Number(e.input_tokens)||0)+(Number(e.cache_read_input_tokens)||0)+(Number(e.cache_creation_input_tokens)||0))||0,o=Number(e.completion_tokens??e.output_tokens)||0;return{...e,prompt_tokens:n,completion_tokens:o,cached_tokens:t,total_tokens:Number(e.total_tokens)||n+o}}function No(e){let t=e.inlineData||e.inline_data,n=e.fileData||e.file_data;if(!t&&!n)return null;let o=(t||n).mimeType||(t||n).mime_type||"",s=t?`data:${o};base64,${t.data}`:n.fileUri||n.file_uri;if(!s)throw new Error("Media part is missing its data or URI.");return/^image\//i.test(o)?$t(s):/^video\//i.test(o)?{type:"video_url",video_url:{url:s}}:t&&/^audio\/(?:mpeg|mp3|wav)$/i.test(o)?{type:"input_audio",input_audio:{data:t.data,format:/wav$/i.test(o)?"wav":"mp3"}}:{type:"file",file:t?{file_data:s,filename:o==="application/pdf"?"input.pdf":"input"}:{file_url:s}}}function Nt(e){return Array.isArray(e)?e.map(Nt):!e||typeof e!="object"?e:Object.fromEntries(Object.entries(e).map(([t,n])=>[t,t==="type"&&typeof n=="string"&&/^(?:OBJECT|ARRAY|STRING|NUMBER|INTEGER|BOOLEAN|NULL)$/.test(n)?n.toLowerCase():t==="properties"&&n&&typeof n=="object"?Object.fromEntries(Object.entries(n).map(([o,s])=>[o,Nt(s)])):Nt(n)]))}function es(e){let t=e.response,n=Y(e.parts),o=[],s=[];for(let i of n){if(!i||typeof i!="object")continue;if(typeof i.text=="string"){o.push(i.text);continue}let a=No(i);if(a){s.push(a);continue}try{o.push(JSON.stringify(i))}catch{o.push(String(i))}}let r;return t!=null?typeof t=="string"?r=[t,...o].filter(Boolean).join(`
`):typeof t=="object"&&!Array.isArray(t)&&Object.keys(t).length===0&&o.length>0?r=o.join(`
`):o.length>0?r=typeof t=="object"&&!Array.isArray(t)?JSON.stringify({...t,partsText:o.join(`
`)}):JSON.stringify({response:t,partsText:o.join(`
`)}):r=JSON.stringify(t):o.length>0?r=o.join(`
`):e.output!==void 0?r=typeof e.output=="string"?e.output:JSON.stringify(e.output):e.result!==void 0?r=typeof e.result=="string"?e.result:JSON.stringify(e.result):s.length>0?r="[Tool returned media attachment]":r="{}",{text:r||"{}",media:s}}function Uo(e,{replayCache:t,replayScope:n=""}={}){let o=[],s=e?.systemInstruction||e?.system_instruction,r=Y(s?.parts).map(u=>u?.text).filter(u=>typeof u=="string").join(`
`);r&&o.push({role:"system",content:r});let i=[],a=null,l=()=>{if(!i.length)return;let u=a||o.at(-1),f=i.filter(x=>x.result);if(u){f.length?u.tool_calls=f.map(b=>b.chat):delete u.tool_calls;let x=i.filter(b=>!b.result).map(b=>`[Earlier tool call ${b.chat.function.name}]`).join(`
`);x&&(u.content=`${u.content||""}
${x}`.trimStart())}o.push(...f.map(x=>x.result)),i=[],a=null};for(let u of Y(e?.contents)){let f=u.role==="model"?"assistant":"user",x=[],b=[],A=[],S=[];for(let v of Y(u.parts)){if(!v||typeof v!="object")continue;let I=v.functionCall||v.function_call,k=v.functionResponse||v.function_response;if(I?.name&&f==="assistant"){let w=typeof I.id=="string"&&I.id.length<=100&&t?.get(`${n}:${I.id}`),_=w?.name===I.name?w.upstreamId:I.id||`call_${Oe.randomUUID().replace(/-/g,"")}`;b.push({chat:pt(_,I.name,I.args),externalId:I.id})}else if(k&&typeof k=="object")S.push(k);else if(typeof v.text=="string"&&!v.thought)x.push({type:"text",text:v.text});else{let w=No(v);w&&x.push(w)}}if(!(!x.length&&!b.length&&!S.length)){if(S.length){for(let v of S){let I=-1;v.id&&(I=i.findIndex(_=>!_.result&&(_.externalId===v.id||_.chat.id===v.id)&&(!v.name||_.chat.function.name===v.name))),I<0&&v.name&&(I=i.findIndex(_=>!_.result&&_.chat.function.name===v.name&&(!v.id||!_.externalId||v.id===_.externalId||v.id===_.chat.id))),I<0&&v.name&&(I=i.findIndex(_=>!_.result&&_.chat.function.name===v.name)),I<0&&!v.name&&(I=i.findIndex(_=>!_.result));let{text:k,media:w}=es(v);I>=0?i[I].result={role:"tool",tool_call_id:i[I].chat.id,content:k}:A.push({type:"text",text:`[Earlier tool result ${v.name||v.id||"tool"}] ${k}`}),x.push(...w)}if(x.length===0&&A.length===0&&b.length===0&&i.some(v=>!v.result))continue;l()}else l();if(x.length||b.length||A.length){let v={role:f,content:An([...x,...A])||(b.length?null:""),...b.length?{tool_calls:b.map(I=>I.chat)}:{}};o.push(v),b.length&&(i=b,a=v)}}}l();let c=[...Y(e?.tools).flatMap(u=>Y(u?.functionDeclarations||u?.function_declarations)),...Y(e?.functionDeclarations||e?.function_declarations)].filter(u=>u?.name).map(u=>Bt(u.name,u.description,u.parametersJsonSchema||u.parameters_json_schema||Nt(u.parameters))),d=e?.toolConfig?.functionCallingConfig||e?.tool_config?.function_calling_config,m=String(d?.mode||"").toUpperCase(),y=Y(d?.allowedFunctionNames||d?.allowed_function_names),g=m==="ANY"||m==="VALIDATED"?m==="ANY"?"required":"auto":m==="NONE"?"none":"auto",p=e?.generationConfig||e?.generation_config||{};return{messages:o,tools:(m==="ANY"||m==="VALIDATED")&&y.length?c.filter(u=>y.includes(u.function.name)):c,toolChoice:g,maxTokens:Number(p.maxOutputTokens??p.max_output_tokens)||4096,temperature:p.temperature,effort:String(p.thinkingConfig?.thinkingLevel||p.thinking_config?.thinking_level||"").toLowerCase()}}function $o(e,t,{replayCache:n,replayScope:o="",estimatedPromptTokens:s=0}={}){let r=Fe(e?.usage),i=Number(s)>0?Math.round(Number(s)):0,a=r.prompt_tokens<=0||i>=4096&&r.prompt_tokens<Math.floor(i*.5)?i:r.prompt_tokens,l=r.completion_tokens,c=a===r.prompt_tokens?r.total_tokens:a+l;return{candidates:Y(e?.choices).map((d,m)=>{let y=[],g=d.message||{};typeof g.content=="string"&&g.content&&y.push({text:g.content});for(let p of Y(g.tool_calls)){let u=Ke(p?.function?.arguments);if(!p?.function?.name||!u)continue;let f=p.id;if(n&&typeof f=="string"&&f.length<=512){let x=`amp-${Oe.randomUUID()}`;n.set(`${o}:${x}`,{upstreamId:f,name:p.function.name}),f=x}y.push({functionCall:{...f?{id:f}:{},name:p.function.name,args:u},thoughtSignature:Rt})}return y.length||y.push({text:""}),{index:d.index??m,content:{role:"model",parts:y},finishReason:d.finish_reason==="length"?"MAX_TOKENS":d.finish_reason==="content_filter"?"SAFETY":"STOP"}}),usageMetadata:{promptTokenCount:a,candidatesTokenCount:l,totalTokenCount:c,cachedContentTokenCount:r.cached_tokens},modelVersion:t}}function Bo(e){let t=String(e?.baseUrl||"").toLowerCase(),n=String(e?.id||"").toLowerCase();return t.includes("agents-hub.lengoc.me")||t.includes(":8380")||n==="lnc-agents-hub"}function _n(e,t={}){let n={Accept:"application/json",...t},o=String(e?.apiKey||"").trim();return o&&(n.Authorization=`Bearer ${o}`,n["x-api-key"]=o),Bo(e)&&(n["X-LNC-App-Id"]||(n["X-LNC-App-Id"]="antigravity-mp"),n["X-LNC-Client"]||(n["X-LNC-Client"]="antigravity-multi-provider")),n}function ts(e){let t=String(e?.protocol||"auto").toLowerCase();if(t==="openai"||t==="anthropic")return t;let n=String(e?.baseUrl||"").toLowerCase();return kn.has(n)?kn.get(n):n.includes("api.anthropic.com")||n.endsWith("/anthropic")?"anthropic":"openai"}function En(e){return typeof e=="string"?e:Array.isArray(e)?e.map(t=>typeof t=="string"?t:typeof t?.text=="string"?t.text:"").filter(Boolean).join(`
`):""}function Do(e,t){let n=[];typeof e?.instructions=="string"&&e.instructions.trim()&&n.push({role:"system",content:e.instructions.trim()});let o=e?.input;if(typeof o=="string")n.push({role:"user",content:o});else if(Array.isArray(o)){for(let r of o)if(r){if(r.type==="function_call"&&r.name){let i=pt(r.call_id||r.id||`call_${Oe.randomUUID()}`,r.name,r.arguments),a=n.at(-1);a?.role==="assistant"&&a.tool_calls?a.tool_calls.push(i):n.push({role:"assistant",content:null,tool_calls:[i]})}else if(r.type==="function_call_output"&&r.call_id)n.push({role:"tool",tool_call_id:r.call_id,content:typeof r.output=="string"?r.output:JSON.stringify(r.output??{})});else if(r.role){let i=Array.isArray(r.content)?An(r.content.flatMap(a=>a?.type==="input_image"&&a.image_url?[$t(a.image_url)]:typeof a?.text=="string"?[{type:"text",text:a.text}]:typeof a=="string"?[{type:"text",text:a}]:[])):En(r.content);n.push({role:r.role==="developer"?"system":r.role,content:i})}}}n.length===0&&n.push({role:"user",content:""});let s={model:t,messages:n,stream:!!e?.stream,tools:Y(e?.tools).filter(r=>r?.type==="function"&&r.name).map(r=>Bt(r.name,r.description,r.parameters)),tool_choice:e?.tool_choice?.type==="function"?{type:"function",function:{name:e.tool_choice.name}}:e?.tool_choice};if(Number(e?.max_output_tokens)>0&&(s.max_tokens=Number(e.max_output_tokens)),typeof e?.temperature=="number"&&(s.temperature=e.temperature),e?.reasoning?.effort){let r=String(e.reasoning.effort).toLowerCase();s.reasoning_effort=r}return s}function jo(e,t){let n=[];if(typeof e?.system=="string"&&e.system.trim())n.push({role:"system",content:e.system.trim()});else if(Array.isArray(e?.system)){let o=En(e.system).trim();o&&n.push({role:"system",content:o})}for(let o of Y(e?.messages)){if(!o||!o.role)continue;let s=o.role==="assistant"?"assistant":"user";if(typeof o.content=="string"){n.push({role:s,content:o.content});continue}let r=[],i=[];for(let a of Y(o.content)){if(a?.type==="text"&&r.push({type:"text",text:a.text}),a?.type==="image"){let l=Zr(a.source);l&&r.push(l)}if(a?.type==="tool_use"&&i.push(pt(a.id,a.name,a.input)),a?.type==="tool_result"){let l=typeof a.content=="string"?a.content:JSON.stringify(a.content??"");n.push({role:"tool",tool_call_id:a.tool_use_id,content:l})}}(r.length||i.length)&&n.push({role:s,content:An(r)||null,...i.length?{tool_calls:i}:{}})}return n.length===0&&n.push({role:"user",content:""}),{model:t,messages:n,max_tokens:Number(e?.max_tokens)>0?Number(e.max_tokens):4096,temperature:e?.temperature,reasoning_effort:e?.output_config?.effort||"",tools:Y(e?.tools).filter(o=>o?.name).map(o=>Bt(o.name,o.description,o.input_schema)),tool_choice:{auto:"auto",any:"required",none:"none",tool:{type:"function",function:{name:e?.tool_choice?.name}}}[e?.tool_choice?.type]}}function ns(e,t,n){let o=[],s=[];for(let a of e?.messages||[]){if(!a||!a.role)continue;if(a.role==="system"||a.role==="developer"){let d=En(a.content).trim();d&&o.push(d);continue}let l=a.role==="assistant"?"assistant":"user",c=a.role==="tool"?[{type:"tool_result",tool_use_id:a.tool_call_id,content:typeof a.content=="string"?a.content:Oo(a.content)}]:Oo(a.content);for(let d of Y(a.tool_calls)){let m=Ke(d?.function?.arguments);m&&d.id&&d.function.name&&c.push({type:"tool_use",id:d.id,name:d.function.name,input:m})}c.length&&(s.at(-1)?.role===l?s.at(-1).content.push(...c):s.push({role:l,content:c}))}for(let a=0;a<s.length;a++){let l=s[a];if(l.role==="assistant"){let c=new Set(Y(s[a+1]?.content).filter(d=>d.type==="tool_result").map(d=>d.tool_use_id));l.content=l.content.map(d=>d.type==="tool_use"&&!c.has(d.id)?{type:"text",text:`[Earlier tool call ${d.name}]`}:d)}else{let c=new Set(Y(s[a-1]?.content).filter(m=>m.type==="tool_use").map(m=>m.id)),d=l.content.filter(m=>m.type==="tool_result"&&c.has(m.tool_use_id));l.content=[...d,...l.content.filter(m=>!d.includes(m)).map(m=>m.type==="tool_result"?{type:"text",text:`[Earlier tool result] ${typeof m.content=="string"?m.content:JSON.stringify(m.content)}`}:m)]}}s.length===0&&s.push({role:"user",content:"Hello"});let r={model:t,max_tokens:Number(e?.max_tokens)>0?Number(e.max_tokens):4096,messages:s,stream:!!e?.stream};if(o.length>0&&(r.system=o.join(`

`)),typeof e?.temperature=="number"&&(r.temperature=e.temperature),e?.reasoning_effort){let a=String(e.reasoning_effort).toLowerCase();r.output_config={effort:{minimal:"low",xhigh:"max"}[a]||a}}let i=Y(e?.tools).filter(a=>a?.function?.name);if(i.length){r.tools=i.map(({function:l})=>({name:l.name,...l.description?{description:l.description}:{},input_schema:l.parameters||Ro}));let a=e.tool_choice;typeof a=="string"&&["auto","required","none"].includes(a)?r.tool_choice={type:a==="required"?"any":a}:a?.function?.name&&(r.tool_choice={type:"tool",name:a.function.name})}return Io(r,n)}function os(e,t){let n=Array.isArray(e?.content)?e.content:[],o=[],s=[];for(let a of n)a&&(a.type==="text"&&typeof a.text=="string"&&a.text?o.push(a.text):a.type==="thinking"&&typeof a.thinking=="string"&&s.push(a.thinking));let r={role:"assistant",content:o.join(`
`)};s.length>0&&(r.reasoning_content=s.join(`
`));let i=n.filter(a=>a?.type==="tool_use"&&a.name&&Ke(a.input)).map(a=>pt(a.id,a.name,a.input));return i.length&&(r.tool_calls=i,r.content||(r.content=null)),{id:e?.id?String(e.id).replace(/^msg_/,"chatcmpl-"):`chatcmpl-${Oe.randomBytes(8).toString("hex")}`,object:"chat.completion",created:Math.floor(Date.now()/1e3),model:t||e?.model||"external-model",choices:[{index:0,message:r,finish_reason:i.length?"tool_calls":e?.stop_reason==="max_tokens"?"length":"stop"}],usage:Fe(e?.usage)}}function Dt(e,t){let n=Array.isArray(e?.choices)?e.choices[0]:null,o=n?.message||{},s=[];o.reasoning_content&&s.push({type:"thinking",thinking:String(o.reasoning_content)}),o.content&&s.push({type:"text",text:o.content});for(let i of Y(o.tool_calls)){let a=Ke(i?.function?.arguments);a&&i.function.name&&s.push({type:"tool_use",id:i.id,name:i.function.name,input:a})}let r=Fe(e?.usage);return s.length||s.push({type:"text",text:""}),{id:`msg_${Oe.randomBytes(10).toString("hex")}`,type:"message",role:"assistant",model:t||e?.model||"external-model",content:s,stop_reason:s.some(i=>i.type==="tool_use")?"tool_use":n?.finish_reason==="length"?"max_tokens":"end_turn",stop_sequence:null,usage:{input_tokens:r.input_tokens??Math.max(0,r.prompt_tokens-r.cached_tokens),output_tokens:r.completion_tokens,cache_read_input_tokens:r.cached_tokens,...r.cache_creation_input_tokens!==void 0?{cache_creation_input_tokens:r.cache_creation_input_tokens}:{}}}}function jt(e,t){let n=`resp_${Oe.randomBytes(10).toString("hex")}`,o=`msg_${Oe.randomBytes(10).toString("hex")}`,r=(Array.isArray(e?.choices)?e.choices[0]:null)?.message||{},i=typeof r.content=="string"?r.content:"",{prompt_tokens:a,completion_tokens:l,cached_tokens:c,total_tokens:d}=Fe(e?.usage),m=Y(r.tool_calls).map(y=>({id:`fc_${Oe.randomUUID().replace(/-/g,"")}`,type:"function_call",status:"completed",call_id:y.id,name:y.function?.name,arguments:y.function?.arguments}));return{id:n,object:"response",created_at:Math.floor(Date.now()/1e3),status:"completed",model:t||e?.model||"external-model",output:[...i||!m.length?[{id:o,type:"message",status:"completed",role:"assistant",content:[{type:"output_text",text:i,annotations:[]}]}]:[],...m],output_text:i,usage:{input_tokens:a,output_tokens:l,total_tokens:d,input_tokens_details:{cached_tokens:c}}}}async function Go(e,t=2e4){let n=_n(e),o=Bo(e),s=lt(e.baseUrl,o?"/v1/models?capability=chat&model_format=bare":"/v1/models"),r=lt(e.baseUrl,"/v1beta/models"),[i,a]=await Promise.all([Ut(s,{method:"GET",headers:n,timeoutMs:t}).catch(l=>({status:0,data:null,error:l.message})),o?Promise.resolve({status:0,data:null}):Ut(r,{method:"GET",headers:n,timeoutMs:8e3}).catch(()=>({status:0,data:null}))]);if((i.status<200||i.status>=300)&&(a.status<200||a.status>=300)){let l=i.data?.error?.message||i.error||i.rawText?.slice(0,200)||`HTTP ${i.status}`,c=e.apiKey?String(l).split(e.apiKey).join("[redacted]"):l;throw new Error(`Failed to fetch models from ${e.name||e.baseUrl}: ${c}`)}return{status:i.status||a.status||200,models:Qn(i.data,a.data,e)}}async function xe(e,{model:t,providerId:n="",messages:o=null,prompt:s="",system:r="",effort:i="",maxTokens:a=4096,temperature:l=void 0,timeoutMs:c=9e4,tools:d=[],toolChoice:m,skipCache:y=!1,onDelta:g,onProviderEvent:p,onToolDelta:u,signal:f}={}){let{modelId:x,provider:b,effort:A}=Qe(e,t,n),S=[];r&&S.push({role:"system",content:String(r)}),Array.isArray(o)&&o.length>0?S.push(...o):S.push({role:"user",content:String(s||"")});let v={model:x,messages:S,max_tokens:Number(a)>0?Number(a):4096};g&&(v.stream=!0),typeof l=="number"&&(v.temperature=l),(i||A)&&(v.reasoning_effort=String(i||A).toLowerCase()),d.length&&(v.tools=d,m&&(v.tool_choice=m));let I=ts(b),k=Date.now(),w={max:"xhigh",xhigh:"high"},_=async(L=v.reasoning_effort,h=!0)=>{let M=lt(b.baseUrl,"/v1/chat/completions"),R={...v};L?R.reasoning_effort=L:delete R.reasoning_effort,g&&h&&(R.stream_options={include_usage:!0});let C=await Ut(M,{method:"POST",headers:_n(b,{"Content-Type":"application/json",...g?{Accept:"text/event-stream, application/json"}:{}}),body:R,timeoutMs:c,signal:f,onEvent:g&&To("openai",g,p,u)}).catch(()=>({status:502,data:null,transportFailed:!0}));if(C.status===400){let K=String(C.data?.error?.message||C.rawText||"");if(R.stream_options&&/stream_options|include_usage/i.test(K))return _(L,!1);if(L){let F=w[String(L).toLowerCase()]||"";return _(F,h)}}return{res:C,protocolUsed:"openai"}},P=async()=>{let L=lt(b.baseUrl,"/v1/messages"),h=e.routing?.promptCacheControl!==!1&&!y,M=ns(v,x,{enabled:e.routing?.promptCacheControl!==!1,skipCache:y});return{res:await Ut(L,{method:"POST",headers:_n(b,{"Content-Type":"application/json","anthropic-version":"2023-06-01",...h?{"anthropic-beta":"prompt-caching-2024-07-31"}:{},...g?{Accept:"text/event-stream, application/json"}:{}}),body:M,timeoutMs:c,signal:f,onEvent:g&&To("anthropic",g,p,u)}).catch(C=>({status:502,data:null,transportFailed:!0,truncatedStream:C.code==="AMP_TRUNCATED_MESSAGES_STREAM"})),protocolUsed:"anthropic"}},T;I==="anthropic"?(T=await P(),(T.res.status===404||T.res.status===405||T.res.status===501)&&b.protocol==="auto"&&(T=await _())):(T=await _(),(T.res.status===404||T.res.status===405||T.res.status===501)&&b.protocol==="auto"&&(T=await P()));let N=Date.now()-k,{res:G,protocolUsed:q}=T,H=G.status>=200&&G.status<300,D=G.data,j=L=>!!(L&&typeof L=="object"&&!Array.isArray(L)),O=j(D)&&!D.error&&(q==="anthropic"?Array.isArray(D.content)&&D.content.length&&D.content.every(L=>j(L)&&typeof L.type=="string"&&(L.type!=="text"||typeof L.text=="string")&&(L.type!=="tool_use"||typeof L.id=="string"&&L.id.length>0&&typeof L.name=="string"&&L.name.length>0&&j(L.input))):Array.isArray(D.choices)&&D.choices.length&&D.choices.every(L=>{let h=j(L?.message)?L.message:null;if(!h)return!1;let M=h.tool_calls;return M!=null&&(!Array.isArray(M)||!M.every(R=>j(R)&&typeof R.function?.name=="string"&&R.function.name.length>0&&typeof R.function?.arguments=="string"))?!1:typeof h.content=="string"&&h.content.length>0||Array.isArray(M)&&M.length>0||typeof h.reasoning_content=="string"&&h.reasoning_content.length>0||typeof h.refusal=="string"&&h.refusal.length>0||(h.content===null||h.content==="")&&L.finish_reason==="content_filter"}));if(H&&O){b.protocol==="auto"&&kn.set(b.baseUrl.toLowerCase(),q);let L=q==="anthropic"?os(G.data,x):{...G.data,usage:Fe(G.data.usage)},M=(Array.isArray(L.choices)?L.choices[0]:null)?.message||{},R=typeof M.content=="string"?M.content.trim():"",C=String(M.reasoning_content||M.reasoning||"").trim();return{ok:!0,status:G.status,model:x,providerId:b.id,providerName:b.name,protocol:q,latencyMs:N,text:R,thinking:C,chatCompletion:L,usage:{input_tokens:Number(L.usage?.prompt_tokens)||0,output_tokens:Number(L.usage?.completion_tokens)||0,cached_tokens:L.usage.cached_tokens,total_tokens:L.usage.total_tokens}}}let E=H?"Provider returned an invalid success response.":G.truncatedStream?"Truncated Anthropic stream: missing message_stop or stop reason.":G.transportFailed?"Provider request failed.":G.data?.error?.message||(typeof G.data?.error=="string"?G.data.error:"")||G.rawText?.slice(0,400)||`Upstream returned HTTP ${G.status}`,U=L=>e.providers.reduce((h,M)=>M?.apiKey?h.split(M.apiKey).join("[redacted]"):h,String(L));return{ok:!1,status:H?502:G.status||502,model:x,providerId:b.id,providerName:b.name,protocol:q,latencyMs:N,error:U(E),...G.truncatedStream?{truncatedStream:!0}:{}}}var Cn=[{id:"ollama",name:"Ollama",port:11434},{id:"lm-studio",name:"LM Studio",port:1234},{id:"vllm",name:"vLLM",port:8e3},{id:"llama-cpp",name:"llama.cpp",port:8080},{id:"cliproxyapi",name:"CLIProxyAPI (CPA)",port:8317},{id:"litellm",name:"LiteLLM Proxy",port:4e3}].map(e=>({...e,baseUrl:`http://127.0.0.1:${e.port}/v1`,protocol:"openai"}));async function Gt({timeoutMs:e=750,fetchImpl:t=globalThis.fetch}={}){return Promise.all(Cn.map(async n=>{try{let o=await t(`${n.baseUrl}/models`,{signal:AbortSignal.timeout(e),redirect:"error",headers:{Accept:"application/json"}});if(o.status===401||o.status===403)return await o.body?.cancel(),{...n,detected:!0,requiresAuth:!0,status:o.status};if(o.ok){let s=await o.json();if(Array.isArray(s?.data)||Array.isArray(s?.models))return{...n,detected:!0,requiresAuth:!1,status:o.status}}else await o.body?.cancel();return{...n,detected:!1,status:o.status}}catch{return{...n,detected:!1,status:0}}}))}async function Kt(e,t,{providerId:n="",timeoutMs:o=25e3}={}){let s="amp_echo",r="amp-tool-check",i=[Bt(s,"Echo a supplied diagnostic string.",{type:"object",properties:{value:{type:"string"}},required:["value"],additionalProperties:!1})];try{let a=await xe(e,{model:t,providerId:n,timeoutMs:o,maxTokens:256,skipCache:!0,tools:i,prompt:`Call ${s} with value "${r}". Do not answer with text.`}),l=Y(a.chatCompletion?.choices?.[0]?.message?.tool_calls),c=a.ok&&l.some(d=>d?.type==="function"&&typeof d.id=="string"&&d.id&&d.function?.name===s&&Ke(d.function.arguments)?.value===r);return{ok:!!c,supported:!!c,model:a.model,providerId:a.providerId,protocol:a.protocol,status:a.status,latencyMs:a.latencyMs,...c?{}:{error:a.ok?"Model did not return the expected JSON tool call.":a.error}}}catch{return{ok:!1,supported:!1,error:"Tool probe could not reach a configured model."}}}import ws from"node:http";import Vo from"node:https";import{pipeline as rs}from"node:stream/promises";import{brotliDecompressSync as ss,gunzipSync as as,inflateSync as is}from"node:zlib";var mt=["https://daily-cloudcode-pa.googleapis.com","https://cloudcode-pa.googleapis.com"],Ft=["https://aicode.googleapis.com"],gt=["https://generativelanguage.googleapis.com"],zo=32*1024*1024,ls=/:(generateContent|streamGenerateContent|countTokens)\/*$/,cs=new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0}),te=e=>e&&typeof e=="object"&&!Array.isArray(e),Ko=e=>Array.isArray(e)?e:[],Jo=["request","generateContentRequest","generate_content_request","body","payload"],Yo=[...Jo,"generationConfig","generation_config"],Xo=6,ds=["contents","systemInstruction","system_instruction","cachedContent","cached_content","generationConfig","generation_config","tools","toolConfig","tool_config"],us=["text","functionCall","function_call","functionResponse","function_response","inlineData","inline_data","fileData","file_data","executableCode","executable_code","codeExecutionResult","code_execution_result"],Ht=e=>/^\/(?:v1internal[:/]|exa\.|google\.internal\.cloud\.code)/.test(e),nt=e=>/^\/(?:(?:upload\/)?v1(?:alpha|beta)\/(?:auth_tokens|models|files|cachedContents|corpora|tunedModels)(?:\/|:|$)|\$rpc\/google\.ai\.generativelanguage\.|ws\/google\.ai\.generativelanguage\.)/.test(e),qt=e=>!nt(e)&&/^\/(?:v1alpha[:/]|v1beta:|v1main[:/])/.test(e);function Fo(e,t){let n={maxOutputLength:zo};switch(String(t||"").trim().toLowerCase()){case"gzip":return as(e,n);case"br":return ss(e,n);case"deflate":return is(e,n);case"":case"identity":return e;default:throw new Error("Unsupported content encoding")}}function*Pn(e,t=0){if(te(e)){if(t>Xo)throw Object.assign(new Error("Generation envelope is too deeply nested"),{status:400});yield e;for(let n of Yo)yield*Pn(e[n],t+1)}}function ps(e,t){let n=!1;for(let o of Pn(e))for(let s of[o,o?.cachedContent,o?.cached_content])for(let r of[...Ko(s?.contents),s?.systemInstruction,s?.system_instruction])for(let i of Ko(r?.parts))if(!(!te(i)||!us.some(a=>Object.hasOwn(i,a))))for(let a of["thoughtSignature","thought_signature"])Lo(i[a])&&(Object.hasOwn(i,"functionCall")||Object.hasOwn(i,"function_call")?i[a]=Rt:delete i[a],n=!0);if(n)return{body:Buffer.from(JSON.stringify(e)),modified:n,strippedEncoding:!!t}}function he(e,t,n,o){return Object.hasOwn(e,t)||(e[t]=n),o(e[t])?e[t]:void 0}function In(e){let t=ie(e),n=new Set(t.providers.filter(o=>o.enabled&&o.baseUrl).map(o=>o.id));return t.customModels.filter(o=>o.enabled&&n.has(o.providerId))}var Mn={minimal:1,low:1,medium:2,high:3,xhigh:4,max:4},Ho={minimal:0,low:1,medium:2,high:3,xhigh:4,max:5};function fs(e,t){let n=ie(t),o=In(n),s=n.subModelPlacement||{},r=Object.keys(s).length>0,i=o.some(h=>h.placement==="hidden"),a=n.unifiedModelOrder&&n.unifiedModelOrder.length>0||typeof n.customModelsFirst=="boolean";if(!te(e)||!o.length&&!r&&!a)return e;let l=he(e,"models",{},te);if(!l)return e;let c=r||a?Zt(e):[],d=new Set(Object.values(l).map(h=>h?.model)),m=o.filter(h=>h.placement!=="hidden"),y=new Set(m.map(h=>`byom/${h.alias}`)),g=334,p=[],u=new Map,f=new Map;function x(h,M,R,C,K=h){if(Object.hasOwn(l,h))return h==="gemini-pro-orchestrator"&&te(l[h])&&(l[h].modelUrl=`gemini-api://http://127.0.0.1:${t?.gatewayPort||18349}/models/${K}`),!1;for(;g<=365&&d.has(`MODEL_PLACEHOLDER_M${g}`);)g++;if(g>365)return!1;let F=M.reasoningType!=="none",Q=M.supportsImages!==!1||!!t?.routing?.multimodalModel;return l[h]={model:`MODEL_PLACEHOLDER_M${g++}`,displayName:R,modelUrl:`gemini-api://http://127.0.0.1:${t?.gatewayPort||18349}/models/${K}`,maxTokens:M.autoCompactLimit>0?Math.min(M.contextWindow,M.autoCompactLimit):M.contextWindow,maxOutputTokens:M.maxOutputTokens,recommended:h!=="gemini-pro-orchestrator",supportsThinking:F,supportsThoughtCirculation:F,supportsImages:Q,supportedMimeTypes:{"text/plain":!0,...Q?{"image/png":!0,"image/jpeg":!0,"image/webp":!0,"image/gif":!0}:{}},apiProvider:"API_PROVIDER_GOOGLE_GEMINI",modelProvider:"MODEL_PROVIDER_GOOGLE",toolFormatterType:"TOOL_FORMATTER_TYPE_NONE",quotaInfo:{remainingFraction:1},...F?{thinkingLevel:Mn[C]||Mn.high}:{}},p.push(h),h!=="gemini-pro-orchestrator"&&(u.has(M.id)||u.set(M.id,[]),u.get(M.id).push(h),f.set(h,M.placement||"main")),!0}for(let h of m){let M=`byom/${h.alias}`,R=h.reasoningType!=="none"?[...new Set(h.effortLevels.length?h.effortLevels:[h.defaultEffort])].filter(C=>Object.hasOwn(Mn,C)).sort((C,K)=>Ho[C]-Ho[K]):[];if(R.length>1&&!Object.hasOwn(l,M)){let C=[],K=!1;for(let F of R){let Q=`${M}-${F}`,ce=F==="xhigh"?"Extra High":F[0].toUpperCase()+F.slice(1),ke=Object.hasOwn(l,Q);!y.has(Q)&&(x(Q,h,`${h.name} (${ce})`,F)||ke)&&(K=!0,C.push({thinkingSuffix:F,thinkingDisplayName:ce}),ke&&(u.has(h.id)||u.set(h.id,[]),u.get(h.id).includes(Q)||u.get(h.id).push(Q),f.set(Q,h.placement||"main")))}if(C.length){let F=he(e,"groupedModels",{},te);if(F&&!Object.hasOwn(F,M)){let Q=C.find(ce=>ce.thinkingSuffix===h.defaultEffort)?.thinkingSuffix||C[0].thinkingSuffix;F[M]={displayName:h.name,defaultThinkingSuffix:Q,supportedThinkingLevels:C}}}else K||x(M,h,h.name,h.defaultEffort)}else{let C=Object.hasOwn(l,M);x(M,h,h.name,h.defaultEffort),C&&(u.has(h.id)||u.set(h.id,[]),u.get(h.id).includes(M)||u.get(h.id).push(M),f.set(M,h.placement||"main"))}}let b=m.find(h=>h.roles.includes("orchestrator"));if(t?.routing?.unlockOrchestrator&&b&&x("gemini-pro-orchestrator",b,"Orchestrator",b.defaultEffort,`byom/${b.alias}`),!r&&!i&&!a){if(p.length){let h=he(e,"agentModelSorts",[],Array.isArray);if(!h)return e;let M=h.find(F=>te(F)&&/^recommended$/i.test(F.displayName));M||h.push(M={displayName:"Recommended"});let R=he(M,"groups",[],Array.isArray);if(!R)return e;let C=R.find(te);C||R.push(C={displayName:"Models"});let K=he(C,"modelIds",[],Array.isArray);K&&(C.modelIds=[...new Set([...K,...p])])}return e}let A=new Set,S=new Map,v=new Map;for(let h of c){let R=(s[h.id]||h.defaultPlacement||"main")==="hidden"?"hidden":"main";v.set(h.id,R);for(let C of[h.id,...h.memberKeys||[]])S.set(C,h.id),R==="hidden"&&A.add(C);if(R==="hidden"&&(s[h.id]==="hidden"||h.defaultPlacement==="main")){for(let C of h.memberKeys||[])delete l[C];te(e.groupedModels)&&delete e.groupedModels[h.id]}}let I=he(e,"agentModelSorts",[],Array.isArray);if(!I)return e;let k=I.find(h=>te(h)&&/^recommended$/i.test(h.displayName));k||I.push(k={displayName:"Recommended"});let w=he(k,"groups",[],Array.isArray);if(!w)return e;let _=w.find(te);_||w.push(_={displayName:"Models"});let P=w.findIndex((h,M)=>M>0&&te(h)&&/^more models$/i.test(h.displayName||"")),T=[...Array.isArray(_.modelIds)?_.modelIds:[],...P>=0&&Array.isArray(w[P].modelIds)?w[P].modelIds:[]].filter(h=>!A.has(h)),N=[];for(let h of c){if(v.get(h.id)!=="main")continue;let M=te(e.groupedModels)&&Object.hasOwn(e.groupedModels,h.id)?`${h.id}-${e.groupedModels[h.id]?.defaultThinkingSuffix||h.effortLevels?.[0]||"high"}`:h.memberKeys?.[0]||h.id;Object.hasOwn(l,M)?N.push(M):h.memberKeys?.[0]&&Object.hasOwn(l,h.memberKeys[0])&&N.push(h.memberKeys[0])}let G=[...new Set([...T,...N,...p.filter(h=>h!=="gemini-pro-orchestrator")])],q=n.customModelsFirst===!0,H=n.unifiedModelOrder||[],D=new Map(H.map((h,M)=>[h,M])),j=h=>{if(S.has(h))return S.get(h);for(let[M,R]of u.entries())if(R.includes(h))return M;return h},O=h=>/^byom\//i.test(h)||f.has(h),E=h=>{if(f.has(h))return f.get(h);let M=S.get(h);return M&&v.has(M)?v.get(M):"main"},L=(h=>h.slice().sort((M,R)=>{let C=j(M),K=j(R),F=D.has(C)?D.get(C):99999,Q=D.has(K)?D.get(K):99999;if(F!==Q)return F-Q;let ce=O(M),ke=O(R);return ce!==ke&&typeof n.customModelsFirst=="boolean"?q?ce?-1:1:ce?1:-1:0}))(G.filter(h=>E(h)!=="hidden"));return p.includes("gemini-pro-orchestrator")&&!L.includes("gemini-pro-orchestrator")&&L.push("gemini-pro-orchestrator"),_.modelIds=L,P>=0&&w.splice(P,1),e}function Qo(e,t,n){let o="orchestrator-model-roles",s=e.find(l=>l?.name===o),r={};if(s&&Object.hasOwn(s,"stringValue")){if(typeof s.stringValue!="string")return;try{r=JSON.parse(s.stringValue)}catch{return e}if(!te(r))return e}else if(s&&Object.keys(s).some(l=>/Value$/.test(l)))return;let i=JSON.stringify(r);for(let l of["orchestrator","executor"]){let c=he(r,`${l}s`,[],Array.isArray);if(!c)continue;let d=n.filter(m=>m.roles.includes(l)).map(m=>`byom/${m.alias}`);r[`${l}s`]=[...new Set(t?.routing?.unlockOrchestrator?[...d,...c]:[...c,...d])]}let a=JSON.stringify(r);s?i!==a&&(s.stringValue=a):e.push({name:o,stringValue:a})}function ms(e,t){let n=In(t).filter(o=>o.roles.length);if(te(e)&&n.length){let o=he(e,"flags",[],Array.isArray);o&&Qo(o,t,n)}return e}function gs(e,t){let n=In(t).filter(o=>o.roles.length);if(te(e)&&n.length){let o=he(e,"experimentConfig",{},te),s=o&&he(o,"experimentFlags",[],Array.isArray);s&&Qo(s,t,n)}return e}function ft(e,t=[]){let n=new Set(["host","connection","keep-alive","transfer-encoding","te","trailer","upgrade","proxy-authorization","proxy-authenticate",...String(e.connection||"").toLowerCase().split(/\s*,\s*/),...t]);return Object.fromEntries(Object.entries(e).filter(([o,s])=>s!==void 0&&!n.has(o)))}async function ht(e,t=zo){let n=[],o=0;for await(let s of e.iterator({destroyOnReturn:!1})){if(o+=s.length,o>t)throw e.resume(),Object.assign(new Error("Payload too large"),{status:413});n.push(s)}return Buffer.concat(n)}function hs(e,t,n){return new Promise((o,s)=>{let r=Vo.request(e,t,o);r.on("error",s),r.setTimeout(9e4,()=>r.destroy(new Error("Upstream timed out"))),r.end(n)})}function He(e,t,n){e.writeHead(t,{"Content-Type":"application/json; charset=utf-8"}),e.end(JSON.stringify(n))}function qo(e){let t=typeof e=="string"?ct(e):"";if(!t||!/^[\w.@-]+(?:\/[\w.@-]+)*$/.test(t)||/^(?:models|byom)$/i.test(t)||/^models\//i.test(t))throw Object.assign(new Error("Invalid generation model"),{status:422});return t}function ys(e){let t=/"(?:\\[\s\S]|[^"\\])*"|[{}\[\],]/g,n=[],o=!0;for(let s;s=t.exec(e);){let[r]=s;if(r==="{"||r==="[")n.push(o&&r==="{"&&n.length<=Xo?new Set:null),o=!1;else if(r==="}"||r==="]")n.pop(),o=!1;else if(r===",")o=!1;else if(n.at(-1)){let i=t.lastIndex;for(;/\s/.test(e[i]||"");)i++;if(e[i]!==":")continue;let a=JSON.parse(r);if(o=Yo.includes(a),a!=="model"&&!o)continue;let l=n.at(-1);if(l.has(a))throw Object.assign(new Error("Duplicate generation routing field"),{status:422});l.add(a)}}}function bs(e,t){if(!te(t))throw Object.assign(new Error("Expected a JSON request object"),{status:400});let n=[];for(let i of Pn(t))Object.hasOwn(i,"model")&&n.push(qo(i.model));if(n.some(i=>i!==n[0]))throw Object.assign(new Error("Conflicting generation models in request body"),{status:400});let o=t;for(;;){let i=Jo.filter(l=>Object.hasOwn(o,l));if(!i.length)break;let a=o[i[0]];if(i.length>1||!te(a)||ds.some(l=>Object.hasOwn(o,l)))throw Object.assign(new Error("Ambiguous generation envelope"),{status:422});o=a}let s=e.match(/^\/v1(?:internal|alpha|beta|main)\/models\/(.+):[^/:]+$/)?.[1];if(!s&&!/^\/v1(?:internal|alpha|beta|main):[^/:]+$/.test(e))throw Object.assign(new Error("Invalid generation path"),{status:422});let r=[...s?[qo(s)]:[],...n];if(!r[0]||r.some(i=>i!==r[0]))throw Object.assign(new Error("Missing or conflicting generation model"),{status:422});return{input:o,model:r[0]}}function Zo(e){let t=n=>{let o=String(n).trim().replace(/^bearer\s+/i,"");return/^amp-local$/i.test(o)||it(o)};for(let n of Object.keys(e))(n.startsWith("x-amp-")||String(e[n]).split(",").some(t))&&delete e[n];if(e.cookie){let n=e.cookie.split(";").map(o=>o.trim()).filter(o=>{let s=o.indexOf("="),r=o.slice(0,s).trim().toLowerCase(),i=o.slice(s+1).trim().replace(/^"|"$/g,"");try{i=decodeURIComponent(i)}catch{}return s>0&&r!==wt&&!/^amp[-_]/.test(r)&&!t(i)});n.length?e.cookie=n.join("; "):delete e.cookie}}function er(e){if(!e.search)return"";let t=e.search.slice(1).split("&").filter(Boolean).filter(n=>{let o=new URLSearchParams(n),[s="",r=""]=[...o.entries()][0]||[];if(/^(?:token$|(?:x[-_])?amp[-_])/i.test(s))return!1;let i=String(r).trim();return!(/^(?:key|api[_-]?key)$/i.test(s)&&(/^amp-local$/i.test(i)||it(i)))}).join("&");return t?`?${t}`:""}function Wo(e,t){return new Promise((n,o)=>{let s=Vo.request(e,t);s.once("upgrade",(r,i,a)=>n({upgraded:!0,res:r,socket:i,head:a})),s.once("response",r=>n({upgraded:!1,res:r})),s.once("error",o),s.setTimeout(3e4,()=>s.destroy(new Error("Upstream WebSocket handshake timed out"))),s.end()})}async function tr(e,t,n,{cloudCodeUpstreams:o=mt,aiCodeUpstreams:s=Ft,geminiApiUpstreams:r=gt,upgradeTransport:i=Wo,onDiagnostic:a}={}){let l=Date.now(),c;try{c=new URL(e.url||"/","http://127.0.0.1")}catch{t.end(`HTTP/1.1 400 Bad Request\r
Connection: close\r
\r
`);return}let d=c.pathname,m=er(c),y=ft(e.headers,["content-length","origin"]);Zo(y),y.connection="Upgrade",y.upgrade=e.headers.upgrade||"websocket";let p=/^\/ws\/google\.ai\.generativelanguage\./.test(d)||nt(d)?[{list:r,allowed:gt}]:qt(d)?[{list:s,allowed:Ft},{list:o,allowed:mt}]:[{list:o,allowed:mt},{list:r,allowed:gt}],u=[];for(let A of p){let S=Array.isArray(A.list)?A.list:[A.list];for(let v of S)u.push({base:v,allowed:A.allowed})}let f=502,x="Upstream WebSocket unavailable";for(let A=0;A<u.length;A++){let{base:S,allowed:v}=u[A],I;try{I=new URL(S)}catch{continue}if(!(i===Wo&&!v.includes(I.origin)||I.username||I.password||I.pathname!=="/"||I.search||I.hash)){I.pathname=d,I.search=m;try{let w=await i(I,{method:e.method||"GET",headers:y});if(w.upgraded){let{res:T,socket:N,head:G}=w,q=T.statusMessage||"Switching Protocols",H=[`HTTP/1.1 ${T.statusCode||101} ${q}`],D=Array.isArray(T.rawHeaders)?T.rawHeaders:[];if(D.length)for(let O=0;O<D.length;O+=2){let E=String(D[O]||""),U=String(D[O+1]??"");!E||/[\r\n]/.test(E)||/[\r\n]/.test(U)||H.push(`${E}: ${U}`)}else for(let[O,E]of Object.entries(T.headers||{})){if(E===void 0||/[\r\n]/.test(O))continue;let U=Array.isArray(E)?E:[E];for(let L of U)/[\r\n]/.test(String(L))||H.push(`${O}: ${L}`)}H.push("",""),t.setNoDelay?.(!0),N.setNoDelay?.(!0),t.write(H.join(`\r
`)),n&&n.length&&N.write(n),G&&G.length&&t.write(G),N.pipe(t),t.pipe(N);let j=()=>{N.destroyed||N.destroy(),t.destroyed||t.destroy()};N.on("error",j),t.on("error",j),N.on("close",j),t.on("close",j),a?.({kind:"ws-upgrade",method:e.method||"GET",path:d,upstream:I.host,status:101,latencyMs:Date.now()-l});return}let _=w.res;f=_?.statusCode||502;let P=Buffer.alloc(0);try{P=await ht(_,64*1024)}catch{}if(x=P.toString("utf8").slice(0,512)||`Upstream returned HTTP ${f}`,_?.destroy?.(),(f===404||f>=500)&&A+1<u.length)continue;break}catch(w){f=502,x=w?.message||"WebSocket upstream connection failed"}}}a?.({kind:"ws-upgrade-error",method:e.method||"GET",path:d,status:f,detail:x.slice(0,200),latencyMs:Date.now()-l});let b=JSON.stringify({error:{code:f,message:x}});t.destroyed||t.end(`HTTP/1.1 ${f} WebSocket Upgrade Failed\r
Content-Type: application/json; charset=utf-8\r
Content-Length: ${Buffer.byteLength(b)}\r
Connection: close\r
\r
`+b)}async function Ln(e,t,{cfg:n,cloudCodeUpstreams:o=mt,aiCodeUpstreams:s=Ft,geminiApiUpstreams:r=gt,handleByom:i,transport:a=hs,onDiagnostic:l}={}){let c=new URL(e.url,"http://127.0.0.1"),d=c.pathname,m;try{m=decodeURIComponent(d)}catch{return He(t,400,{error:{message:"Invalid request path"}})}let y=m.match(ls)?.[1],g={"/v1internal:fetchAvailableModels":fs,"/v1internal:listExperiments":ms,"/v1alpha:fetchConfig":gs}[d],p=new AbortController,u=()=>p.abort();t.once("close",u);let f;try{let x=await ht(e),b=ft(e.headers,["content-length"]);if(Zo(b),y){if(e.method!=="POST")return He(t,400,{error:{message:"Generation requires POST"}});let _,P;try{P=cs.decode(Fo(x,e.headers["content-encoding"])),_=JSON.parse(P)}catch(q){return He(t,q.code==="ERR_BUFFER_TOO_LARGE"?413:400,{error:{message:"Invalid generation body"}})}ys(P);let{input:T,model:N}=bs(m,_);if(/^byom\//i.test(N))return typeof i!="function"?He(t,503,{error:{message:"BYOM handler unavailable"}}):await i(T,N,y);e.headers["content-encoding"]&&(b["content-encoding"]=e.headers["content-encoding"]);let G=ps(_,b["content-encoding"]);if(G){x=G.body,G.strippedEncoding&&delete b["content-encoding"];for(let q of["content-md5","digest","content-digest"])delete b[q]}}g&&(b["accept-encoding"]="identity"),(x.length||e.headers["content-length"]!==void 0)&&(b["content-length"]=x.length);let A=Ht(d),S=!A&&nt(d),v=A?o:S?r:s,I=A?mt:S?gt:Ft,k=g&&["GET","POST"].includes(e.method),w=Array.isArray(v)?v:[v];for(let _ of k?w:w.slice(0,1)){let P=new URL(_);if(!I.includes(P.origin)||P.username||P.password||P.pathname!=="/"||P.search||P.hash)return He(t,502,{error:{message:"CloudCode upstream origin is not allowed"}});P.pathname=d,P.search=er(c);try{let T=await a(P,{method:e.method,headers:b,signal:p.signal},x);if(f?.destroy(),f=T,!k||!([401,403,404].includes(T.statusCode)||T.statusCode>=500))break}catch{if(p.signal.aborted)return}}if(!f)return l?.({kind:"http-proxy-error",method:e.method,path:d,status:502,detail:"Upstream unavailable"}),He(t,502,{error:{message:"CloudCode upstream unavailable"}});if(f.statusCode>=400&&l?.({kind:"http-proxy-status",method:e.method,path:d,status:f.statusCode}),g&&f.statusCode===200){let _=await ht(f),P;try{let T=JSON.parse(Fo(_,f.headers["content-encoding"]).toString("utf8"));d==="/v1internal:fetchAvailableModels"&&n?._recordLiveSub!==!1&&so(T,n?._configPath);let N=JSON.stringify(T);g(T,{...n,gatewayPort:t.socket?.localPort||n?.gatewayPort});let G=JSON.stringify(T);G!==N&&(P=Buffer.from(G))}catch{}return P?(t.writeHead(200,{...ft(f.headers,["content-encoding","content-length","content-md5","digest","content-digest","etag"]),"content-type":"application/json; charset=utf-8","content-length":P.length}),t.end(P)):(t.writeHead(200,ft(f.headers)),t.end(_))}t.writeHead(f.statusCode,ft(f.headers)),await rs(f,t)}catch(x){if(!t.headersSent&&!t.destroyed){let b=[400,413,422].includes(x.status)?x.status:502;He(t,b,{error:{message:b===502?"CloudCode proxy request failed":x.message}})}else t.writableEnded||t.destroy()}finally{t.off("close",u),f&&!f.complete&&f.destroy(),t.destroyed&&!t.writableEnded&&p.abort()}}import{randomUUID as nr}from"node:crypto";import{once as vs}from"node:events";function or(e,t,n,o){let s=nr().replace(/-/g,""),r={chat:`chatcmpl-${s}`,responses:`resp_${s}`,messages:`msg_${s}`}[t],i=`msg_${s}`,a=Math.floor(Date.now()/1e3),l={id:r,object:"chat.completion.chunk",created:a,model:n},c={id:r,object:"response",created_at:a,model:n},d={id:i,type:"message",status:"in_progress",role:"assistant",content:[]},m={type:"output_text",text:"",annotations:[]},y=new Set,g=new Map,p=0,u,f="",x=!1,b,A=!1,S=!1,v=!1,I,k=0,w,_=async(O,E)=>{if(e.destroyed||o.aborted)throw new Error("Client disconnected.");e.headersSent||e.writeHead(200,{"Content-Type":"text/event-stream; charset=utf-8","Cache-Control":"no-cache, no-transform"});let U=O==="[DONE]"?O:JSON.stringify(O);e.write(`${E?`event: ${E}
`:""}data: ${U}

`)||await vs(e,"drain",{signal:o})},P=(O,E)=>_({type:O,...t==="responses"?{sequence_number:k++}:{},...E},O),T=(O,E,U=null)=>_({...l,choices:[{index:O,delta:E,finish_reason:U}]});async function N(O){if(!A){if(A=!0,t==="responses"){let E={...c,status:"in_progress",output:[],usage:null};await P("response.created",{response:E}),await P("response.in_progress",{response:E})}else if(t==="messages"){let E=Fe(O);await P("message_start",{message:{id:r,type:"message",role:"assistant",model:n,content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:E.input_tokens??Math.max(0,E.prompt_tokens-E.cached_tokens),output_tokens:0,cache_read_input_tokens:E.cached_tokens,...E.cache_creation_input_tokens!==void 0?{cache_creation_input_tokens:E.cache_creation_input_tokens}:{}}}})}}}async function G({index:O,text:E,usage:U}){if(t==="chat"){y.has(O)||await T(O,{role:"assistant"}),y.add(O),E&&await T(O,{content:E});return}I??=O,O===I&&(await N(U),!(t==="messages"&&b)&&(S||(S=!0,u=p++,t==="messages"?await P("content_block_start",{index:u,content_block:{type:"text",text:""}}):(await P("response.output_item.added",{output_index:u,item:d}),await P("response.content_part.added",{item_id:i,output_index:u,content_index:0,part:m}))),E&&(f+=E,t==="messages"?await P("content_block_delta",{index:u,delta:{type:"text_delta",text:E}}):await P("response.output_text.delta",{item_id:i,output_index:u,content_index:0,delta:E,logprobs:[]}))))}async function q({index:O,usage:E,id:U,name:L,arguments:h}){if(t==="chat"||!U||!L||(I??=O,O!==I||t==="messages"&&b&&b.callId!==U))return;await N(E);let M=g.get(U);M||(M={callId:U,id:`fc_${nr().replace(/-/g,"")}`,index:p++,length:0},g.set(U,M),t==="messages"?(S&&!x&&(await P("content_block_stop",{index:u}),x=!0),b=M,await P("content_block_start",{index:M.index,content_block:{type:"tool_use",id:U,name:L,input:{}}})):await P("response.output_item.added",{output_index:M.index,item:{id:M.id,type:"function_call",status:"in_progress",call_id:U,name:L,arguments:""}}));let R=h.slice(M.length);R&&(M.length=h.length,t==="messages"?await P("content_block_delta",{index:M.index,delta:{type:"input_json_delta",partial_json:R}}):await P("response.function_call_arguments.delta",{item_id:M.id,output_index:M.index,delta:R}))}async function H(O){if(v)return t==="chat"&&await _("[DONE]"),t==="messages"&&await _(w,"message_stop"),e.end();if(t==="chat"){for(let[E,U]of O.choices.entries()){let L=U.index??E,{content:h,tool_calls:M,reasoning_content:R,refusal:C}=U.message;y.has(L)||await G({index:L,text:h}),R&&await T(L,{reasoning_content:R}),C&&await T(L,{refusal:C}),M?.length&&await T(L,{tool_calls:M.map((K,F)=>({index:F,...K}))}),await T(L,{},U.finish_reason||"stop")}await _({...l,choices:[],usage:O.usage}),await _("[DONE]")}else{let E=O.choices,U=E.find((h,M)=>(h.index??M)===I)||E[0],L={...O,choices:[U]};if(await N(O.usage),t==="messages"){let h=Dt(L,n),M=h.content;S&&!x&&await P("content_block_stop",{index:u}),b&&await P("content_block_stop",{index:b.index});let R=M.flatMap(C=>{if(C.type==="tool_use"&&g.has(C.id))return[];if(C.type!=="text"||!S)return[C];let K=C.text.slice(f.length);return K?[{...C,text:K}]:[]});for(let C of R){let K=p++,[F,Q,ce]=C.type==="tool_use"?["input","input_json_delta",JSON.stringify(C.input)]:C.type==="thinking"?["thinking","thinking_delta",C.thinking]:["text","text_delta",C.text];await P("content_block_start",{index:K,content_block:{...C,[F]:C.type==="tool_use"?{}:""}}),ce&&await P("content_block_delta",{index:K,delta:{type:Q,[C.type==="tool_use"?"partial_json":F]:ce}}),await P("content_block_stop",{index:K})}await P("message_delta",{delta:{stop_reason:h.stop_reason,stop_sequence:null},usage:h.usage}),await P("message_stop",{})}else{let h={...jt(L,n),...c},M=[];for(let R of h.output){let C;if(R.type==="message"){R.id=i;let K=R.content[0];S||await G({index:U.index??0,text:K.text}),C=u;let F={item_id:i,output_index:C,content_index:0};await P("response.output_text.done",{...F,text:K.text,logprobs:[]}),await P("response.content_part.done",{...F,part:K})}else{let K=g.get(R.call_id);C=K?.index??p++,K?R.id=K.id:await P("response.output_item.added",{output_index:C,item:{...R,arguments:"",status:"in_progress"}});let F={item_id:R.id,output_index:C},Q=R.arguments?.slice(K?.length||0);Q&&await P("response.function_call_arguments.delta",{...F,delta:Q}),await P("response.function_call_arguments.done",{...F,arguments:R.arguments,name:R.name})}await P("response.output_item.done",{output_index:C,item:R}),M[C]=R}h.output=M.filter(Boolean),await P("response.completed",{response:h})}}e.end()}async function D(O,E){return t==="chat"&&O==="openai"&&(Array.isArray(E?.choices)||E?.usage)?(v=!0,await _(E)):t==="messages"&&O==="anthropic"&&/^(?:message_(?:start|delta|stop)|content_block_(?:start|delta|stop)|ping)$/.test(E?.type)&&(v=!0,E.type==="message_stop"?w=E:await _(E,E.type)),v}async function j(O){await P("error",{error:{type:"api_error",message:O}}),e.end()}return{delta:G,finish:H,providerEvent:D,toolDelta:q,failTruncatedMessages:j}}var yt=[],Wt=[],ot=50;function qe(e){Wt.unshift({time:new Date().toISOString(),...e}),Wt.length>ot&&(Wt.length=ot)}function xs(){return[...Wt]}function Ae(e){yt.unshift({time:new Date().toISOString(),model:e.model||"unknown",provider:e.provider||"unknown",protocol:e.protocol||"auto",surface:e.surface||"gateway",status:e.status||200,latencyMs:Number(e.latencyMs)||0,tokens:Number(e.tokens??e.usage?.total_tokens)||0,cachedTokens:Number(e.cachedTokens??e.usage?.cached_tokens)||0,cacheHit:!!(e.cacheHit??(e.cachedTokens??e.usage?.cached_tokens)>0)}),yt.length>ot&&(yt.length=ot)}function Ss(){return[...yt]}function ks(e=yt){return e.reduce((t,n)=>({requests:t.requests+1,tokens:t.tokens+n.tokens,cachedTokens:t.cachedTokens+n.cachedTokens,cacheHits:t.cacheHits+Number(n.cacheHit)}),{requests:0,tokens:0,cachedTokens:0,cacheHits:0})}async function Re(e){let t=Ss();if(e?.shared&&/^http:\/\/127\.0\.0\.1:\d+$/.test(e.url||""))try{let n=await fetch(`${e.url}/usage`,{redirect:"error",signal:AbortSignal.timeout(600)});if(n.ok){let o=await n.json();o.service==="antigravity-multi-provider-gateway"&&Array.isArray(o.logs)&&(t=[...t,...o.logs.slice(0,ot)].sort((s,r)=>r.time.localeCompare(s.time)).slice(0,ot))}else await n.body?.cancel()}catch{}return{logs:t,usage:ks(t),diagnostics:xs()}}function rr(e,t){return!e||e===`http://${t}`||e==="null"?!0:/^(?:vscode-file|vscode-webview|file|app):\/\//i.test(String(e))}function Tn(e){let t=String(e||"").trim().replace(/^bearer\s+/i,"");return!t||/^amp-local$/i.test(t)||it(t)}function sr(e,t){if(e.headers?.authorization&&!Tn(e.headers.authorization)||e.headers?.["x-goog-api-key"]&&!Tn(e.headers["x-goog-api-key"]))return!0;let n=t?.searchParams?.get("key")||t?.searchParams?.get("api_key")||"";return!!(n&&!Tn(n)||t?.searchParams?.get("access_token"))}function _s(e,t){let n=ct(String(t||""));if(!n)return!1;if(/^byom\//i.test(n)||/^byom\//i.test(String(t||"")))return!0;let o=n.toLowerCase();return Array.isArray(e?.customModels)&&e.customModels.some(s=>{if(!s||s.enabled===!1)return!1;let r=String(s.id||"").toLowerCase(),i=String(s.alias||"").toLowerCase();return r===o||i===o?!0:!!(i&&o.startsWith(`${i}-`))})}async function ar(e){let t=(await ht(e)).toString("utf8");try{let n=t.trim()?JSON.parse(t):{};if(!n||typeof n!="object"||Array.isArray(n))throw new Error;return n}catch{throw new Error("Malformed JSON payload")}}function X(e,t,n){e.writeHead(t,{"Content-Type":"application/json; charset=utf-8"}),e.end(JSON.stringify(n))}function ir(e){return e===400?"INVALID_ARGUMENT":e===401?"UNAUTHENTICATED":e===403?"PERMISSION_DENIED":e===404?"NOT_FOUND":e===429?"RESOURCE_EXHAUSTED":e===503?"UNAVAILABLE":e===504?"DEADLINE_EXCEEDED":e>=500?"INTERNAL":"INVALID_ARGUMENT"}function As(e,t,n={}){return e!==429?[]:[{"@type":"type.googleapis.com/google.rpc.ErrorInfo",reason:/quota|insufficient|balance|credit|billing|exhaust/i.test(String(t||""))?"QUOTA_EXHAUSTED":"RATE_LIMIT_EXCEEDED",domain:"cloudcode-pa.googleapis.com",metadata:{...n.model?{model:String(n.model)}:{},...n.provider?{provider:String(n.provider)}:{}}}]}async function lr({host:e="127.0.0.1",port:t,configPath:n,cloudCodeUpstreams:o,aiCodeUpstreams:s,geminiApiUpstreams:r,cloudCodeTransport:i,wsUpgradeTransport:a,smartRouter:l=new Lt,replayCache:c=new Ot}={}){if(e!=="127.0.0.1")throw new Error("Gateway must bind to 127.0.0.1.");let d=$(n),m=Number(t!==void 0?t:d.gatewayPort||18349),y=Date.now(),g=_o(n),p=0;async function u(k,w,_,P,T,N,G=!1,q=!0){let H=(J,_e,br=ir(J),vr={})=>{let Fn=As(J,_e,vr);return X(T,J,{error:{code:J,message:_e,status:br,...Fn.length?{details:Fn}:{}}})},D,j,O;try{if(D=l.route(k,_,w),P==="countTokens"){let J=Tt(w);return X(T,200,{totalTokens:J})}O=JSON.stringify([D.target.provider.id,D.target.provider.baseUrl,D.target.modelId]),j=Uo(w,{replayCache:c,replayScope:O})}catch(J){return H(400,J.message,"INVALID_ARGUMENT")}let E=D.target.provider,U=`${E.id}::${D.target.modelId.toLowerCase()}`,L=l.circuitBreaker.acquire(U);if(!L){let J=l.circuitBreaker.lastStatus?.(U)===429?429:503;return Ae({model:D.target.modelId,provider:E.name,surface:N,status:J}),J===429?H(429,`Model quota exhausted or rate-limited (${D.target.modelId} on ${E.name}). Switch models or wait for quota reset.`,"RESOURCE_EXHAUSTED",{model:D.target.modelId,provider:E.name}):H(503,`Model ${D.target.modelId} on ${E.name} is cooling down after repeated errors.`,"UNAVAILABLE",{model:D.target.modelId,provider:E.name})}let h,M=Date.now(),R=P==="streamGenerateContent",C=new AbortController,K=()=>C.abort();T.once("close",K);let F=new Set,Q=J=>{if(T.destroyed)return;let _e=JSON.stringify(G?{response:J}:J);T.headersSent?q||T.write(","):(T.writeHead(200,{"Content-Type":q?"text/event-stream; charset=utf-8":"application/json; charset=utf-8","Cache-Control":"no-cache, no-transform"}),q||T.write("[")),T.write(q?`data: ${_e}

`:_e)};try{h=await xe(k,{...j,model:D.target.modelId,providerId:E.id,effort:D.effort||j.effort,skipCache:D.skipCache,signal:C.signal,onDelta:R?({index:J,text:_e})=>{F.add(J),Q({candidates:[{index:J,content:{role:"model",parts:[{text:_e}]}}],modelVersion:D.target.modelId})}:void 0})}catch{h={status:502,latencyMs:Date.now()-M,error:"Provider request failed."}}finally{T.off("close",K),L(C.signal.aborted?499:h?.status||502)}if(Ae({model:D.target.modelId,provider:E.name,protocol:h.protocol,surface:N,status:h.status,latencyMs:h.latencyMs,usage:h.usage}),T.destroyed)return;if(!h.ok){if(T.headersSent)return T.destroy();let J=h.status||502;return H(J,h.error,ir(J),{model:D.target.modelId,provider:E.name})}let ce=Tt(w),ke=$o(h.chatCompletion,h.model,{replayCache:c,replayScope:O,estimatedPromptTokens:ce});if(!R)return X(T,200,G?{response:ke}:ke);for(let J of ke.candidates)F.has(J.index)&&(J.content.parts=J.content.parts.filter(_e=>_e.functionCall));Q(ke),T.end(q?"":"]")}async function f(k,w){let _=v.address()?.port||m;if(!new Set([`127.0.0.1:${_}`,`localhost:${_}`,..._===80?["127.0.0.1","localhost"]:[]]).has(k.headers.host))return qe({kind:"host-rejected",method:k.method,path:k.url||"/",status:403}),X(w,403,{error:{message:"Invalid gateway host or origin."}});let T;try{T=new URL(k.url||"/",`http://${e}`)}catch{return X(w,400,{error:{message:"Invalid request URL."}})}let N=T.pathname,G=Ht(N)||qt(N)||nt(N),q=!k.headers.origin||k.headers.origin===`http://${k.headers.host}`;if(!q&&!(G&&rr(k.headers.origin,k.headers.host)))return qe({kind:"origin-rejected",method:k.method,path:N,origin:k.headers.origin,status:403}),X(w,403,{error:{message:"Invalid gateway host or origin."}});if(k.method==="GET"&&N==="/healthz/ownership"){if(!q)return X(w,403,{error:{message:"Invalid gateway host or origin."}});let j=g.sign(T.searchParams.get("challenge"));return j?(w.writeHead(204,{"X-AMP-Gateway-Proof":j,"Cache-Control":"no-store"}),w.end()):X(w,400,{error:"Invalid challenge"})}if(k.method==="GET"&&(N==="/health"||N==="/healthz")){let j=$(n);return X(w,200,{ok:!0,service:"antigravity-multi-provider-gateway",version:B,host:e,port:v.address()?.port||m,uptimeSec:Math.round((Date.now()-y)/1e3),rssMb:Math.round(process.memoryUsage().rss/(1024*1024)*10)/10,inFlightRequests:p,providersCount:j.providers.filter(O=>O.enabled!==!1).length,enabledModelsCount:j.customModels.filter(O=>O.enabled!==!1).length})}if(k.method==="POST"&&N==="/__amp/admin/shutdown")return k.headers.origin?X(w,403,{error:{message:"Cross-origin shutdown rejected."}}):g.verifyShutdown(k.headers["x-amp-timestamp"],k.headers["x-amp-nonce"],k.headers["x-amp-shutdown-proof"])?p>0?X(w,409,{ok:!1,busy:!0,inFlightRequests:p,version:B}):(w.once("finish",()=>{setTimeout(()=>{S()},25).unref?.()}),X(w,200,{ok:!0,shuttingDown:!0,version:B})):X(w,403,{ok:!1,error:"Invalid shutdown proof."});if(k.method==="GET"&&N==="/usage")return X(w,200,{service:"antigravity-multi-provider-gateway",...await Re()});if(Ht(N)||qt(N)){let j=$(n);return Ln(k,w,{cfg:{...j,_configPath:n},cloudCodeUpstreams:o,aiCodeUpstreams:s,geminiApiUpstreams:r,transport:i,onDiagnostic:qe,handleByom:(O,E,U)=>u(j,O,E,U,w,`gateway:${N}`,!0,!0)})}if(k.method==="GET"&&N==="/v1/models"){let O=$(n).customModels.filter(E=>E.enabled!==!1).map(E=>({id:E.id,object:"model",created:Math.floor(y/1e3),owned_by:E.providerName||"multi-provider",context_window:E.contextWindow,auto_compact_token_limit:E.autoCompactLimit}));return X(w,200,{object:"list",data:O})}let H={"/v1/chat/completions":"chat","/v1/responses":"responses","/v1/messages":"messages"}[N];if(k.method==="POST"&&H){let j=(U,L)=>X(w,U,{...H==="messages"?{type:"error"}:{},error:{...H==="messages"?{type:U<500?"invalid_request_error":"api_error"}:{},message:L}}),O=new AbortController,E=()=>O.abort();w.once("close",E);try{let U=await ar(k);if(H!=="responses"&&!Array.isArray(U.messages))return j(400,"`messages` must be an array.");let L=$(n),h=U.model||L.defaultModel,M=H==="responses"?Do(U,h):H==="messages"?jo(U,h):U,R=U.stream===!0?or(w,H,h,O.signal):null,C=await xe(L,{model:h,messages:M.messages,maxTokens:M.max_tokens||M.max_completion_tokens||4096,temperature:M.temperature,effort:M.reasoning_effort,tools:Array.isArray(M.tools)?M.tools:[],toolChoice:M.tool_choice,signal:O.signal,onDelta:R?.delta,onProviderEvent:R?.providerEvent,onToolDelta:R?.toolDelta});if(Ae({model:C.model,provider:C.providerName,protocol:C.protocol,surface:`gateway:${N}`,status:C.status,latencyMs:C.latencyMs,usage:C.usage}),w.destroyed)return;if(!C.ok)return w.headersSent&&H==="messages"&&C.truncatedStream?await R.failTruncatedMessages(C.error):w.headersSent?w.destroy():j(C.status||502,C.error);if(R)return await R.finish(C.chatCompletion);let K=H==="responses"?jt(C.chatCompletion,C.model):H==="messages"?Dt(C.chatCompletion,C.model):C.chatCompletion;return X(w,200,K)}catch(U){return w.destroyed?void 0:w.headersSent?w.destroy():j(U.status||400,U.message)}finally{w.off("close",E)}}if(k.method==="GET"&&N==="/v1beta/models"&&!sr(k,T)){if(!q)return X(w,403,{error:{message:"Invalid gateway host or origin."}});let O=$(n).customModels.filter(E=>E.enabled!==!1).map(E=>({name:`models/${E.id}`,displayName:E.name||E.id,inputTokenLimit:E.contextWindow||131072,outputTokenLimit:E.maxOutputTokens||8192,supportedGenerationMethods:["generateContent","streamGenerateContent","countTokens"]}));return X(w,200,{models:O})}let D=N.match(/^\/(?:v1beta\/)?models\/(.+):(generateContent|streamGenerateContent|countTokens)$/);if(k.method==="POST"&&D){let j=$(n),O="";try{O=decodeURIComponent(D[1])}catch{return X(w,400,{error:{code:400,message:"Malformed model name",status:"INVALID_ARGUMENT"}})}let E=D[2];if(_s(j,O)||!sr(k,T)){if(!q)return X(w,403,{error:{message:"Invalid gateway host or origin."}});try{let L=await ar(k);return await u(j,L,O,E,w,`gateway:/v1beta/models/${E}`,!1,T.searchParams.get("alt")!=="json")}catch(L){let h=L.status||400;return w.headersSent?w.destroy():X(w,h,{error:{code:h,message:L.message,status:"INVALID_ARGUMENT"}})}}}if(nt(N)){let j=$(n);return Ln(k,w,{cfg:{...j,_configPath:n},cloudCodeUpstreams:o,aiCodeUpstreams:s,geminiApiUpstreams:r,transport:i,onDiagnostic:qe,handleByom:(O,E,U)=>u(j,O,E,U,w,`gateway:${N}`,!1,!0)})}return qe({kind:"route-not-found",method:k.method,path:N,status:404}),X(w,404,{error:{message:`Route not found: ${k.method} ${N}`}})}let x=new Set,b=k=>{try{let w=new URL(k||"/",`http://${e}`).pathname;return w!=="/health"&&w!=="/healthz"&&w!=="/healthz/ownership"&&w!=="/__amp/admin/shutdown"&&w!=="/usage"}catch{return!1}},A=null,S=()=>(A||(A=new Promise(k=>{g.remove();for(let w of x)w.destroyed||w.destroy();x.clear(),v.close(()=>k()),v.closeIdleConnections?.()})),A),v=ws.createServer((k,w)=>{let _=b(k.url);_&&p++,f(k,w).catch(()=>{w.destroyed||w.writableEnded||(w.headersSent?w.destroy():X(w,500,{error:{message:"Gateway request failed."}}))}).finally(()=>{_&&p>0&&p--})});v.on("upgrade",(k,w,_)=>{x.add(w),w.once("close",()=>x.delete(w));let P=v.address()?.port||m;if(!new Set([`127.0.0.1:${P}`,`localhost:${P}`,...P===80?["127.0.0.1","localhost"]:[]]).has(k.headers.host)||!rr(k.headers.origin,k.headers.host)){qe({kind:"ws-origin-rejected",path:k.url||"/",origin:k.headers.origin||"",status:403}),w.end(`HTTP/1.1 403 Forbidden\r
Connection: close\r
\r
`);return}tr(k,w,_,{cloudCodeUpstreams:o,aiCodeUpstreams:s,geminiApiUpstreams:r,upgradeTransport:a,onDiagnostic:qe}).catch(()=>{w.destroyed||w.destroy()})}),await new Promise((k,w)=>{v.once("error",w),v.listen(m,e,()=>{v.removeListener("error",w),g.publish(v.address().port),k()})});let I=v.address().port;return{server:v,host:e,port:I,url:`http://${e}:${I}`,close:S}}import Un from"node:fs";var On=B,Rn=null,Nn=null;function cr(e){return e.find(t=>Un.existsSync(t))||null}function Es(){if(Rn===null){let e=cr([new URL("./mcp-app-sdk.min.js",import.meta.url),new URL("../dist/mcp-app-sdk.min.js",import.meta.url)]);Rn=e?Un.readFileSync(e,"utf8"):""}return Rn}function Cs(){if(Nn===null){let e=cr([new URL("../../assets/logo.svg",import.meta.url),new URL("../assets/logo.svg",import.meta.url)]);Nn=e?"data:image/svg+xml;base64,"+Un.readFileSync(e).toString("base64"):""}return Nn}function Vt({mode:e="standalone",initialTab:t="providers",csrfToken:n="",cspNonce:o="",gatewayPort:s=18349}={}){let r=e==="sidecar",i=e==="mcp-app",a=["providers","catalog","integration","usage"].includes(t)?t:"providers",l=String(n||"").replace(/[^a-zA-Z0-9_-]/g,""),c=String(o||"").replace(/[^a-zA-Z0-9_-]/g,""),d=Number(s)||18349,m=r?'<script src="/preload.js"></script>':i?`<script>${Es()}</script>`:"",y=i?Cs():"/favicon.svg";return`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Multi-Provider Studio \u2014 Antigravity</title>
  ${i?"":'<link rel="icon" type="image/svg+xml" href="/favicon.svg" />'}
  ${m}
  <style>
    :root {
      --background: var(--color-background-secondary, #f7f7f8);
      --card: var(--color-background-primary, #ffffff);
      --foreground: var(--color-text-primary, #1f1f1f);
      --muted-foreground: var(--color-text-secondary, #5f6368);
      --primary: #1a73e8;
      --border: var(--color-border-primary, #e0e3e7);
      --blue-soft: color-mix(in srgb, var(--primary) 12%, transparent);
      --green: #188038;
      --green-soft: rgba(24, 128, 56, 0.13);
      --danger: #d93025;
      --danger-soft: rgba(217, 48, 37, 0.13);
      --sans: "Google Sans Flex", "Google Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif;
      --mono: "Google Sans Code", "SFMono-Regular", Consolas, Menlo, monospace;
      color-scheme: light dark;
    }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) {
        --background: var(--color-background-secondary, #111419);
        --card: var(--color-background-primary, #191d24);
        --foreground: var(--color-text-primary, #eef2f7);
        --muted-foreground: var(--color-text-secondary, #98a2b3);
        --primary: #5aa7ff;
        --border: var(--color-border-primary, #2b323d);
        --green: #34d399;
        --green-soft: rgba(52, 211, 153, 0.16);
        --danger: #f87171;
        --danger-soft: rgba(248, 113, 113, 0.16);
      }
    }
    :root[data-theme="dark"] {
      --background: #111419;
      --card: #191d24;
      --foreground: #eef2f7;
      --muted-foreground: #98a2b3;
      --primary: #5aa7ff;
      --border: #2b323d;
      --green: #34d399;
      --green-soft: rgba(52, 211, 153, 0.16);
      --danger: #f87171;
      --danger-soft: rgba(248, 113, 113, 0.16);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    html {
      overflow-y: scroll;
      scrollbar-gutter: stable;
    }
    html, body {
      min-height: 100%;
      background: var(--background);
      color: var(--foreground);
      font-family: var(--sans);
      font-size: 13.5px;
      line-height: 1.45;
      -webkit-font-smoothing: antialiased;
    }

    .studio-shell {
      max-width: 1140px;
      margin: 0 auto;
      padding: 18px 22px 42px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    /* Sticky Top Chrome (Header + Tab Bar stay frozen while scrolling long lists) */
    .studio-sticky {
      position: sticky;
      top: 0;
      z-index: 40;
      display: flex;
      flex-direction: column;
      gap: 12px;
      background: var(--background);
      padding: 14px 0 10px;
      margin: -14px 0 -4px;
      border-bottom: 1px solid transparent;
      transition: border-color 0.16s ease, box-shadow 0.16s ease;
    }
    .studio-sticky.is-scrolled {
      border-bottom-color: var(--border);
      box-shadow: 0 8px 18px -14px rgba(15, 23, 42, 0.28);
    }

    /* Antigravity Header Bar */
    .studio-header {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 13px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .brand-row {
      display: flex;
      align-items: center;
      gap: 11px;
    }
    .brand-logo {
      width: 34px;
      height: 34px;
      border-radius: 9px;
      overflow: hidden;
      flex-shrink: 0;
    }
    .brand-logo img { width: 100%; height: 100%; display: block; }
    .brand-title-row {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
    }
    .brand-title {
      font-size: 15px;
      font-weight: 650;
      letter-spacing: -0.01em;
      white-space: nowrap;
    }
    .version-pill {
      background: var(--background);
      color: var(--muted-foreground);
      font-weight: 600;
    }
    .brand-sub {
      font-size: 12px;
      color: var(--muted-foreground);
      white-space: nowrap;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    /* Segmented Top Tabs (works seamlessly in both 440px Aux-Pane & 1440px Desktop) */
    .tab-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .tab-bar-actions {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .segmented {
      display: inline-flex;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 11px;
      padding: 4px;
      gap: 4px;
      flex-wrap: wrap;
    }
    .tab-btn {
      border: none;
      background: transparent;
      color: var(--muted-foreground);
      padding: 7px 13px;
      border-radius: 8px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .tab-btn:hover { color: var(--foreground); }
    .tab-btn.active {
      background: var(--blue-soft);
      color: var(--primary);
    }
    .count-chip {
      padding: 1px 7px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 650;
      background: rgba(128, 134, 139, 0.14);
      color: inherit;
      white-space: nowrap;
    }

    .pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      white-space: nowrap;
      flex-shrink: 0;
      border: 1px solid var(--border);
      background: var(--card);
      color: var(--muted-foreground);
    }
    .pill.blue {
      background: var(--blue-soft);
      color: var(--primary);
      border-color: rgba(26, 115, 232, 0.25);
    }
    .pill.green {
      background: var(--green-soft);
      color: var(--green);
      border-color: rgba(24, 128, 56, 0.24);
    }
    .pill.amber {
      background: rgba(217, 119, 6, 0.12);
      color: #d97706;
      border-color: rgba(217, 119, 6, 0.28);
    }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) .pill.amber {
        color: #fbbf24;
        background: rgba(245, 158, 11, 0.15);
        border-color: rgba(245, 158, 11, 0.3);
      }
    }
    :root[data-theme="dark"] .pill.amber {
      color: #fbbf24;
      background: rgba(245, 158, 11, 0.15);
      border-color: rgba(245, 158, 11, 0.3);
    }
    .place-seg {
      display: inline-flex;
      align-items: center;
      background: var(--background);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 2px;
      gap: 2px;
      flex-shrink: 0;
    }
    .place-seg button {
      border: none;
      background: transparent;
      color: var(--muted-foreground);
      padding: 3px 8px;
      border-radius: 6px;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .place-seg button:hover {
      color: var(--foreground);
    }
    .place-seg button.active {
      background: var(--card);
      color: var(--primary);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
    }
    .catalog-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .catalog-quick-btns {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .catalog-quick-btns .btn {
      padding: 5px 10px;
      font-size: 11.5px;
    }
    .model-row.hidden-row {
      opacity: 0.55;
    }
    .pill.mono { font-family: var(--mono); font-size: 11px; }

    button.btn {
      border: 1px solid var(--border);
      background: var(--card);
      color: var(--foreground);
      padding: 7px 13px;
      border-radius: 999px;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      text-align: center;
      transition: filter 0.12s, opacity 0.12s;
    }
    button.btn:hover:not(:disabled) { filter: brightness(0.97); }
    button.btn:disabled { opacity: 0.72; cursor: wait; }
    button.btn.primary {
      background: var(--primary);
      border-color: var(--primary);
      color: #ffffff;
    }
    button.btn.danger {
      background: var(--danger-soft);
      border-color: rgba(217, 48, 37, 0.25);
      color: var(--danger);
    }

    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .card-title { font-size: 14.5px; font-weight: 650; }
    .card-sub { font-size: 12.5px; color: var(--muted-foreground); margin-top: 2px; }

    .preset-row { display: flex; gap: 7px; flex-wrap: wrap; }
    .preset-btn {
      border: 1px solid var(--border);
      background: var(--background);
      color: var(--foreground);
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 550;
      cursor: pointer;
      white-space: nowrap;
    }
    .preset-btn:hover {
      border-color: var(--primary);
      color: var(--primary);
      background: var(--blue-soft);
    }

    .grid-3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 11px;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 12px;
    }
    .field { display: flex; flex-direction: column; gap: 5px; }
    .field label {
      font-size: 11.5px;
      font-weight: 600;
      color: var(--muted-foreground);
      white-space: nowrap;
    }
    input:not([type="checkbox"]):not([type="radio"]):not([type="file"]),
    select {
      width: 100%;
      padding: 8px 11px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--background);
      color: var(--foreground);
      font-family: inherit;
      font-size: 13px;
      transition: border-color 0.14s, box-shadow 0.14s;
    }
    input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):hover,
    select:hover {
      border-color: rgba(26, 115, 232, 0.45);
    }
    input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):focus,
    select:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px var(--blue-soft);
    }
    input[type="checkbox"] {
      accent-color: var(--primary);
      width: 15px;
      height: 15px;
      border-radius: 4px;
      cursor: pointer;
      flex-shrink: 0;
    }

    .lite-select,
    .lite-combo {
      position: relative;
      width: 100%;
      min-width: 0;
      flex: 1;
    }
    .lite-combo-control {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
    }
    .lite-combo-input {
      padding-right: 34px !important;
      border-radius: 10px !important;
    }
    .lite-combo-toggle {
      position: absolute;
      right: 5px;
      top: 50%;
      transform: translateY(-50%);
      width: 26px;
      height: 26px;
      border: none;
      border-radius: 7px;
      background: transparent;
      color: var(--muted-foreground);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.12s, color 0.12s;
    }
    .lite-combo-toggle:hover {
      background: var(--blue-soft);
      color: var(--primary);
    }
    .lite-combo.open .lite-combo-toggle .lite-select-chevron {
      transform: rotate(180deg);
      color: var(--primary);
    }
    .check-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 10px;
      margin-top: 2px;
    }
    .check-tile {
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 9px 12px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--background);
      font-size: 12.5px;
      font-weight: 550;
      color: var(--foreground);
      cursor: pointer;
      transition: border-color 0.14s, background 0.14s;
    }
    .check-tile:hover {
      border-color: rgba(26, 115, 232, 0.45);
    }
    .role-checks {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-top: 2px;
    }
    .role-check-item {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 12.5px;
      color: var(--foreground);
      cursor: pointer;
    }
    .lite-select-native {
      position: absolute;
      opacity: 0;
      pointer-events: none;
      width: 1px;
      height: 1px;
      margin: 0;
      padding: 0;
      border: 0;
    }
    .lite-select-trigger {
      width: 100%;
      min-width: 0;
      padding: 8px 11px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--background);
      color: var(--foreground);
      font-family: inherit;
      font-size: 13px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      text-align: left;
      transition: border-color 0.14s, box-shadow 0.14s;
    }
    .lite-select-trigger:hover {
      border-color: rgba(26, 115, 232, 0.45);
    }
    .lite-select.open .lite-select-trigger,
    .lite-select-trigger:focus-visible {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px var(--blue-soft);
    }
    .lite-select-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
      min-width: 0;
    }
    .lite-select-chevron {
      width: 14px;
      height: 14px;
      flex-shrink: 0;
      color: var(--muted-foreground);
      transition: transform 0.15s ease;
    }
    .lite-select.open .lite-select-chevron {
      transform: rotate(180deg);
      color: var(--primary);
    }
    .lite-select-menu {
      position: absolute;
      top: calc(100% + 5px);
      left: 0;
      right: 0;
      min-width: 100%;
      max-width: min(420px, calc(100vw - 24px));
      max-height: 240px;
      overflow-x: hidden;
      overflow-y: auto;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 5px;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.14);
      z-index: 90;
      display: none;
      flex-direction: column;
      gap: 2px;
    }
    .lite-select.open .lite-select-menu,
    .lite-combo.open .lite-select-menu {
      display: flex;
    }
    .lite-select.drop-up .lite-select-menu,
    .lite-combo.drop-up .lite-select-menu {
      top: auto;
      bottom: calc(100% + 5px);
    }
    .lite-select-option {
      width: 100%;
      border: none;
      background: transparent;
      color: var(--foreground);
      font-family: inherit;
      font-size: 12.5px;
      text-align: left;
      padding: 7px 10px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      transition: background 0.1s;
    }
    .lite-select-option:hover,
    .lite-select-option:focus-visible {
      outline: none;
      background: var(--background);
    }
    .lite-select-option.selected {
      background: var(--blue-soft);
      color: var(--primary);
      font-weight: 600;
    }
    .lite-select-option-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
      flex: 1;
    }
    .lite-select-check {
      font-size: 12px;
      font-weight: 700;
      flex-shrink: 0;
      color: var(--primary);
    }

    .model-row {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 10px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .model-row.selected-row {
      border-color: rgba(26, 115, 232, 0.28);
    }
    .model-row.dragging {
      opacity: 0.55;
    }
    .model-row.drag-over {
      border-color: var(--primary);
      box-shadow: 0 0 0 2px var(--blue-soft);
    }
    .catalog-group {
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .catalog-group-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      padding: 2px 4px;
    }
    .catalog-group-title {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 650;
    }
    .catalog-group-hint {
      font-size: 11.5px;
      color: var(--muted-foreground);
    }
    .order-wrap {
      display: inline-flex;
      align-items: center;
      gap: 3px;
    }
    .drag-handle {
      color: var(--muted-foreground);
      font-size: 13px;
      line-height: 1;
      padding: 2px 3px;
      cursor: grab;
      user-select: none;
    }
    .order-badge {
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 650;
      color: var(--primary);
      background: var(--blue-soft);
      padding: 2px 6px;
      border-radius: 999px;
    }
    button.btn-order {
      border: 1px solid var(--border);
      background: var(--background);
      color: var(--foreground);
      width: 22px;
      height: 22px;
      border-radius: 6px;
      font-size: 11.5px;
      font-weight: 650;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
    }
    button.btn-order:hover:not(:disabled) {
      border-color: var(--primary);
      color: var(--primary);
      background: var(--blue-soft);
    }
    button.btn-order:disabled {
      opacity: 0.35;
      cursor: default;
    }
    .model-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: nowrap;
    }
    .model-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1;
    }
    .model-controls {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .model-copy {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
      flex: 1;
    }
    .model-title-line {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
      flex-wrap: wrap;
    }
    .model-name {
      font-size: 13.5px;
      font-weight: 650;
      color: var(--foreground);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 260px;
    }
    .model-badges-line {
      display: flex;
      align-items: center;
      gap: 5px;
      flex-wrap: wrap;
    }
    .pill.compact {
      padding: 2px 8px;
      font-size: 11px;
      font-weight: 550;
      line-height: 1.35;
    }
    .model-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 5px;
      flex-shrink: 0;
      margin-left: auto;
    }
    .model-actions .btn {
      padding: 5px 10px;
      font-size: 12px;
    }
    .model-actions .btn-exp {
      min-width: 78px;
    }
    @media (max-width: 680px) {
      .studio-sticky {
        gap: 8px;
        padding: 10px 0 8px;
        margin: -10px 0 -2px;
      }
      .studio-header {
        padding: 10px 12px;
        gap: 8px;
      }
      .model-head {
        flex-wrap: wrap;
        align-items: flex-start;
      }
      .model-actions {
        width: 100%;
        justify-content: flex-end;
        flex-wrap: wrap;
        padding-top: 2px;
      }
    }
    .model-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .code-inline {
      font-family: var(--mono);
      font-size: 12px;
      color: var(--muted-foreground);
    }
    .effort-list { display: flex; gap: 6px; flex-wrap: wrap; }
    .effort-chip {
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--border);
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .effort-chip.on {
      background: var(--blue-soft);
      border-color: var(--primary);
      color: var(--primary);
    }

    .code-box {
      background: #14171a;
      color: #e8eaed;
      font-family: var(--mono);
      font-size: 12px;
      padding: 12px 14px;
      border-radius: 10px;
      overflow-x: auto;
      line-height: 1.55;
    }

    table.telemetry {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    table.telemetry th, table.telemetry td {
      text-align: left;
      padding: 8px 9px;
      border-bottom: 1px solid var(--border);
      white-space: nowrap;
    }
    table.telemetry th {
      color: var(--muted-foreground);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .pill.danger {
      background: var(--danger-soft);
      color: var(--danger);
      border-color: rgba(217, 48, 37, 0.28);
    }
    .health-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      padding: 10px 14px;
      border-radius: 12px;
      border: 1px solid rgba(217, 119, 6, 0.34);
      background: rgba(217, 119, 6, 0.1);
      color: var(--foreground);
      font-size: 12.5px;
    }
    .health-banner.error {
      border-color: rgba(217, 48, 37, 0.34);
      background: rgba(217, 48, 37, 0.1);
    }
    .health-banner-text {
      flex: 1 1 240px;
      line-height: 1.4;
    }
    .health-banner-actions {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
    }
    .diag-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-top: 8px;
    }
    @media (max-width: 640px) {
      .diag-grid { grid-template-columns: 1fr; }
    }
    .diag-tile {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px 12px;
      background: var(--background);
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .diag-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12.5px;
      font-weight: 650;
    }
    .diag-meta {
      font-size: 11.5px;
      color: var(--muted-foreground);
      line-height: 1.4;
      word-break: break-word;
    }
    .toast {
      position: fixed;
      right: 18px;
      bottom: 18px;
      background: #202124;
      color: #ffffff;
      padding: 9px 14px;
      border-radius: 999px;
      font-size: 12.5px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
      opacity: 0;
      pointer-events: none;
      transform: translateY(6px);
      transition: opacity 0.16s, transform 0.16s;
      z-index: 50;
    }
    .toast.show { opacity: 1; transform: translateY(0); }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <div class="studio-shell">
    <div class="studio-sticky" id="studioSticky">
      <header class="studio-header">
        <div class="brand-row">
          <div class="brand-logo"><img src="${y}" alt="Multi-Provider Studio" /></div>
          <div>
            <div class="brand-title-row">
              <div class="brand-title">Multi-Provider Studio</div>
              <span class="pill mono compact version-pill" id="appVersionPill" title="Plugin version">v${On}</span>
            </div>
            <div class="brand-sub">${i?"Antigravity Native MCP App":r?"Antigravity Aux-Pane Sidecar":"Antigravity Plugin &amp; Universal Gateway"}</div>
          </div>
        </div>
        <div class="header-right">
          <span class="pill green" id="gwPill">\u25CF Gateway 127.0.0.1:${d}</span>
          <button class="btn" id="btnFetchAll">Fetch Models</button>
          <button class="btn primary" id="btnSaveAll">Save Changes</button>
        </div>
      </header>

      <div class="tab-bar">
        <div class="segmented" role="tablist">
          <button class="tab-btn active" data-tab="providers">
            <span>LLM Providers</span>
            <span class="count-chip" id="cntProviders">0</span>
          </button>
          <button class="tab-btn" data-tab="catalog">
            <span>Model Catalog</span>
            <span class="count-chip" id="cntModels">0</span>
          </button>
          <button class="tab-btn" data-tab="integration">
            <span>Antigravity Surfaces</span>
          </button>
          <button class="tab-btn" data-tab="usage"><span>Usage</span></button>
        </div>
        <div class="tab-bar-actions">
          <button class="btn" id="btnAddProvider">+ Add Provider</button>
          <button class="btn" id="btnDetectLocal">Detect Local / CPA</button>
        </div>
      </div>
    </div>

    <div class="health-banner hidden" id="healthBanner" role="alert">
      <div class="health-banner-text" id="healthBannerText"></div>
      <div class="health-banner-actions">
        <button class="btn" id="btnBannerCheck">Check</button>
        <button class="btn primary" id="btnBannerRepair">Auto-Repair</button>
      </div>
    </div>

    <!-- TAB 1: PROVIDERS -->
    <section id="tab-providers" style="display:flex;flex-direction:column;gap:12px;">
      <div class="card">
        <div class="card-top">
          <div class="card-title">Quick-Add Provider Presets</div>
        </div>
        <div class="preset-row" id="presetRow"></div>
      </div>
      <div id="providersList" style="display:flex;flex-direction:column;gap:12px;"></div>
    </section>

    <!-- TAB 2: CATALOG -->
    <section id="tab-catalog" class="hidden" style="display:flex;flex-direction:column;gap:12px;">
      <div class="card">
        <div class="grid-2">
          <div class="field">
            <label for="inpCustomModel">Add Custom Model ID</label>
            <input id="inpCustomModel" type="text" placeholder="e.g. gemini-2.5-pro, gpt-4.1, deepseek-r1" />
          </div>
          <div class="field">
            <label for="selTargetProv">Provider &amp; Add</label>
            <div style="display:flex;gap:7px;">
              <select id="selTargetProv"></select>
              <button class="btn primary" id="btnAddModel">Add</button>
            </div>
          </div>
        </div>
        <div class="grid-3">
          <input id="inpFilter" type="text" placeholder="Filter models..." />
          <select id="selFilterProv"><option value="">All Providers</option></select>
          <select id="selFilterEnabled">
            <option value="all">All Discovered Models</option>
            <option value="enabled">Enabled Only</option>
          </select>
        </div>
      </div>
      <div id="modelsList" style="display:flex;flex-direction:column;gap:9px;"></div>
    </section>

    <!-- TAB 3: ANTIGRAVITY SURFACES -->
    <section id="tab-integration" class="hidden" style="display:flex;flex-direction:column;gap:12px;">
      <div class="grid-2">
        <div class="card">
          <div class="card-top">
            <div>
              <div class="card-title">1. Direct Turns</div>
            </div>
          </div>
          <pre class="code-box">/mp:use &lt;model&gt; &lt;prompt&gt;
/mp:use -- &lt;follow-up&gt;
/mp:off</pre>
        </div>

        <div class="card">
          <div class="card-top">
            <div>
              <div class="card-title">2. Universal Local Gateway</div>
              <div class="card-sub">OpenAI, Anthropic &amp; Gemini endpoints on localhost.</div>
            </div>
            <span class="pill blue">127.0.0.1:${d}</span>
          </div>
          <pre class="code-box">POST http://127.0.0.1:${d}/v1/chat/completions
POST http://127.0.0.1:${d}/v1/responses
POST http://127.0.0.1:${d}/v1/messages
POST http://127.0.0.1:${d}/v1beta/models/&lt;model&gt;:generateContent</pre>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-top">
            <div>
              <div class="card-title">3. Antigravity Sync</div>
            </div>
            <span class="pill blue" id="agySyncPill">0 synced</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0;">
            <button class="btn primary" id="btnSyncAgy">Sync All Surfaces</button>
            <button class="btn" id="btnUnsyncAgy">Unsync Managed</button>
          </div>
          <div class="card-sub" id="agyRestartNotice" role="status"></div>
          <div class="card-sub" id="agyRoutingStatus" role="status">Sync target: AMP Gateway</div>
          <pre class="code-box" id="agySyncSnippet">GOOGLE_GEMINI_BASE_URL=http://127.0.0.1:${d} GEMINI_API_KEY=amp-local agy models</pre>
        </div>

        <div class="card">
          <div class="card-top">
            <div>
              <div class="card-title">4. Portable Config</div>
              <div class="card-sub">Export templates without keys or import provider setups.</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0;">
            <button class="btn" id="btnExportTemplate">Export Template (No Keys)</button>
            <button class="btn primary" id="btnImportFile">Import JSON + Fetch</button>
            <input type="file" id="inpImportFile" accept=".json,application/json" style="display:none;" />
          </div>
        </div>
      </div>

      <div class="card" id="diagCard">
        <div class="card-top">
          <div>
            <div class="card-title">Diagnostics &amp; Health</div>
            <div class="card-sub">Desktop environment, gateway version, providers, and latest model test.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <span class="pill" id="diagOverallPill">Checking...</span>
            <button class="btn" id="btnHealthCheck">Run Health Check</button>
            <button class="btn primary" id="btnRepairAmp">Auto-Repair</button>
          </div>
        </div>
        <div class="diag-grid" id="diagGrid"></div>
        <div class="card-sub" id="diagIssuesNote" role="status" style="margin-top:8px;"></div>
      </div>

      <div class="card">
        <div class="card-title">Routing</div>
        <div class="grid-3">
          <div class="field">
            <label for="routeBackground">Background Model</label>
            <div class="lite-combo" data-combo="background">
              <div class="lite-combo-control">
                <input id="routeBackground" class="lite-combo-input" type="text" placeholder="Auto (disabled)" autocomplete="off" />
                <button type="button" class="lite-combo-toggle" aria-label="Choose Background Model" aria-expanded="false">
                  <svg class="lite-select-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
              </div>
              <div class="lite-select-menu" role="listbox"></div>
            </div>
          </div>
          <div class="field">
            <label for="routeMultimodal">Multimodal Model</label>
            <div class="lite-combo" data-combo="multimodal">
              <div class="lite-combo-control">
                <input id="routeMultimodal" class="lite-combo-input" type="text" placeholder="Auto (disabled)" autocomplete="off" />
                <button type="button" class="lite-combo-toggle" aria-label="Choose Multimodal Model" aria-expanded="false">
                  <svg class="lite-select-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </button>
              </div>
              <div class="lite-select-menu" role="listbox"></div>
            </div>
          </div>
          <div class="field">
            <label for="routeExternalRouter">External Router URL</label>
            <input id="routeExternalRouter" type="text" placeholder="http://127.0.0.1:18317" />
          </div>
        </div>
        <div class="check-grid">
          <label class="check-tile"><input id="routePromptCache" type="checkbox" /> Anthropic Prompt Cache</label>
          <label class="check-tile"><input id="routeOrchestrator" type="checkbox" /> Enable BYOM Orchestrator Mode</label>
          <label class="check-tile"><input id="routeAutoDetectRouter" type="checkbox" /> Auto-detect External Router</label>
        </div>
      </div>
    </section>

    <section id="tab-usage" class="hidden">
      <div class="card">
        <div class="card-top">
          <div class="card-title">Recent Multi-Provider Requests</div>
          <span class="pill mono" id="logCount">0 events</span>
          <button class="btn" id="btnRefreshUsage">Refresh Usage</button>
        </div>
        <div style="overflow-x:auto;">
          <table class="telemetry">
            <thead>
              <tr>
                <th>Time</th>
                <th>Surface</th>
                <th>Model</th>
                <th>Provider</th>
                <th>Protocol</th>
                <th>Latency</th>
                <th>Tokens</th>
                <th>Cached</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="logsBody">
              <tr><td colspan="9" style="color:var(--muted-foreground);">No requests recorded yet.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  </div>

  <div class="toast" id="toast"></div>

  <script${c?` nonce="${c}"`:""}>
    const IS_SIDECAR = ${r?"true":"false"};
    const IS_MCP_APP = ${i?"true":"false"};
    const INITIAL_TAB = "${a}";
    const STANDALONE_TOKEN = "${l}";
    const SIDECAR_TOKEN = new URLSearchParams(window.location.search).get("token") || "";
    const QUERY_TAB = new URLSearchParams(window.location.search).get("tab") || "";
    let mcpApp = null;
    let mcpAppReadyPromise = null;
    let canSendMessage = false;

    function ensureMcpApp() {
      if (!IS_MCP_APP) return Promise.resolve(null);
      if (mcpAppReadyPromise) return mcpAppReadyPromise;
      mcpAppReadyPromise = (async () => {
        const sdk = window.__MCP_EXT_APPS__;
        if (!sdk || !sdk.App) throw new Error("MCP Apps SDK not loaded");
        const app = new sdk.App({ name: "Multi-Provider Studio", version: "${On}" }, {});
        app.onhostcontextchanged = ctx => {
          if (ctx?.theme) sdk.applyDocumentTheme(ctx.theme);
          if (ctx?.styles?.variables) sdk.applyHostStyleVariables(ctx.styles.variables);
        };
        await app.connect();
        const ctx = app.getHostContext();
        if (ctx?.theme) sdk.applyDocumentTheme(ctx.theme);
        if (ctx?.styles?.variables) sdk.applyHostStyleVariables(ctx.styles.variables);
        const caps = app.getHostCapabilities() || {};
        canSendMessage = Boolean(caps.message);
        mcpApp = app;
        return app;
      })();
      return mcpAppReadyPromise;
    }

    const PRESETS = [
      { id: "lnc-agents-hub", name: "LNC Agents Hub", baseUrl: "https://agents-hub.lengoc.me/v1", protocol: "auto" },
      ...${JSON.stringify(Cn)},
      { id: "openrouter", name: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", protocol: "openai" },
      { id: "gemini", name: "Google Gemini", baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai", protocol: "openai" },
      { id: "anthropic", name: "Anthropic API", baseUrl: "https://api.anthropic.com", protocol: "anthropic" },
      { id: "deepseek", name: "DeepSeek", baseUrl: "https://api.deepseek.com/v1", protocol: "openai" },
      { id: "groq", name: "Groq Cloud", baseUrl: "https://api.groq.com/openai/v1", protocol: "openai" }
    ];

    let state = {
      config: { providers: [], customModels: [], cachedCatalogModels: [], builtinModels: [], subModelPlacement: {}, subModelAcked: {}, unifiedModelOrder: [], defaultModel: "" },
      gatewayRunning: false,
      gatewayUrl: "http://127.0.0.1:${d}",
      logs: []
    };
    const expanded = new Set();
    let activePlacementFilter = "all";

    function setButtonBusy(btn, busy, busyLabel, fallbackLabel) {
      if (!btn) return;
      if (busy) {
        if (!btn.dataset.origLabel) btn.dataset.origLabel = btn.textContent;
        const w = Math.ceil(btn.getBoundingClientRect().width);
        if (w > 0) btn.style.minWidth = w + "px";
        btn.disabled = true;
        if (busyLabel) btn.textContent = busyLabel;
      } else {
        btn.disabled = false;
        btn.textContent = btn.dataset.origLabel || fallbackLabel || btn.textContent;
        delete btn.dataset.origLabel;
        btn.style.minWidth = "";
      }
    }

    function toast(msg) {
      const el = document.getElementById("toast");
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(window.__t);
      window.__t = setTimeout(() => el.classList.remove("show"), 2600);
    }

    function esc(s) {
      return String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    async function api(path, method = "GET", body = null) {
      if (IS_MCP_APP) {
        const app = await ensureMcpApp();
        if (path === "/api/send-to-chat") {
          const promptText = String(body?.prompt || "").trim();
          if (canSendMessage) {
            await app.sendMessage({ role: "user", content: [{ type: "text", text: promptText }] });
            return { ok: true };
          }
          // Global full-page view has no active conversation -> start a new conversation in current project
          await app.sendMessage(
            { role: "user", content: [{ type: "text", text: promptText }] },
            { _meta: { "com.google.antigravity/message": { target: "new" } } }
          );
          return { ok: true };
        }
        const toolRes = await app.callServerTool({
          name: "amp_ui_rpc",
          arguments: { route: path, method, body: body || {} }
        });
        const data = toolRes?.structuredContent || JSON.parse(toolRes?.content?.[0]?.text || "{}");
        if (toolRes?.isError || data.ok === false || data.error) {
          throw new Error(data.error || "MCP RPC failed");
        }
        return data;
      }
      const headers = {};
      if (IS_SIDECAR && SIDECAR_TOKEN) {
        headers["x-sidecar-token"] = SIDECAR_TOKEN;
      } else if (STANDALONE_TOKEN) {
        headers["X-AMP-Token"] = STANDALONE_TOKEN;
      }
      if (body !== null) headers["Content-Type"] = "application/json";
      const res = await fetch(path, {
        method,
        headers,
        body: body !== null ? JSON.stringify(body) : undefined
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false || data.error) {
        throw new Error(data.error || ("HTTP " + res.status));
      }
      return data;
    }

    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    function renderPresets() {
      const row = document.getElementById("presetRow");
      row.innerHTML = PRESETS.map((p, i) =>
        '<button class="preset-btn" data-i="' + i + '">+ ' + esc(p.name) + '</button>'
      ).join("");
      row.querySelectorAll(".preset-btn").forEach(b => {
        b.addEventListener("click", () => {
          const p = PRESETS[Number(b.dataset.i)];
          const id = state.config.providers.some(x => x.id === p.id)
            ? p.id + "-" + (state.config.providers.length + 1)
            : p.id;
          state.config.providers.push({
            id,
            name: p.name,
            baseUrl: p.baseUrl,
            protocol: p.protocol,
            enabled: true,
            apiKeyMasked: ""
          });
          renderAll();
        });
      });
    }

    function collectProviders() {
      const cards = document.querySelectorAll(".prov-card");
      if (cards.length === 0) return state.config.providers;
      const out = [];
      cards.forEach(c => {
        const idx = Number(c.dataset.idx);
        const prev = state.config.providers[idx] || {};
        const keyVal = c.querySelector(".inp-key").value.trim();
        out.push({
          id: prev.id || ("provider-" + (idx + 1)),
          name: c.querySelector(".inp-name").value.trim() || "Provider",
          baseUrl: c.querySelector(".inp-url").value.trim(),
          protocol: c.querySelector(".sel-proto").value,
          enabled: c.querySelector(".chk-on").checked,
          apiKey: keyVal || prev.apiKeyMasked || "",
          apiKeyMasked: prev.apiKeyMasked,
          hasApiKey: prev.hasApiKey,
          clearApiKey: c.dataset.clearKey === "1"
        });
      });
      return out;
    }

    function renderProviders() {
      const list = state.config.providers || [];
      document.getElementById("cntProviders").textContent = String(list.length);
      const wrap = document.getElementById("providersList");
      if (list.length === 0) {
        wrap.innerHTML = '<div class="card"><div class="card-sub">No providers configured yet. Select a preset above or click <strong>+ Add Provider</strong>.</div></div>';
        return;
      }
      wrap.innerHTML = list.map((p, idx) =>
        '<div class="card prov-card" data-idx="' + idx + '">' +
          '<div class="card-top">' +
            '<div class="model-meta">' +
              '<input type="checkbox" class="chk-on" ' + (p.enabled !== false ? "checked" : "") + ' />' +
              '<strong>' + esc(p.name || p.id) + '</strong>' +
              '<span class="pill mono">' + esc(p.id) + '</span>' +
              (p.hasApiKey
                ? '<span class="pill green">Key stored (' + esc(p.apiKeyMasked) + ')</span>'
                : '<span class="pill">No API Key</span>') +
            '</div>' +
            '<div style="display:flex;gap:7px;">' +
              '<button class="btn btn-fetch-prov" data-id="' + esc(p.id) + '">Fetch Models</button>' +
              '<button class="btn danger btn-rm-prov" data-idx="' + idx + '">Remove</button>' +
            '</div>' +
          '</div>' +
          '<div class="grid-3">' +
            '<div class="field"><label>Display Name</label><input class="inp-name" type="text" value="' + esc(p.name) + '" /></div>' +
            '<div class="field"><label>Base URL</label><input class="inp-url" type="text" value="' + esc(p.baseUrl) + '" /></div>' +
            '<div class="field"><label>Protocol</label>' +
              '<select class="sel-proto">' +
                '<option value="auto" ' + (p.protocol === "auto" ? "selected" : "") + '>Auto-detect (OpenAI / Anthropic)</option>' +
                '<option value="openai" ' + (p.protocol === "openai" ? "selected" : "") + '>OpenAI (/v1/chat/completions)</option>' +
                '<option value="anthropic" ' + (p.protocol === "anthropic" ? "selected" : "") + '>Anthropic (/v1/messages)</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<label>API Key</label>' +
            '<div style="display:flex;gap:8px;">' +
              '<input class="inp-key" type="password" value="' + esc(p.apiKeyMasked || "") + '" placeholder="sk-..." />' +
              '<button class="btn btn-clear-key" type="button">Clear</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      ).join("");

      wrap.querySelectorAll(".prov-card").forEach((card, index) => {
        const draft = list[index];
        if (draft.apiKey !== undefined) card.querySelector(".inp-key").value = draft.apiKey;
        if (draft.clearApiKey) {
          card.dataset.clearKey = "1";
          card.querySelector(".inp-key").value = "";
        }
      });
      wrap.querySelectorAll(".btn-rm-prov").forEach(b => {
        b.addEventListener("click", () => {
          state.config.providers = collectProviders();
          state.config.providers.splice(Number(b.dataset.idx), 1);
          renderAll();
        });
      });
      wrap.querySelectorAll(".btn-clear-key").forEach(b => {
        b.addEventListener("click", () => {
          const c = b.closest(".prov-card");
          c.dataset.clearKey = "1";
          c.querySelector(".inp-key").value = "";
          toast("Key marked for clearing \u2014 click Save Changes.");
        });
      });
      wrap.querySelectorAll(".btn-fetch-prov").forEach(b => {
        b.addEventListener("click", async () => {
          try {
            await saveAll(false);
            setButtonBusy(b, true, "Fetching...");
            const res = await api("/api/fetch-models", "POST", { providerId: b.dataset.id });
            state = res;
            renderAll();
            toast("Fetched " + res.fetchedCount + " model(s).");
          } catch (e) {
            toast("Error: " + e.message);
          } finally {
            setButtonBusy(b, false, null, "Fetch Models");
          }
        });
      });
      syncLiteSelects(wrap);
    }

    function modelKeyOf(m) {
      return String(m?.providerId || "") + "::" + String(m?.id || "").toLowerCase();
    }

    function partitionCustomModels() {
      const arr = state.config.customModels || [];
      const enabled = [];
      const disabled = [];
      for (const m of arr) {
        if (!m || !m.id) continue;
        if (m.enabled !== false) enabled.push(m);
        else disabled.push(m);
      }
      state.config.customModels = [...enabled, ...disabled];
    }

    function mergedModels() {
      partitionCustomModels();
      const cfg = state.config;
      const map = new Map();
      for (const m of cfg.customModels || []) {
        map.set(modelKeyOf(m), { ...m, enabled: m.enabled !== false });
      }
      for (const c of cfg.cachedCatalogModels || []) {
        const k = modelKeyOf(c);
        if (!map.has(k)) map.set(k, { ...c, enabled: false });
      }
      return Array.from(map.values());
    }

    function upsertModel(entry) {
      const arr = state.config.customModels || [];
      const key = modelKeyOf(entry);
      const i = arr.findIndex(x => modelKeyOf(x) === key);
      const prevEnabled = i >= 0 && arr[i].enabled !== false;
      const nextItem = i >= 0 ? { ...arr[i], ...entry } : { ...entry };
      const nextEnabled = nextItem.enabled !== false;
      if (i >= 0 && prevEnabled === nextEnabled) {
        arr[i] = nextItem;
        state.config.customModels = arr;
        partitionCustomModels();
        return;
      }
      if (i >= 0) arr.splice(i, 1);
      const enabledItems = arr.filter(m => m.enabled !== false);
      const disabledItems = arr.filter(m => m.enabled === false);
      if (nextEnabled) enabledItems.push(nextItem);
      else disabledItems.unshift(nextItem);
      state.config.customModels = [...enabledItems, ...disabledItems];
    }

    function buildUnifiedSelectedItems() {
      partitionCustomModels();
      const cfg = state.config;
      const builtins = Array.isArray(cfg.builtinModels) ? cfg.builtinModels : [];
      const subPlace = cfg.subModelPlacement || {};
      const enabledCustom = (cfg.customModels || []).filter(m => m && m.id && m.enabled !== false);
      const customFirst = cfg.customModelsFirst !== false;

      const subItems = builtins.map(bm => {
        const rawPlace = subPlace[bm.id] || bm.placement || bm.defaultPlacement || "main";
        const place = rawPlace === "hidden" ? "hidden" : "main";
        return {
          uKey: "sub::" + bm.id,
          id: bm.id,
          kind: "sub",
          name: bm.name || bm.id,
          placement: place,
          isNew: Boolean(bm.isNew),
          contextWindow: Number(bm.contextWindow) || 1048576,
          autoCompactLimit: Math.round((Number(bm.contextWindow) || 1048576) * 0.9),
          effortLevels: Array.isArray(bm.effortLevels) ? bm.effortLevels : [],
          raw: bm
        };
      });

      const customItems = enabledCustom.map(cm => ({
        uKey: modelKeyOf(cm),
        id: cm.id,
        kind: "custom",
        name: cm.name || cm.id,
        placement: cm.placement === "hidden" ? "hidden" : "main",
        providerId: cm.providerId,
        providerName: cm.providerName || cm.providerId,
        contextWindow: Number(cm.contextWindow) || 128000,
        autoCompactLimit: Number(cm.autoCompactLimit) || 115200,
        effortLevels: Array.isArray(cm.effortLevels) ? cm.effortLevels : ["low", "medium", "high"],
        roles: cm.roles || [],
        raw: cm
      }));

      const defaultPool = customFirst ? [...customItems, ...subItems] : [...subItems, ...customItems];
      const savedOrder = Array.isArray(cfg.unifiedModelOrder) ? cfg.unifiedModelOrder : [];
      const orderRank = new Map(savedOrder.map((id, i) => [id, i]));
      const placeRank = { main: 0, hidden: 1 };

      const sorted = defaultPool.slice().sort((a, b) => {
        const pa = placeRank[a.placement] ?? 0;
        const pb = placeRank[b.placement] ?? 0;
        if (pa !== pb) return pa - pb;
        const ra = orderRank.has(a.id) ? orderRank.get(a.id) : 99999;
        const rb = orderRank.has(b.id) ? orderRank.get(b.id) : 99999;
        if (ra !== rb) return ra - rb;
        return defaultPool.indexOf(a) - defaultPool.indexOf(b);
      });

      let mainCnt = 0;
      for (const it of sorted) {
        if (it.placement === "main") it.posBadge = String(++mainCnt);
        else it.posBadge = "\u2013";
      }
      return sorted;
    }

    function syncUnifiedOrderFromItems(items) {
      state.config.unifiedModelOrder = items.map(it => it.id);
      const customOrderIds = items.filter(it => it.kind === "custom").map(it => it.uKey);
      const arr = state.config.customModels || [];
      const enabledMap = new Map(arr.filter(m => m.enabled !== false).map(m => [modelKeyOf(m), m]));
      const disabled = arr.filter(m => m.enabled === false);
      const nextEnabled = [];
      for (const uk of customOrderIds) {
        if (enabledMap.has(uk)) {
          nextEnabled.push(enabledMap.get(uk));
          enabledMap.delete(uk);
        }
      }
      for (const rem of enabledMap.values()) nextEnabled.push(rem);
      state.config.customModels = [...nextEnabled, ...disabled];
    }

    function moveSelectedModel(fromKey, toKeyOrDelta) {
      const items = buildUnifiedSelectedItems();
      const fromIdx = items.findIndex(it => it.uKey === fromKey);
      if (fromIdx < 0) return false;
      let toIdx;
      if (toKeyOrDelta === "top") {
        const place = items[fromIdx].placement;
        toIdx = items.findIndex(it => it.placement === place);
      } else if (typeof toKeyOrDelta === "number") {
        toIdx = fromIdx + toKeyOrDelta;
      } else {
        toIdx = items.findIndex(it => it.uKey === toKeyOrDelta);
      }
      if (toIdx < 0 || toIdx >= items.length || toIdx === fromIdx) return false;
      const targetPlace = items[toIdx].placement;
      const [moved] = items.splice(fromIdx, 1);
      if (typeof toKeyOrDelta === "string" && toKeyOrDelta !== "top" && moved.placement !== targetPlace) {
        moved.placement = targetPlace;
        if (moved.kind === "sub") {
          state.config.subModelPlacement = { ...(state.config.subModelPlacement || {}), [moved.id]: targetPlace };
          state.config.subModelAcked = { ...(state.config.subModelAcked || {}), [moved.id]: true };
        } else {
          upsertModel({ ...moved.raw, placement: targetPlace, enabled: true });
        }
      } else if (moved.kind === "sub") {
        state.config.subModelAcked = { ...(state.config.subModelAcked || {}), [moved.id]: true };
      }
      items.splice(toIdx, 0, moved);
      syncUnifiedOrderFromItems(items);
      renderCatalog();
      toast("Order updated \u2014 click Save Changes to apply.");
      return true;
    }

    function renderCatalog() {
      partitionCustomModels();
      const cfg = state.config;
      const allUnified = buildUnifiedSelectedItems();
      const visibleCount = allUnified.filter(x => x.placement !== "hidden").length;
      document.getElementById("cntModels").textContent = String(visibleCount);

      const provOpts = (cfg.providers || []).map(p =>
        '<option value="' + esc(p.id) + '">' + esc(p.name || p.id) + '</option>'
      ).join("");
      document.getElementById("selTargetProv").innerHTML = provOpts || '<option value="">No provider</option>';

      const selFP = document.getElementById("selFilterProv");
      const curFP = selFP.value;
      selFP.innerHTML = '<option value="">All Providers</option>' + provOpts;
      selFP.value = curFP;

      const q = document.getElementById("inpFilter").value.trim().toLowerCase();
      const modeF = document.getElementById("selFilterEnabled").value;

      if (activePlacementFilter === "overflow") activePlacementFilter = "all";
      const cntAll = allUnified.length;
      const cntMain = allUnified.filter(x => x.placement === "main").length;
      const cntHidden = allUnified.filter(x => x.placement === "hidden").length;

      const selectedItems = allUnified.filter(it => {
        if (activePlacementFilter !== "all" && it.placement !== activePlacementFilter) return false;
        if (curFP && (it.kind === "sub" || it.providerId !== curFP)) return false;
        if (q && !it.id.toLowerCase().includes(q) && !String(it.name || "").toLowerCase().includes(q)) return false;
        return true;
      });

      const availableRows = modeF === "enabled" ? [] : mergedModels().filter(m => {
        if (m.enabled) return false;
        if (curFP && m.providerId !== curFP) return false;
        if (q && !m.id.toLowerCase().includes(q) && !String(m.name || "").toLowerCase().includes(q)) return false;
        return true;
      });
      const visibleAvailable = availableRows.slice(0, 120);

      const wrap = document.getElementById("modelsList");
      const toolbarHtml =
        '<div class="card" style="padding:10px 12px;">' +
          '<div class="catalog-toolbar">' +
            '<div class="place-seg" id="catalogFilterSeg" role="tablist">' +
              '<button type="button" data-pfilter="all" class="' + (activePlacementFilter === "all" ? "active" : "") + '">All (' + cntAll + ')</button>' +
              '<button type="button" data-pfilter="main" class="' + (activePlacementFilter === "main" ? "active" : "") + '">Main List (' + cntMain + ')</button>' +
              '<button type="button" data-pfilter="hidden" class="' + (activePlacementFilter === "hidden" ? "active" : "") + '">Hidden (' + cntHidden + ')</button>' +
            '</div>' +
            '<div class="catalog-quick-btns">' +
              '<button type="button" class="btn" id="btnOrderCustomFirst" title="Group Custom provider models before Sub \xB7 Antigravity models">Custom first</button>' +
              '<button type="button" class="btn" id="btnOrderSubFirst" title="Group Sub \xB7 Antigravity models before Custom provider models">Sub first</button>' +
              '<button type="button" class="btn" id="btnKeepOneSub" title="Hide all Sub \xB7 Antigravity models except 1">Keep 1 Sub</button>' +
              '<button type="button" class="btn" id="btnRestoreSub" title="Restore default placement for Sub \xB7 Antigravity models">Restore Sub</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      if (allUnified.length === 0 && visibleAvailable.length === 0) {
        wrap.innerHTML = toolbarHtml + '<div class="card"><div class="card-sub">No matching models. Click <strong>Fetch Models</strong> or add a custom ID above.</div></div>';
        bindCatalogToolbar(wrap, allUnified);
        syncLiteSelects(document.getElementById("tab-catalog"));
        return;
      }

      const rowByKey = new Map();
      const selectedPosByKey = new Map();

      const renderPlaceSeg = (uKey, kind, id, placement) =>
        '<div class="place-seg row-place-seg" data-ukey="' + esc(uKey) + '" data-kind="' + esc(kind) + '" data-id="' + esc(id) + '">' +
          '<button type="button" data-place="main" class="' + (placement === "main" ? "active" : "") + '">Main</button>' +
          '<button type="button" data-place="hidden" class="' + (placement === "hidden" ? "active" : "") + '">Hide</button>' +
        '</div>';

      const renderUnifiedRow = (it, idxInList, listArr) => {
        const key = it.uKey;
        rowByKey.set(key, it.raw);
        selectedPosByKey.set(key, idxInList);
        const groupList = listArr.filter(x => x.placement === it.placement);
        const posInGroup = groupList.indexOf(it);
        const isFirst = posInGroup <= 0;
        const isLast = posInGroup < 0 || posInGroup >= groupList.length - 1;
        const ctxK = Math.round((Number(it.contextWindow) || 128000) / 1000);
        const cmpK = Math.round((Number(it.autoCompactLimit) || 115200) / 1000);
        const displayName = String(it.name || it.id).trim();
        const showId = displayName.toLowerCase() !== String(it.id || "").trim().toLowerCase();

        const orderControls =
          '<span class="order-wrap">' +
            '<span class="drag-handle" title="Drag to reorder">\u22EE\u22EE</span>' +
            '<span class="order-badge">' + esc(it.posBadge) + '</span>' +
            '<button type="button" class="btn-order btn-move-top" title="Move to #1 top of group" aria-label="Move to top"' + (isFirst ? " disabled" : "") + '>\u2912</button>' +
            '<button type="button" class="btn-order btn-move-up" title="Move up" aria-label="Move up"' + (isFirst ? " disabled" : "") + '>\u2191</button>' +
            '<button type="button" class="btn-order btn-move-down" title="Move down" aria-label="Move down"' + (isLast ? " disabled" : "") + '>\u2193</button>' +
          '</span>';

        if (it.kind === "sub") {
          const effSummary = it.effortLevels.length > 0 ? it.effortLevels.join("/") : "standard";
          return '<div class="model-row selected-row' + (it.placement === "hidden" ? " hidden-row" : "") + '" data-key="' + esc(key) + '" data-kind="sub" draggable="true">' +
            '<div class="model-head">' +
              '<div class="model-left">' +
                '<div class="model-controls">' + orderControls + '</div>' +
                '<div class="model-copy">' +
                  '<div class="model-title-line">' +
                    '<strong class="model-name" title="' + esc(displayName) + '">' + esc(displayName) + '</strong>' +
                    (showId ? '<span class="code-inline">' + esc(it.id) + '</span>' : '') +
                    '<span class="pill amber compact">Sub \xB7 Antigravity</span>' +
                    (it.isNew ? '<span class="pill green compact" title="Newly discovered in your Antigravity subscription">NEW</span>' : '') +
                  '</div>' +
                  '<div class="model-badges-line">' +
                    '<span class="pill mono compact">Ctx ' + ctxK + 'k \xB7 Thinking: ' + esc(effSummary) + '</span>' +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="model-actions">' +
                renderPlaceSeg(key, "sub", it.id, it.placement) +
              '</div>' +
            '</div>' +
          '</div>';
        }

        const m = it.raw;
        const open = expanded.has(key);
        const effs = Array.isArray(m.effortLevels) ? m.effortLevels : ["low", "medium", "high"];
        const useInChatBtn = (IS_SIDECAR || (IS_MCP_APP && canSendMessage))
          ? '<button class="btn btn-chat-send" data-model="' + esc(m.id) + '">Use in Chat \u2197</button>'
          : '';
        return '<div class="model-row selected-row' + (it.placement === "hidden" ? " hidden-row" : "") + '" data-key="' + esc(key) + '" data-kind="custom" draggable="true">' +
          '<div class="model-head">' +
            '<div class="model-left">' +
              '<div class="model-controls">' +
                orderControls +
                '<input type="checkbox" class="chk-m" checked title="Uncheck to remove from Unified Master List" />' +
              '</div>' +
              '<div class="model-copy">' +
                '<div class="model-title-line">' +
                  '<strong class="model-name" title="' + esc(displayName) + '">' + esc(displayName) + '</strong>' +
                  (showId ? '<span class="code-inline">' + esc(m.id) + '</span>' : '') +
                  '<span class="pill blue compact">Custom \xB7 ' + esc(m.providerName || m.providerId) + '</span>' +
                '</div>' +
                '<div class="model-badges-line">' +
                  (m.roles || []).map(role => '<span class="pill compact">' + esc(role === "orchestrator" ? "Orchestrator" : "Executor") + '</span>').join("") +
                  '<span class="pill mono compact">Ctx ' + ctxK + 'k \xB7 Compact ' + cmpK + 'k</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="model-actions">' +
              useInChatBtn +
              '<button class="btn btn-test" data-model="' + esc(m.id) + '" data-prov="' + esc(m.providerId) + '">Test</button>' +
              '<button class="btn btn-test-tools" data-model="' + esc(m.id) + '" data-prov="' + esc(m.providerId) + '">Test tools</button>' +
              '<button class="btn btn-exp" data-key="' + esc(key) + '">' + (open ? "Close" : "Configure") + '</button>' +
              renderPlaceSeg(key, "custom", m.id, it.placement) +
            '</div>' +
          '</div>' +
          (open ? (
            '<div class="grid-3" style="padding-top:8px;border-top:1px solid var(--border);">' +
              '<div class="field"><label>Display Name</label><input class="inp-mn" type="text" value="' + esc(m.name || m.id) + '" /></div>' +
              '<div class="field"><label>Context Window</label><input class="inp-mc" type="number" value="' + Number(m.contextWindow || 128000) + '" /></div>' +
              '<div class="field"><label>Auto-Compact (90%)</label><input class="inp-ma" type="number" value="' + Number(m.autoCompactLimit || 115200) + '" /></div>' +
              '<div class="field"><label>Alias</label><input class="inp-alias" type="text" value="' + esc(m.alias || "") + '" /></div>' +
              '<div class="field"><label>Roles</label>' +
                '<div class="role-checks">' +
                  ["orchestrator", "executor"].map(role => {
                    const title = role === "orchestrator"
                      ? "Shows in Antigravity's Orchestrator submenu"
                      : "Eligible for fast execution phase after planning";
                    const labelText = role === "orchestrator" ? "Orchestrator (Planner)" : "Executor (Worker)";
                    return '<label class="role-check-item" title="' + esc(title) + '"><input type="checkbox" class="chk-role" value="' + role + '" ' +
                      ((m.roles || ["orchestrator", "executor"]).includes(role) ? "checked" : "") + ' /> ' +
                      labelText + '</label>';
                  }).join("") +
                '</div>' +
              '</div>' +
              '<div class="field" style="grid-column:1 / -1;">' +
                '<label>Reasoning Effort Levels</label>' +
                '<div class="effort-list">' +
                  ["low", "medium", "high", "xhigh", "max"].map(lv =>
                    '<span class="effort-chip ' + (effs.includes(lv) ? "on" : "") + '" data-lv="' + lv + '">' + lv + '</span>'
                  ).join("") +
                '</div>' +
              '</div>' +
            '</div>'
          ) : '') +
        '</div>';
      };

      const renderRepoRow = m => {
        const key = modelKeyOf(m);
        rowByKey.set(key, m);
        const ctxK = Math.round((Number(m.contextWindow) || 128000) / 1000);
        const cmpK = Math.round((Number(m.autoCompactLimit) || 115200) / 1000);
        const displayName = String(m.name || m.id).trim();
        const showId = displayName.toLowerCase() !== String(m.id || "").trim().toLowerCase();
        return '<div class="model-row" data-key="' + esc(key) + '">' +
          '<div class="model-head">' +
            '<div class="model-left">' +
              '<div class="model-controls"><input type="checkbox" class="chk-m" /></div>' +
              '<div class="model-copy">' +
                '<div class="model-title-line">' +
                  '<strong class="model-name" title="' + esc(displayName) + '">' + esc(displayName) + '</strong>' +
                  (showId ? '<span class="code-inline">' + esc(m.id) + '</span>' : '') +
                  '<span class="pill blue compact">Custom \xB7 ' + esc(m.providerName || m.providerId) + '</span>' +
                '</div>' +
                '<div class="model-badges-line">' +
                  '<span class="pill mono compact">Ctx ' + ctxK + 'k \xB7 Compact ' + cmpK + 'k</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="model-actions">' +
              '<button type="button" class="btn btn-repo-add" data-key="' + esc(key) + '" data-place="main">+ Main List</button>' +
              '<button class="btn btn-test" data-model="' + esc(m.id) + '" data-prov="' + esc(m.providerId) + '">Test</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      };

      const sections = [toolbarHtml];
      if (selectedItems.length > 0) {
        sections.push(
          '<div class="catalog-group" id="selectedModelsGroup">' +
            '<div class="catalog-group-head">' +
              '<span class="catalog-group-title">Unified Master List <span class="count-chip">' + selectedItems.length + '</span></span>' +
              '<span class="catalog-group-hint">Sub \xB7 Antigravity &amp; Custom Provider models. Drag (\u22EE\u22EE) or switch Main / Hide, then Save Changes.</span>' +
            '</div>' +
            selectedItems.map((it, idx) => renderUnifiedRow(it, idx, selectedItems)).join("") +
          '</div>'
        );
      } else if (allUnified.length > 0) {
        sections.push('<div class="card"><div class="card-sub">No models in the selected placement filter.</div></div>');
      }
      if (visibleAvailable.length > 0) {
        const availHint = availableRows.length > 120
          ? "Showing first 120 of " + availableRows.length + " \u2014 filter to narrow."
          : "Click + Main List to add to Antigravity's Model Picker.";
        sections.push(
          '<div class="catalog-group" id="availableModelsGroup">' +
            '<div class="catalog-group-head">' +
              '<span class="catalog-group-title">Provider Model Repository <span class="count-chip">' + availableRows.length + '</span></span>' +
              '<span class="catalog-group-hint">' + availHint + '</span>' +
            '</div>' +
            visibleAvailable.map(m => renderRepoRow(m)).join("") +
          '</div>'
        );
      }
      wrap.innerHTML = sections.join("");
      bindCatalogToolbar(wrap, allUnified);

      wrap.querySelectorAll(".chk-m").forEach(c => {
        c.addEventListener("change", () => {
          const row = c.closest(".model-row");
          const current = rowByKey.get(row.dataset.key);
          if (!current) return;
          upsertModel({ ...current, enabled: c.checked, placement: c.checked ? (current.placement || "main") : "main" });
          renderCatalog();
        });
      });
      wrap.querySelectorAll(".btn-repo-add").forEach(b => {
        b.addEventListener("click", () => {
          const current = rowByKey.get(b.dataset.key);
          if (!current) return;
          const place = b.dataset.place || "main";
          upsertModel({ ...current, enabled: true, placement: place });
          renderCatalog();
          toast("Added " + current.id + " to Main List \u2014 click Save Changes.");
        });
      });
      wrap.querySelectorAll(".row-place-seg button").forEach(b => {
        b.addEventListener("click", () => {
          const seg = b.closest(".row-place-seg");
          const kind = seg.dataset.kind;
          const id = seg.dataset.id;
          const uKey = seg.dataset.ukey;
          const place = b.dataset.place || "main";
          if (kind === "sub") {
            state.config.subModelPlacement = { ...(state.config.subModelPlacement || {}), [id]: place };
            state.config.subModelAcked = { ...(state.config.subModelAcked || {}), [id]: true };
          } else {
            const current = rowByKey.get(uKey);
            if (current) upsertModel({ ...current, enabled: true, placement: place });
          }
          renderCatalog();
          toast('Set "' + id + '" to ' + (place === "hidden" ? "Hidden" : "Main List") + " \u2014 click Save Changes.");
        });
      });
      wrap.querySelectorAll(".btn-move-top").forEach(b => {
        b.addEventListener("click", () => {
          const key = b.closest(".model-row").dataset.key;
          moveSelectedModel(key, "top");
        });
      });
      wrap.querySelectorAll(".btn-move-up").forEach(b => {
        b.addEventListener("click", () => {
          const key = b.closest(".model-row").dataset.key;
          const idx = selectedPosByKey.get(key);
          if (idx > 0) moveSelectedModel(key, selectedItems[idx - 1].uKey);
        });
      });
      wrap.querySelectorAll(".btn-move-down").forEach(b => {
        b.addEventListener("click", () => {
          const key = b.closest(".model-row").dataset.key;
          const idx = selectedPosByKey.get(key);
          if (idx >= 0 && idx < selectedItems.length - 1) moveSelectedModel(key, selectedItems[idx + 1].uKey);
        });
      });

      let dragSrcKey = "";
      wrap.querySelectorAll(".model-row.selected-row").forEach(row => {
        row.addEventListener("dragstart", e => {
          if (e.target && e.target.closest && e.target.closest("input, button, select, textarea, label, .effort-chip")) {
            e.preventDefault();
            return;
          }
          dragSrcKey = row.dataset.key || "";
          row.classList.add("dragging");
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", dragSrcKey);
          }
        });
        row.addEventListener("dragend", () => {
          dragSrcKey = "";
          wrap.querySelectorAll(".model-row.dragging, .model-row.drag-over").forEach(el => {
            el.classList.remove("dragging", "drag-over");
          });
        });
        row.addEventListener("dragover", e => {
          const targetKey = row.dataset.key || "";
          if (!dragSrcKey || targetKey === dragSrcKey) return;
          e.preventDefault();
          if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
          row.classList.add("drag-over");
        });
        row.addEventListener("dragleave", () => {
          row.classList.remove("drag-over");
        });
        row.addEventListener("drop", e => {
          e.preventDefault();
          row.classList.remove("drag-over");
          const targetKey = row.dataset.key || "";
          if (dragSrcKey && targetKey && dragSrcKey !== targetKey) {
            moveSelectedModel(dragSrcKey, targetKey);
          }
        });
      });

      wrap.querySelectorAll(".inp-mn, .inp-mc, .inp-ma, .inp-alias, .chk-role, .effort-chip").forEach(input => {
        input.addEventListener(input.classList.contains("effort-chip") ? "click" : "change", () => {
          const row = input.closest(".model-row");
          const entry = rowByKey.get(row.dataset.key);
          if (!entry) return;
          if (input.classList.contains("effort-chip")) input.classList.toggle("on");
          upsertModel({ ...entry,
            name: row.querySelector(".inp-mn").value.trim() || entry.id,
            alias: row.querySelector(".inp-alias").value.trim(),
            contextWindow: Number(row.querySelector(".inp-mc").value),
            autoCompactLimit: Number(row.querySelector(".inp-ma").value),
            roles: Array.from(row.querySelectorAll(".chk-role:checked"), el => el.value),
            effortLevels: Array.from(row.querySelectorAll(".effort-chip.on"), el => el.dataset.lv)
          });
        });
      });
      wrap.querySelectorAll(".btn-exp").forEach(b => {
        b.addEventListener("click", () => {
          const k = b.dataset.key;
          if (expanded.has(k)) expanded.delete(k);
          else expanded.add(k);
          renderCatalog();
        });
      });
      wrap.querySelectorAll(".btn-test").forEach(b => {
        b.addEventListener("click", async () => {
          setButtonBusy(b, true, "Testing...");
          try {
            const r = await api("/api/test-model", "POST", { model: b.dataset.model, providerId: b.dataset.prov });
            toast(r.model + " online (" + r.latencyMs + "ms)");
            await refresh();
          } catch (e) {
            toast("Test failed: " + e.message);
          } finally {
            setButtonBusy(b, false, null, "Test");
          }
        });
      });
      wrap.querySelectorAll(".btn-chat-send").forEach(b => {
        b.addEventListener("click", async () => {
          try {
            await api("/api/send-to-chat", "POST", {
              prompt: "/mp-use " + b.dataset.model
            });
            toast("Selected " + b.dataset.model + " for explicit direct turns.");
          } catch (e) {
            toast("Send error: " + e.message);
          }
        });
      });
      wrap.querySelectorAll(".btn-test-tools").forEach(button => {
        button.addEventListener("click", async () => {
          button.disabled = true;
          try {
            const result = await api("/api/test-tools", "POST", { model: button.dataset.model, providerId: button.dataset.prov });
            toast(result.ok ? "JSON tool call verified (" + result.latencyMs + "ms)." : result.error);
            await refresh();
          } catch (error) {
            toast("Tool test failed: " + error.message);
          } finally {
            button.disabled = false;
          }
        });
      });
      syncLiteSelects(document.getElementById("tab-catalog"));
    }

    function bindCatalogToolbar(wrap, allUnified) {
      wrap.querySelectorAll("#catalogFilterSeg button").forEach(btn => {
        btn.addEventListener("click", () => {
          activePlacementFilter = btn.dataset.pfilter || "all";
          renderCatalog();
        });
      });
      wrap.querySelector("#btnOrderCustomFirst")?.addEventListener("click", () => {
        state.config.customModelsFirst = true;
        const customs = allUnified.filter(x => x.kind === "custom").map(x => x.id);
        const subs = allUnified.filter(x => x.kind === "sub").map(x => x.id);
        state.config.unifiedModelOrder = [...customs, ...subs];
        renderCatalog();
        toast("Ordered Custom models first \u2014 click Save Changes.");
      });
      wrap.querySelector("#btnOrderSubFirst")?.addEventListener("click", () => {
        state.config.customModelsFirst = false;
        const customs = allUnified.filter(x => x.kind === "custom").map(x => x.id);
        const subs = allUnified.filter(x => x.kind === "sub").map(x => x.id);
        state.config.unifiedModelOrder = [...subs, ...customs];
        renderCatalog();
        toast("Ordered Sub \xB7 Antigravity models first \u2014 click Save Changes.");
      });
      wrap.querySelector("#btnKeepOneSub")?.addEventListener("click", () => {
        const subs = allUnified.filter(x => x.kind === "sub");
        if (!subs.length) return toast("No Sub \xB7 Antigravity models captured yet.");
        const nextPlace = { ...(state.config.subModelPlacement || {}) };
        let kept = false;
        for (const s of subs) {
          if (!kept && s.placement !== "hidden") {
            nextPlace[s.id] = "main";
            kept = true;
          } else {
            nextPlace[s.id] = "hidden";
          }
        }
        if (!kept) nextPlace[subs[0].id] = "main";
        state.config.subModelPlacement = nextPlace;
        renderCatalog();
        toast("Hid all Sub \xB7 Antigravity models except 1 \u2014 click Save Changes.");
      });
      wrap.querySelector("#btnRestoreSub")?.addEventListener("click", () => {
        state.config.subModelPlacement = {};
        renderCatalog();
        toast("Restored default Sub \xB7 Antigravity placement \u2014 click Save Changes.");
      });
    }

    function renderLogs() {
      const logs = state.logs || [];
      const usage = state.usage || {};
      document.getElementById("logCount").textContent = (usage.requests || logs.length) + " events \xB7 " +
        (usage.tokens || 0) + " tokens \xB7 " + (usage.cacheHits || 0) + " cache hits";
      const tb = document.getElementById("logsBody");
      if (!logs.length) {
        tb.innerHTML = '<tr><td colspan="9" style="color:var(--muted-foreground);">No requests recorded yet.</td></tr>';
        return;
      }
      tb.innerHTML = logs.slice(0, 20).map(l =>
        '<tr>' +
          '<td>' + esc(String(l.time || "").slice(11, 19)) + '</td>' +
          '<td><code>' + esc(l.surface) + '</code></td>' +
          '<td><strong>' + esc(l.model) + '</strong></td>' +
          '<td>' + esc(l.provider) + '</td>' +
          '<td>' + esc(l.protocol) + '</td>' +
          '<td>' + Number(l.latencyMs || 0) + 'ms</td>' +
          '<td>' + Number(l.tokens || 0) + '</td>' +
          '<td>' + Number(l.cachedTokens || 0) + '</td>' +
          '<td><span class="pill ' + (l.status < 400 ? "green" : "") + '">' + Number(l.status || 200) + '</span></td>' +
        '</tr>'
      ).join("");
    }

    function renderAgySync() {
      const s = state.agySync || { syncedCount: 0, envSnippet: "" };
      const h = state.ampHealth || null;
      const pill = document.getElementById("agySyncPill");
      if (pill) pill.textContent = "CLI " + (s.syncedCount || 0) + " \xB7 IDE " + (s.ide?.inSync ? "synced" : "off") +
        " \xB7 Desktop " + (s.desktop?.inSync ? "synced" : "off") +
        (s.desktop?.persistentEnv?.enabled ? " (update-proof env)" : "");
      const sn = document.getElementById("agySyncSnippet");
      if (sn && s.envSnippet) sn.textContent = s.envSnippet;
      const router = state.externalRouter;
      document.getElementById("agyRoutingStatus").textContent = router?.detected
        ? "Sync target: external router (" + router.url + ")" : "Sync target: AMP Gateway";
      const restartEl = document.getElementById("agyRestartNotice");
      if (restartEl && h?.restartRequired && !restartEl.textContent) {
        restartEl.textContent = h.restartReason || "Restart Antigravity to apply updated configuration.";
      }
      renderDiagnostics();
    }

    function renderDiagnostics() {
      const h = state.ampHealth || null;
      const banner = document.getElementById("healthBanner");
      const bannerText = document.getElementById("healthBannerText");
      const overall = document.getElementById("diagOverallPill");
      const grid = document.getElementById("diagGrid");
      const note = document.getElementById("diagIssuesNote");
      if (!grid || !overall) return;
      if (!h) {
        overall.className = "pill";
        overall.textContent = "Unknown";
        grid.innerHTML = "";
        if (banner) banner.classList.add("hidden");
        return;
      }
      const hasError = (h.issues || []).some(i => i.severity === "error");
      const hasWarn = (h.issues || []).some(i => i.severity === "warning") || h.restartRequired;
      overall.className = "pill " + (hasError ? "danger" : hasWarn ? "amber" : "green");
      overall.textContent = hasError ? "Action needed" : hasWarn ? "Attention" : "Healthy";

      if (banner && bannerText) {
        if (hasError || hasWarn) {
          banner.className = "health-banner" + (hasError ? " error" : "");
          const topMsg = h.restartRequired
            ? (h.restartReason || "Restart Antigravity to apply updated gateway environment.")
            : ((h.issues || []).find(i => i.severity === "error") || (h.issues || [])[0])?.message || "";
          const extra = Math.max(0, (h.issues || []).length - (h.restartRequired ? 0 : 1));
          bannerText.textContent = topMsg + (extra > 0 ? " (+" + extra + " more)" : "");
        } else {
          banner.className = "health-banner hidden";
        }
      }

      const d = h.desktop || {};
      const g = h.gateway || {};
      const p = h.providers || {};
      const last = Array.isArray(h.lastModelTests) && h.lastModelTests.length ? h.lastModelTests[0] : null;
      const taskLabel = d.scheduledTask?.registered
        ? (d.scheduledTask.healthy ? "Task ok" : "Task needs repair")
        : "No legacy task";
      const deskOk = !d.persistentEnvEnabled || (d.persistentEnvInSync && d.hasApiKey && (!d.processEnv?.checked || (d.processEnv.hasApiKey && d.processEnv.matchesTargetUrl)));
      const gwPillClass = g.ownershipConflict || (!g.running && g.enabled && !h.externalRouter?.detected) ? "danger" : g.versionMismatch ? "amber" : g.running ? "green" : "";
      const gwPillText = g.ownershipConflict ? "Conflict" : g.versionMismatch ? ("v" + (g.version || "?") + " \u2192 v" + g.expectedVersion) : g.running ? ("v" + (g.version || h.pluginVersion) + " ok") : (g.enabled ? "Offline" : "Disabled");
      const deskPillClass = !deskOk ? (d.persistentEnvEnabled && (!d.hasApiKey || (d.processEnv?.checked && !d.processEnv.hasApiKey)) ? "danger" : "amber") : (d.persistentEnvEnabled ? "green" : "");
      const deskPillText = h.restartRequired ? "Restart" : !d.persistentEnvEnabled ? "Manual" : deskOk ? "Synced" : "Drift";
      const lastPillClass = !last ? "" : last.ok ? "green" : "danger";
      const lastPillText = !last ? "None" : last.ok ? (last.latencyMs + "ms") : "Failed";
      const lastTime = last?.testedAt ? String(last.testedAt).slice(11, 19) + " UTC" : "";
      grid.innerHTML =
        '<div class="diag-tile">' +
          '<div class="diag-head"><span>Desktop</span><span class="pill ' + deskPillClass + '">' + esc(deskPillText) + '</span></div>' +
          '<div class="diag-meta">Env: ' + (d.persistentEnvEnabled ? (d.persistentEnvInSync ? "synced" : "drift") : "not synced") +
            ' \xB7 Key: ' + (d.hasApiKey ? (d.apiKeyManaged ? "amp-local" : "custom") : "missing") +
            ' \xB7 Startup: ' + (h.externalRouter?.detected ? "router" : (d.startupGatewayInSync ? "ok" : "missing")) +
            ' \xB7 ' + esc(taskLabel) + '</div>' +
        '</div>' +
        '<div class="diag-tile">' +
          '<div class="diag-head"><span>Gateway</span><span class="pill ' + gwPillClass + '">' + esc(gwPillText) + '</span></div>' +
          '<div class="diag-meta">' + esc(g.url || "disabled") +
            ' \xB7 Ownership: ' + (g.ownershipConflict ? "conflict" : g.ownershipVerified ? "verified" : "none") +
            (g.inFlightRequests > 0 ? (" \xB7 In-flight: " + g.inFlightRequests) : "") +
            (g.lastError ? (" \xB7 " + esc(g.lastError)) : "") + '</div>' +
        '</div>' +
        '<div class="diag-tile">' +
          '<div class="diag-head"><span>Providers</span><span class="pill ' + (p.enabled > 0 ? "green" : "amber") + '">' + Number(p.enabled || 0) + '/' + Number(p.total || 0) + ' on</span></div>' +
          '<div class="diag-meta">Enabled models: ' + Number(p.enabledModels || 0) +
            ' \xB7 With key: ' + Number(p.withKeyCount || 0) +
            ' \xB7 CLI: ' + Number(h.cli?.syncedCount || 0) +
            ' \xB7 IDE: ' + (h.ide?.inSync ? "synced" : h.ide?.installed ? "off" : "absent") + '</div>' +
        '</div>' +
        '<div class="diag-tile">' +
          '<div class="diag-head"><span>Last Model Test</span><span class="pill ' + lastPillClass + '">' + esc(lastPillText) + '</span></div>' +
          '<div class="diag-meta">' + (last
            ? (esc(last.model) + (last.kind === "tools" ? " (tools)" : "") + (last.ok ? " \xB7 OK" : (" \xB7 " + esc(last.error))) + (lastTime ? " \xB7 " + esc(lastTime) : ""))
            : "Click Test on any model in Model Catalog to record health.") + '</div>' +
        '</div>';
      if (note) {
        const msgs = (h.issues || []).map(i => "[" + i.severity.toUpperCase() + "] " + i.message);
        note.textContent = msgs.join(" \xB7 ");
      }
    }

    function renderAll() {
      const gwUrl = (state.gatewayUrl || "http://127.0.0.1:${d}").replace(/^https?:\\/\\//, "");
      const gwPill = document.getElementById("gwPill");
      if (gwPill) {
        const mismatch = Boolean(state.versionMismatch || state.ampHealth?.gateway?.versionMismatch);
        const conflict = Boolean(state.ownershipConflict || state.ampHealth?.gateway?.ownershipConflict);
        gwPill.className = "pill " + (conflict || !state.gatewayRunning ? "danger" : mismatch ? "amber" : "green");
        gwPill.textContent = conflict
          ? ("\u25B2 Conflict " + gwUrl)
          : mismatch
            ? ("\u25B2 Gateway " + gwUrl + " (v" + (state.gatewayVersion || state.ampHealth?.gateway?.version || "?") + " \u2192 v${On})")
            : ((state.gatewayRunning ? "\u25CF Gateway " : "\u25CB Gateway ") + gwUrl);
      }
      renderProviders();
      renderCatalog();
      renderAgySync();
      renderLogs();
      const routing = state.config.routing || {};
      document.getElementById("routeBackground").value = routing.backgroundModel || "";
      document.getElementById("routeMultimodal").value = routing.multimodalModel || "";
      document.getElementById("routePromptCache").checked = routing.promptCacheControl !== false;
      document.getElementById("routeOrchestrator").checked = routing.unlockOrchestrator === true;
      document.getElementById("routeExternalRouter").value = routing.externalRouterUrl || "";
      document.getElementById("routeAutoDetectRouter").checked = routing.autoDetectExternalRouter !== false;
      syncLiteCombos();
    }

    async function refresh() {
      state = await api("/api/state");
      renderAll();
    }

    async function saveAll(notify = true) {
      const btn = document.getElementById("btnSaveAll");
      setButtonBusy(btn, true, "Saving...");
      try {
        const providers = collectProviders();
        partitionCustomModels();
        const firstEnabled = (state.config.customModels || []).find(m => m.enabled !== false);
        const defaultModel = firstEnabled?.id || "";
        const routing = {
          backgroundModel: document.getElementById("routeBackground").value.trim(),
          multimodalModel: document.getElementById("routeMultimodal").value.trim(),
          promptCacheControl: document.getElementById("routePromptCache").checked,
          unlockOrchestrator: document.getElementById("routeOrchestrator").checked,
          externalRouterUrl: document.getElementById("routeExternalRouter").value.trim(),
          autoDetectExternalRouter: document.getElementById("routeAutoDetectRouter").checked
        };
        const saved = await api("/api/save", "POST", { ...state.config, providers, defaultModel, routing });
        state = await api("/api/state");
        renderAll();
        if (notify) toast(saved.autoSyncedCli ? "Saved & synced CLI." : "Saved.");
      } finally {
        setButtonBusy(btn, false, null, "Save Changes");
      }
    }

    document.getElementById("btnAddProvider").addEventListener("click", () => {
      state.config.providers = collectProviders();
      const n = state.config.providers.length + 1;
      state.config.providers.push({
        id: "provider-" + n,
        name: "Custom Provider " + n,
        baseUrl: "http://127.0.0.1:8317/v1",
        protocol: "auto",
        enabled: true,
        apiKeyMasked: ""
      });
      renderAll();
    });
    document.getElementById("btnDetectLocal").addEventListener("click", async event => {
      const button = event.currentTarget;
      setButtonBusy(button, true, "Detecting...");
      try {
        const { servers } = await api("/api/detect-local");
        const found = servers.filter(server => server.detected);
        const providers = collectProviders();
        const additions = found.filter(server => !providers.some(p => p.baseUrl.replace(/\\/$/, "") === server.baseUrl));
        if (additions.length) {
          state.config.providers = [...providers];
          for (const server of additions) {
            let id = server.id;
            for (let suffix = 2; state.config.providers.some(p => p.id === id); suffix++) id = server.id + "-" + suffix;
            state.config.providers.push({ id, name: server.name, baseUrl: server.baseUrl, protocol: server.protocol, enabled: true });
          }
          renderProviders();
        }
        toast(found.length ? found.map(server => server.name + (server.requiresAuth ? " (key required)" : "")).join(", ") : "No local providers detected.");
      } catch (error) {
        toast("Detection failed: " + error.message);
      } finally {
        setButtonBusy(button, false, null, "Detect Local / CPA");
      }
    });

    document.getElementById("btnAddModel").addEventListener("click", () => {
      const inp = document.getElementById("inpCustomModel");
      const id = inp.value.trim();
      const pid = document.getElementById("selTargetProv").value;
      if (!id || !pid) return toast("Enter a model ID and select a provider.");
      const prov = (state.config.providers || []).find(p => p.id === pid);
      upsertModel({ id, name: id, providerId: pid, providerName: prov ? prov.name : pid, enabled: true });
      if (!state.config.defaultModel) state.config.defaultModel = id;
      inp.value = "";
      renderCatalog();
      toast("Added " + id + " \u2014 click Save Changes.");
    });

    document.getElementById("btnSaveAll").addEventListener("click", () => saveAll(true).catch(e => toast(e.message)));
    async function refreshUsage() {
      const { usage, logs } = await api("/api/usage");
      state.usage = usage;
      state.logs = logs;
      renderLogs();
    }
    document.getElementById("btnRefreshUsage").addEventListener("click", async event => {
      const btn = event.currentTarget;
      setButtonBusy(btn, true, "Refreshing...");
      try {
        await refreshUsage();
      } catch (e) {
        toast(e.message);
      } finally {
        setButtonBusy(btn, false, null, "Refresh Usage");
      }
    });
    document.getElementById("btnFetchAll").addEventListener("click", async event => {
      const btn = event.currentTarget;
      setButtonBusy(btn, true, "Fetching...");
      try {
        await saveAll(false);
        const out = await api("/api/fetch-models", "POST", {});
        state = out;
        renderAll();
        toast("Fetched " + out.fetchedCount + " model(s).");
      } catch (e) {
        toast("Fetch error: " + e.message);
      } finally {
        setButtonBusy(btn, false, null, "Fetch Models");
      }
    });

    function downloadJson(filename, obj) {
      const blob = new Blob([JSON.stringify(obj, null, 2) + "\\n"], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    document.getElementById("btnSyncAgy").addEventListener("click", async event => {
      const btn = event.currentTarget;
      setButtonBusy(btn, true, "Syncing...");
      try {
        await saveAll(false);
        const out = await api("/api/sync-agy", "POST", {});
        state = out;
        renderAll();
        showSyncResult(out.syncResult);
      } catch (e) {
        toast("Sync error: " + e.message);
      } finally {
        setButtonBusy(btn, false, null, "Sync All Surfaces");
      }
    });

    document.getElementById("btnUnsyncAgy").addEventListener("click", async event => {
      const btn = event.currentTarget;
      setButtonBusy(btn, true, "Unsyncing...");
      try {
        const out = await api("/api/unsync-agy", "POST", {});
        state = out;
        renderAll();
        showSyncResult(out.unsyncResult);
      } catch (e) {
        toast("Unsync error: " + e.message);
      } finally {
        setButtonBusy(btn, false, null, "Unsync Managed");
      }
    });

    async function runAmpRepair(btn) {
      setButtonBusy(btn, true, "Repairing...");
      try {
        const out = await api("/api/repair-amp", "POST", {});
        state = out;
        renderAll();
        const r = out.repairResult || {};
        const notice = [
          ...(r.actions || []),
          r.restartRequired ? (r.restartReason || "Restart Antigravity to apply changes.") : "",
          ...(r.errors || [])
        ].filter(Boolean).join(" ");
        document.getElementById("agyRestartNotice").textContent = notice;
        toast(r.repaired ? "AMP repaired." : (r.errors?.length ? "Check Diagnostics." : "Already healthy."));
      } catch (e) {
        toast("Repair error: " + e.message);
      } finally {
        setButtonBusy(btn, false, null, "Auto-Repair");
      }
    }
    async function runHealthRefresh(btn) {
      setButtonBusy(btn, true, "Checking...");
      try {
        await refresh();
        toast(state.ampHealth?.ok ? "Health check OK." : "Health check found issues.");
      } catch (e) {
        toast("Check error: " + e.message);
      } finally {
        setButtonBusy(btn, false, null, btn?.id === "btnBannerCheck" ? "Check" : "Run Health Check");
      }
    }
    document.getElementById("btnRepairAmp")?.addEventListener("click", ev => runAmpRepair(ev.currentTarget));
    document.getElementById("btnBannerRepair")?.addEventListener("click", ev => runAmpRepair(ev.currentTarget));
    document.getElementById("btnHealthCheck")?.addEventListener("click", ev => runHealthRefresh(ev.currentTarget));
    document.getElementById("btnBannerCheck")?.addEventListener("click", ev => runHealthRefresh(ev.currentTarget));

    function showSyncResult(result) {
      const errors = [result?.cli, result?.ide, result?.desktop].filter(surface => surface?.ok === false).map(surface => surface.error);
      document.getElementById("agyRestartNotice").textContent = [
        result?.settingsChanged ? "Settings changed. Restart the affected Antigravity surfaces." : "",
        ...errors
      ].filter(Boolean).join(" ");
    }

    document.getElementById("btnExportTemplate").addEventListener("click", async () => {
      try {
        const out = await api("/api/export-config", "POST", { redact: true });
        downloadJson("antigravity-providers-template.json", out.bundle);
        toast("Exported key-free provider template.");
      } catch (e) {
        toast("Export error: " + e.message);
      }
    });

    document.getElementById("btnImportFile").addEventListener("click", () => {
      document.getElementById("inpImportFile").click();
    });

    document.getElementById("inpImportFile").addEventListener("change", async ev => {
      const file = ev.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const bundle = JSON.parse(text);
        const out = await api("/api/import-config", "POST", { bundle, fetchModels: true });
        state = out;
        renderAll();
        toast("Imported " + out.importedProviders + " provider(s), fetched " + (out.fetchedCount || 0) + " model(s).");
      } catch (e) {
        toast("Import error: " + e.message);
      } finally {
        ev.target.value = "";
      }
    });

    ["inpFilter", "selFilterProv", "selFilterEnabled"].forEach(id => {
      document.getElementById(id).addEventListener("input", renderCatalog);
      document.getElementById(id).addEventListener("change", renderCatalog);
    });

    function switchTab(tab) {
      const tabs = ["providers", "catalog", "integration", "usage"];
      if (!tabs.includes(tab)) return;
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
      tabs.forEach(t => {
        document.getElementById("tab-" + t).classList.toggle("hidden", t !== tab);
      });
    }

    let liteSelectBound = false;
    function closeAllLiteSelects(exceptWrap = null) {
      document.querySelectorAll(".lite-select.open, .lite-combo.open").forEach(w => {
        if (w !== exceptWrap) {
          w.classList.remove("open", "drop-up");
          const exp = w.querySelector(".lite-select-trigger, .lite-combo-toggle");
          exp?.setAttribute("aria-expanded", "false");
        }
      });
    }

    function openLiteMenuWrap(wrap, anchorEl, menu, expandedEl) {
      closeAllLiteSelects(wrap);
      const rect = anchorEl.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      wrap.classList.toggle("drop-up", spaceBelow < 220 && rect.top > 220);
      wrap.classList.add("open");
      expandedEl?.setAttribute("aria-expanded", "true");
      const selectedBtn = menu.querySelector(".lite-select-option.selected");
      if (selectedBtn && selectedBtn.scrollIntoView) {
        selectedBtn.scrollIntoView({ block: "nearest" });
      }
    }

    function buildLiteMenuOption(text, isSelected, isDisabled, onPick) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lite-select-option" + (isSelected ? " selected" : "");
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", isSelected ? "true" : "false");
      if (isDisabled) btn.disabled = true;

      const txtSpan = document.createElement("span");
      txtSpan.className = "lite-select-option-text";
      txtSpan.textContent = text;
      btn.appendChild(txtSpan);

      if (isSelected) {
        const chk = document.createElement("span");
        chk.className = "lite-select-check";
        chk.textContent = "\u2713";
        btn.appendChild(chk);
      }

      btn.addEventListener("click", e => {
        e.stopPropagation();
        if (!isDisabled) onPick();
      });
      return btn;
    }

    function ensureLiteSelectGlobalEvents() {
      if (liteSelectBound) return;
      liteSelectBound = true;
      document.addEventListener("click", e => {
        if (!e.target.closest(".lite-select, .lite-combo")) closeAllLiteSelects();
      });
      document.addEventListener("keydown", e => {
        const openWrap = document.querySelector(".lite-select.open, .lite-combo.open");
        if (!openWrap) return;
        const opts = Array.from(openWrap.querySelectorAll(".lite-select-option:not(:disabled)"));
        if (e.key === "Escape") {
          e.preventDefault();
          closeAllLiteSelects();
          openWrap.querySelector(".lite-select-trigger, .lite-combo-input")?.focus();
          return;
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          if (!opts.length) return;
          const active = document.activeElement;
          let idx = opts.indexOf(active);
          if (idx < 0) idx = opts.findIndex(o => o.classList.contains("selected"));
          const next = e.key === "ArrowDown"
            ? (idx < 0 ? 0 : (idx + 1) % opts.length)
            : (idx <= 0 ? opts.length - 1 : idx - 1);
          opts[next]?.focus();
        } else if (e.key === "Enter" && document.activeElement?.classList.contains("lite-select-option")) {
          e.preventDefault();
          document.activeElement.click();
        }
      });
    }

    function getRoutingComboItems() {
      const models = (state.config.customModels || []).filter(m => m.enabled !== false && m.alias);
      return [
        { value: "", label: "Auto (disabled)" },
        ...models.map(m => {
          const val = "byom/" + m.alias;
          const name = String(m.name || m.id || "").trim();
          const label = name && name.toLowerCase() !== val.toLowerCase() ? name + " (" + val + ")" : val;
          return { value: val, label };
        })
      ];
    }

    function renderComboMenu(wrap, filterText = "") {
      const inp = wrap.querySelector(".lite-combo-input");
      const toggle = wrap.querySelector(".lite-combo-toggle");
      const menu = wrap.querySelector(".lite-select-menu");
      if (!inp || !menu) return;
      const cur = inp.value.trim();
      const q = filterText.trim().toLowerCase();
      const items = getRoutingComboItems();
      const visible = q
        ? items.filter(it => !it.value || it.value.toLowerCase().includes(q) || it.label.toLowerCase().includes(q))
        : items;
      menu.innerHTML = "";
      visible.forEach(it => {
        const isSel = it.value === cur;
        menu.appendChild(buildLiteMenuOption(it.label, isSel, false, () => {
          inp.value = it.value;
          closeAllLiteSelects();
          renderComboMenu(wrap, "");
          inp.focus();
        }));
      });
      if (!menu.children.length) {
        menu.appendChild(buildLiteMenuOption("Use custom: " + cur, false, true, () => {}));
      }
      if (toggle) toggle.setAttribute("aria-expanded", wrap.classList.contains("open") ? "true" : "false");
    }

    function syncLiteCombos(root = document) {
      ensureLiteSelectGlobalEvents();
      root.querySelectorAll(".lite-combo").forEach(wrap => {
        const inp = wrap.querySelector(".lite-combo-input");
        const toggle = wrap.querySelector(".lite-combo-toggle");
        const control = wrap.querySelector(".lite-combo-control");
        const menu = wrap.querySelector(".lite-select-menu");
        if (!inp || !control || !menu) return;
        if (!wrap.dataset.comboBound) {
          wrap.dataset.comboBound = "1";
          const openMenu = filterVal => {
            renderComboMenu(wrap, filterVal);
            openLiteMenuWrap(wrap, control, menu, toggle);
          };
          inp.addEventListener("click", e => {
            e.stopPropagation();
            if (!wrap.classList.contains("open")) openMenu("");
          });
          inp.addEventListener("input", () => openMenu(inp.value));
          toggle?.addEventListener("click", e => {
            e.stopPropagation();
            if (wrap.classList.contains("open")) {
              closeAllLiteSelects();
            } else {
              openMenu("");
            }
          });
        }
        renderComboMenu(wrap, "");
      });
    }

    function syncLiteSelects(root = document) {
      ensureLiteSelectGlobalEvents();
      root.querySelectorAll("select").forEach(sel => {
        let wrap = sel.closest(".lite-select");
        if (!wrap) {
          wrap = document.createElement("div");
          wrap.className = "lite-select";
          sel.parentNode.insertBefore(wrap, sel);
          wrap.appendChild(sel);
          sel.classList.add("lite-select-native");
          sel.tabIndex = -1;
          sel.setAttribute("aria-hidden", "true");

          const trigger = document.createElement("button");
          trigger.type = "button";
          trigger.className = "lite-select-trigger";
          trigger.setAttribute("aria-haspopup", "listbox");
          trigger.setAttribute("aria-expanded", "false");
          trigger.innerHTML =
            '<span class="lite-select-label"></span>' +
            '<svg class="lite-select-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
              '<path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
            '</svg>';

          const menu = document.createElement("div");
          menu.className = "lite-select-menu";
          menu.setAttribute("role", "listbox");

          wrap.appendChild(trigger);
          wrap.appendChild(menu);

          trigger.addEventListener("click", e => {
            e.stopPropagation();
            if (wrap.classList.contains("open")) {
              closeAllLiteSelects();
            } else {
              openLiteMenuWrap(wrap, trigger, menu, trigger);
            }
          });

          sel.addEventListener("change", () => syncLiteSelects(wrap));

          if (sel.id) {
            const lbl = document.querySelector('label[for="' + sel.id + '"]');
            if (lbl && !lbl.dataset.liteBound) {
              lbl.dataset.liteBound = "1";
              lbl.addEventListener("click", ev => {
                ev.preventDefault();
                trigger.focus();
                trigger.click();
              });
            }
          }
        }

        const trigger = wrap.querySelector(".lite-select-trigger");
        const label = wrap.querySelector(".lite-select-label");
        const menu = wrap.querySelector(".lite-select-menu");
        const options = Array.from(sel.options);
        const selectedOpt = options[sel.selectedIndex] || options[0] || null;
        label.textContent = selectedOpt ? selectedOpt.textContent : "";

        menu.innerHTML = "";
        for (const opt of options) {
          menu.appendChild(buildLiteMenuOption(opt.textContent, opt.selected, opt.disabled, () => {
            const changed = sel.value !== opt.value;
            sel.value = opt.value;
            closeAllLiteSelects();
            syncLiteSelects(wrap);
            if (changed) sel.dispatchEvent(new Event("change", { bubbles: true }));
            trigger.focus();
          }));
        }
      });
    }

    renderPresets();
    syncLiteSelects();
    syncLiteCombos();
    const stickyBar = document.getElementById("studioSticky");
    const syncStickyShadow = () => {
      if (stickyBar) stickyBar.classList.toggle("is-scrolled", window.scrollY > 6);
    };
    window.addEventListener("scroll", syncStickyShadow, { passive: true });
    syncStickyShadow();
    switchTab(QUERY_TAB || INITIAL_TAB);
    (IS_MCP_APP ? ensureMcpApp() : Promise.resolve())
      .then(() => refresh())
      .catch(e => toast("Init error: " + e.message));
  </script>
</body>
</html>`}function rt(e,t=8*1024*1024){return new Promise((n,o)=>{let s=[],r=0;e.on("data",i=>{if(r+=i.length,r>t)return e.destroy(new Error("Payload too large")),o(new Error("Payload too large"));s.push(i)}),e.on("end",()=>{let i=Buffer.concat(s).toString("utf8").trim();if(!i)return n({});try{n(JSON.parse(i))}catch{o(new Error("Malformed JSON request body"))}}),e.on("error",o)})}function dr(e){let t=[new URL(`../../assets/${e}`,import.meta.url),new URL(`../assets/${e}`,import.meta.url)].find(n=>Bn.existsSync(n));return t?Ps(t):""}function V(e,t,n,o={}){let s=Buffer.from(JSON.stringify(n),"utf8");e.writeHead(t,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Length":String(s.length),...o}),e.end(s)}function ur(e){try{let t=new URL(e);return t.protocol!=="http:"&&t.protocol!=="https:"?!1:(process.platform==="win32"?$n("rundll32.exe",["url.dll,FileProtocolHandler",t.toString()],{windowsHide:!0},()=>{}):process.platform==="darwin"?$n("open",[t.toString()],()=>{}):$n("xdg-open",[t.toString()],()=>{}),!0)}catch{return!1}}async function Dn(e,{configPath:t=void 0,getGatewayInfo:n=()=>({running:!1,url:""})}={}){if(Array.isArray(e?.providers))for(let r of e.providers){if(!r||!String(r.baseUrl||"").trim()){let i=new Error("Each provider must have a non-empty Base URL");throw i.statusCode=400,i}try{let i=new URL(String(r.baseUrl).trim());if(i.protocol!=="http:"&&i.protocol!=="https:"){let a=new Error("Provider Base URL must use http:// or https://");throw a.statusCode=400,a}}catch(i){if(i.statusCode)throw i;let a=new Error(`Invalid Base URL: ${r.baseUrl}`);throw a.statusCode=400,a}}let o=Ye(e,t),s=!1;if((!t||o.agyCliSettingsPath)&&Array.isArray(o.syncedAgyModelKeys)&&o.syncedAgyModelKeys.length>0)try{let r=await n(),a=(await be(o)).url||r?.url;a&&(dt(o,{configPath:t,gatewayUrl:a}),s=!0)}catch{}return{saved:o,autoSyncedCli:s}}async function st(e,t="",n=void 0){let o=(e.providers||[]).filter(d=>d&&d.baseUrl&&(t?d.id===t:d.enabled!==!1));if(o.length===0)throw new Error("No enabled providers with a valid Base URL to fetch from.");let s=(e.cachedCatalogModels||[]).filter(d=>!o.some(m=>m.id===d.providerId)),r=0,i=new Map,a=[];for(let d of o)try{let{models:m}=await Go(d);r+=m.length,s=s.concat(m);for(let y of m)i.set(`${d.id}::${y.id.toLowerCase()}`,y)}catch(m){a.push(m.message)}if(r===0&&a.length>0)throw new Error(a.join("; "));let l=(e.customModels||[]).map(d=>{let m=i.get(`${d.providerId}::${d.id.toLowerCase()}`);if(!m)return d;let y=Number(d.contextWindow)||0,g=Number(d.autoCompactLimit)||0,p=g===Math.round(y*.9),u=m.contextWindow||y;return{...d,contextWindow:u,autoCompactLimit:p?Math.round(u*.9):g,maxOutputTokens:m.maxOutputTokens||d.maxOutputTokens}});return{saved:Ye({...e,customModels:l,cachedCatalogModels:s},n),fetchedCount:r,warnings:a}}async function pr({host:e="127.0.0.1",port:t=void 0,sessionToken:n=Wn(),configPath:o=void 0,mcpDispatcher:s=null,getGatewayInfo:r=()=>({running:!1,url:""}),requireGatewayForSync:i=!1}={}){if(e!=="127.0.0.1")throw new Error("Studio must bind to 127.0.0.1.");let a=Date.now(),l=$(o),c=Number(t!==void 0?t:l.studioPort||18340),d=async()=>{let p=$(o),u=await r(),f=await be(p),x=await Te(p,{configPath:o,gatewayInfo:u,externalRouter:f,probeGateway:!o||!!u?.running});return{ok:!0,config:Xe(p,o),gatewayRunning:!!u?.running,gatewayUrl:u?.url||`http://127.0.0.1:${p.gatewayPort||18349}`,gatewayVersion:u?.version||x.gateway.version||"",expectedVersion:B,versionMismatch:!!x.gateway.versionMismatch,ownershipConflict:!!(u?.ownershipConflict||x.gateway.ownershipConflict),externalRouter:f,agySync:De(p,{gatewayUrl:f.url||u?.url}),ampHealth:x,...await Re(u)}},m=Ms.createServer(async(p,u)=>{let f=m.address()?.port||c;if(![`127.0.0.1:${f}`,`localhost:${f}`,...f===80?["127.0.0.1","localhost"]:[]].includes(p.headers.host))return V(u,403,{ok:!1,error:"Invalid Studio host."});try{let x=p.url||"/",b=x.split("?")[0];if(b==="/health"&&p.method==="GET"){let A=$(o);return V(u,200,{ok:!0,service:"antigravity-multi-provider-studio",version:B,uptimeSec:Math.round((Date.now()-a)/1e3),rssMb:Math.round(process.memoryUsage().rss/(1024*1024)*10)/10,providersConfigured:A.providers.length,enabledModels:A.customModels.filter(S=>S.enabled!==!1).length})}if(b==="/favicon.svg"&&p.method==="GET"){let A=dr("logo.svg");if(A){let S=Bn.readFileSync(A);return u.writeHead(200,{"Content-Type":"image/svg+xml; charset=utf-8","Cache-Control":"public, max-age=86400","Content-Length":String(S.length)}),u.end(S)}}if((b==="/favicon.ico"||b==="/favicon.png")&&p.method==="GET"){let A=dr("icon.png");if(A){let S=Bn.readFileSync(A);return u.writeHead(200,{"Content-Type":"image/png","Cache-Control":"public, max-age=86400","Content-Length":String(S.length)}),u.end(S)}return u.writeHead(204),u.end()}if((b==="/"||b==="/studio")&&p.method==="GET"){let A=St(p,n,{port:f,allowQueryToken:!0});if(!A.ok)return V(u,A.status,{ok:!1,error:A.reason});let S=$(o),I=new URL(x,"http://127.0.0.1").searchParams.get("preview")==="sidecar",k=Yt(),w=Vt({mode:I?"sidecar":"standalone",csrfToken:n,cspNonce:k,gatewayPort:S.gatewayPort||18349}),_=Buffer.from(w,"utf8"),P={"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Frame-Options":"DENY","X-Content-Type-Options":"nosniff","Content-Security-Policy":`default-src 'self'; style-src 'unsafe-inline'; script-src 'self' 'nonce-${k}'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'`,"Content-Length":String(_.length)};return A.usedQueryToken&&(P["Set-Cookie"]=Jn(n)),u.writeHead(200,P),u.end(_)}if(b==="/preload.js"&&p.method==="GET")return u.writeHead(200,{"Content-Type":"application/javascript; charset=utf-8"}),u.end(`// Standalone preview shim
`);if(b==="/mcp"){let A=St(p,n,{port:f,allowQueryToken:!1});if(!A.ok)return V(u,A.status,{jsonrpc:"2.0",id:null,error:{code:-32001,message:A.reason}});if(!s)return V(u,503,{jsonrpc:"2.0",id:null,error:{code:-32603,message:"MCP dispatcher not attached"}});if(p.method==="POST"){let S=await rt(p),v=await s.handleMessage(S);return v===null?(u.writeHead(202),u.end()):V(u,200,v)}return V(u,405,{ok:!1,error:"Method not allowed"})}if(b.startsWith("/api/")){let A=St(p,n,{port:f,allowQueryToken:!1});if(!A.ok)return V(u,A.status,{ok:!1,error:A.reason});if(b==="/api/state"&&p.method==="GET")return V(u,200,await d());if(b==="/api/usage"&&p.method==="GET")return V(u,200,{ok:!0,...await Re(await r())});if(b==="/api/detect-local"&&["GET","POST"].includes(p.method))return V(u,200,{ok:!0,servers:await Gt()});if(b==="/api/test-tools"&&p.method==="POST"){let S=await rt(p);if(!String(S?.model||"").trim())return V(u,400,{ok:!1,error:"`model` is required"});let v=await Kt($(o),String(S.model),{providerId:String(S.providerId||"")});return tt(o,{model:v.model||String(S.model),providerId:String(S.providerId||""),providerName:v.providerName||"",kind:"tools",ok:v.ok,status:v.ok?200:422,latencyMs:v.latencyMs,error:v.error}),V(u,v.ok?200:422,v)}if(b==="/api/save"&&p.method==="POST"){let S=await rt(p);try{let{autoSyncedCli:v}=await Dn(S,{configPath:o,getGatewayInfo:r});return V(u,200,{...await d(),autoSyncedCli:v})}catch(v){if(v?.statusCode===400)return V(u,400,{ok:!1,error:v.message});throw v}}if(b==="/api/fetch-models"&&p.method==="POST"){let S=await rt(p),v=$(o),I=await st(v,String(S?.providerId||""),o);return V(u,200,{...await d(),fetchedCount:I.fetchedCount,warnings:I.warnings})}if(b==="/api/test-model"&&p.method==="POST"){let S=await rt(p),v=String(S?.model||"").trim();if(!v)return V(u,400,{ok:!1,error:"`model` is required"});let I=$(o),k=await xe(I,{model:v,providerId:String(S?.providerId||""),prompt:"Reply in one short sentence confirming you are online.",maxTokens:96,timeoutMs:25e3});return Ae({model:k.model,provider:k.providerName,protocol:k.protocol,surface:"studio-test",status:k.status,latencyMs:k.latencyMs,usage:k.usage}),tt(o,{model:k.model||v,providerId:String(S?.providerId||""),providerName:k.providerName,kind:"chat",ok:k.ok,status:k.status,latencyMs:k.latencyMs,error:k.error}),k.ok?V(u,200,{ok:!0,model:k.model,providerName:k.providerName,latencyMs:k.latencyMs,reply:k.text||"(200 OK)"}):V(u,502,{ok:!1,error:k.error,latencyMs:k.latencyMs})}if(b==="/api/repair-amp"&&p.method==="POST"){let S=$(o),v=await Ge(S,{configPath:o,force:!0,gatewayInfo:await r()});return V(u,200,{...await d(),repairResult:v})}if(b==="/api/sync-agy"&&p.method==="POST"){let S=$(o),v=await r();if(v?.ownershipConflict||i&&(!v?.running||!v?.url))return V(u,503,{ok:!1,error:"Cannot sync without a verified AMP gateway."});let I=await be(S),k={...Et(S,{configPath:o,gatewayUrl:I.url||v?.url,useExternalRouter:!!I.url}),routedVia:I.detected?"external-router":"standalone"};return V(u,200,{...await d(),syncResult:k})}if(b==="/api/unsync-agy"&&p.method==="POST"){let S=$(o),v=await r(),I=Ct(S,{configPath:o,gatewayUrl:v?.url||void 0});return V(u,200,{...await d(),unsyncResult:I})}if(b==="/api/export-config"&&p.method==="POST"){let S=$(o);return V(u,200,{ok:!0,bundle:_t(S,{redact:!0})})}if(b==="/api/import-config"&&p.method==="POST"){let S=await rt(p),v=S?.bundle||S,I=S?.replace===!0,k=At(v,o,{replace:I}),w=0,_=[];if(S?.fetchModels===!0)try{let P=await st(k.saved,"",o);w=P.fetchedCount,_=P.warnings}catch(P){_=[P.message]}return V(u,200,{...await d(),importedProviders:k.importedProviders,importedModels:k.importedModels,fetchedCount:w,warnings:_})}return V(u,404,{ok:!1,error:`Unknown API route: ${b}`})}return V(u,404,{ok:!1,error:"Not found"})}catch(x){return V(u,400,{ok:!1,error:x.message||String(x)})}});await new Promise((p,u)=>{m.once("error",u),m.listen(c,e,()=>{m.removeListener("error",u),p()})}),m.once("close",Vn(n));let y=m.address().port,g=`http://${e}:${y}`;return{server:m,host:e,port:y,sessionToken:n,baseUrl:g,authenticatedUrl:`${g}/?token=${n}`,close:()=>new Promise(p=>m.close(()=>p()))}}var Is={name:"antigravity-multi-provider",version:"2.3.3"},Ls=[{uri:"ui://multi-provider/providers.html",name:"LLM Providers",description:"Configure external LLM providers (CPA, LiteLLM, OpenRouter, Gemini, Anthropic, DeepSeek, Ollama) and import/export portable configs.",mimeType:"text/html;profile=mcp-app",_meta:{ui:{prefersBorder:!1}}},{uri:"ui://multi-provider/catalog.html",name:"Model Catalog",description:"Browse, enable, test, and configure external LLM models, context windows, and 90% auto-compact limits.",mimeType:"text/html;profile=mcp-app",_meta:{ui:{prefersBorder:!1}}}],fr=[{name:"amp_list_models",description:"List configured external LLM providers and enabled/cached models with context windows, 90% auto-compact limits, and reasoning capabilities.",inputSchema:{type:"object",properties:{include_cached_catalog:{type:"boolean",description:"Include discovered catalog models in addition to enabled custom models (default: false)."},provider_id:{type:"string",description:"Optional provider ID filter."}}}},{name:"amp_chat",description:"Send a prompt or multi-turn conversation to an external LLM model configured in antigravity-multi-provider (CLIProxyAPI/CPA, OpenRouter, Anthropic, Gemini, DeepSeek, Groq, Ollama).",inputSchema:{type:"object",properties:{model:{type:"string",description:"Target model ID (omit to use defaultModel or first enabled model)."},prompt:{type:"string",description:"User prompt when `messages` is omitted."},messages:{type:"array",description:"Optional multi-turn messages array ([{ role: 'user'|'assistant', content: '...' }]).",items:{type:"object",properties:{role:{type:"string",enum:["user","assistant"]},content:{type:"string"}},required:["role","content"]}},system:{type:"string",description:"Optional system instruction."},effort:{type:"string",enum:["low","medium","high","xhigh"],description:"Optional reasoning effort level."},max_tokens:{type:"integer",description:"Maximum output tokens (default: 4096)."},temperature:{type:"number",description:"Optional sampling temperature (0.0 to 2.0)."},provider_id:{type:"string",description:"Optional provider ID override."}}}},{name:"amp_compare_models",description:"Query 2 to 5 external models in parallel on the same prompt or review task and return side-by-side outputs, token usage, and latency.",inputSchema:{type:"object",properties:{models:{type:"array",items:{type:"string"},minItems:2,maxItems:5,description:"List of 2 to 5 external model IDs to query concurrently."},prompt:{type:"string",description:"Shared prompt or architectural question."},system:{type:"string",description:"Optional shared system instruction."},effort:{type:"string",enum:["low","medium","high","xhigh"]},max_tokens:{type:"integer"}},required:["models","prompt"]}},{name:"amp_fetch_catalog",description:"Fetch /v1/models and /v1beta/models from configured LLM providers and refresh context window and 90% auto-compact metadata.",inputSchema:{type:"object",properties:{provider_id:{type:"string",description:"Optional provider ID to fetch (fetches all enabled providers when omitted)."}}}},{name:"amp_configure_provider",description:"Add or update an external LLM provider or enable models in the catalog. API keys are stored locally with 0600 permissions and redacted in all responses.",inputSchema:{type:"object",properties:{provider_id:{type:"string",description:"Unique slug for the provider (e.g. 'cliproxyapi', 'openrouter', 'ollama')."},name:{type:"string",description:"Display name for the provider."},base_url:{type:"string",description:"Provider Base URL (http:// or https://)."},api_key:{type:"string",description:"Optional API key (omit to keep stored key)."},protocol:{type:"string",enum:["auto","openai","anthropic"],description:"Wire protocol (default: 'auto')."},enable_models:{type:"array",items:{type:"string"},description:"Optional list of model IDs to enable."},default_model:{type:"string",description:"Optional default model ID."}}}},{name:"amp_open_studio",description:"Return the Antigravity Aux-Pane Sidecar URI (`sidecar://antigravity-multi-provider/studio/`), ensure the standalone Studio server (127.0.0.1:18340) is running, and optionally open it in the browser.",inputSchema:{type:"object",properties:{open_browser:{type:"boolean",description:"Open standalone Studio URL in default OS browser (default: false inside Antigravity Desktop; true for CLI)."}}}},{name:"amp_gateway_status",description:"Ensure the local Universal Multi-Provider Gateway (127.0.0.1:18349 serving /v1/chat/completions, /v1/responses, and /v1/messages) is running and return its status.",inputSchema:{type:"object",properties:{ensure_running:{type:"boolean",description:"Start the local gateway if not already running (default: true)."}}}},{name:"amp_providers_panel",title:"LLM Providers",description:"Render the LLM Providers configuration panel inline in chat (use sidecar://antigravity-multi-provider/studio/ for the persistent Auxiliary Side Pane).",inputSchema:{type:"object",properties:{}},_meta:{ui:{resourceUri:"ui://multi-provider/providers.html",visibility:["model","app"]}}},{name:"amp_catalog_panel",title:"Model Catalog",description:"Render the Model Catalog configuration panel inline in chat (use sidecar://antigravity-multi-provider/studio/ for the persistent Auxiliary Side Pane).",inputSchema:{type:"object",properties:{}},_meta:{ui:{resourceUri:"ui://multi-provider/catalog.html",visibility:["model","app"]}}},{name:"amp_ui_rpc",title:"Studio UI Backend RPC",description:"Internal app-only backend RPC for the Multi-Provider MCP App UI.",inputSchema:{type:"object",properties:{route:{type:"string"},method:{type:"string"},body:{type:"object",additionalProperties:!0}},required:["route"]},_meta:{ui:{visibility:["app"]}}}];function W(e,t=!1,n=void 0){return{content:[{type:"text",text:typeof e=="string"?e:JSON.stringify(e,null,2)}],...n!==void 0?{structuredContent:n}:{},...t?{isError:!0}:{}}}var zt=class{constructor({configPath:t=void 0,ensureStudio:n=async()=>null,ensureGateway:o=async()=>null,getGatewayStatus:s=()=>({running:!1,url:""}),inHostContext:r=!1}={}){this.configPath=t,this.ensureStudio=n,this.ensureGateway=o,this.getGatewayStatus=s,this.inHostContext=r}async buildUiState(t){let n=await this.getGatewayStatus(),o=await be(t),s=await Te(t,{configPath:this.configPath,gatewayInfo:n,externalRouter:o,inHostContext:this.inHostContext,probeGateway:!this.configPath||!!n?.running});return{ok:!0,config:Xe(t,this.configPath),gatewayRunning:!!n?.running,gatewayUrl:n?.url||`http://127.0.0.1:${t.gatewayPort||18349}`,gatewayVersion:n?.version||s.gateway.version||"",expectedVersion:B,versionMismatch:!!s.gateway.versionMismatch,ownershipConflict:!!(n?.ownershipConflict||s.gateway.ownershipConflict),externalRouter:o,agySync:De(t,{gatewayUrl:o.url||n?.url}),ampHealth:s,...await Re(n)}}async callTool(t,n={}){try{if(t==="amp_list_models"){let o=$(this.configPath),s=Xe(o),r=String(n.provider_id||"").trim(),i=s.customModels.filter(l=>l.enabled!==!1&&(!r||l.providerId===r)),a={sidecarPill:"[Multi-Provider Studio](sidecar://antigravity-multi-provider/studio/)",defaultModel:s.defaultModel||i[0]?.id||"",providers:s.providers.filter(l=>!r||l.id===r),enabledModels:i,cachedCatalogCount:s.cachedCatalogModels.length};return n.include_cached_catalog&&(a.cachedCatalogModels=s.cachedCatalogModels.filter(l=>!r||l.providerId===r).slice(0,200)),W(a)}if(t==="amp_chat"){let o=typeof n.prompt=="string"&&n.prompt.trim().length>0,s=Array.isArray(n.messages)&&n.messages.length>0;if(!o&&!s)return W({ok:!1,error:"Provide either a non-empty `prompt` or `messages` array."},!0);let r=$(this.configPath),i=await xe(r,{model:n.model,providerId:n.provider_id,prompt:n.prompt,messages:n.messages,system:n.system,effort:n.effort,maxTokens:n.max_tokens,temperature:n.temperature});if(Ae({model:i.model,provider:i.providerName,protocol:i.protocol,surface:"mcp:amp_chat",status:i.status,latencyMs:i.latencyMs,usage:i.usage}),!i.ok)return W({ok:!1,model:i.model,provider:i.providerName,status:i.status,error:i.error},!0);let a=`[Model: ${i.model} | Provider: ${i.providerName} (${i.protocol}) | ${i.latencyMs}ms | in:${i.usage.input_tokens} out:${i.usage.output_tokens}]`,l=i.thinking?`<thinking>
${i.thinking}
</thinking>

${i.text}`:i.text;return W(`${a}

${l}`)}if(t==="amp_compare_models"){let o=Array.isArray(n.models)?n.models.map(a=>String(a).trim()).filter(Boolean):[],s=String(n.prompt||"").trim();if(o.length<2||o.length>5)return W({ok:!1,error:"`models` must contain between 2 and 5 model IDs."},!0);if(!s)return W({ok:!1,error:"`prompt` is required."},!0);let r=$(this.configPath),i=await Promise.all(o.map(async a=>{try{let l=await xe(r,{model:a,prompt:s,system:n.system,effort:n.effort,maxTokens:n.max_tokens||2048});return Ae({model:l.model,provider:l.providerName,protocol:l.protocol,surface:"mcp:amp_compare_models",status:l.status,latencyMs:l.latencyMs,usage:l.usage}),l}catch(l){return{ok:!1,model:a,error:l.message}}}));return W({ok:i.some(a=>a.ok),comparedCount:i.length,results:i.map(a=>({model:a.model,provider:a.providerName||"",ok:a.ok,latencyMs:a.latencyMs||0,usage:a.usage||null,output:a.ok?a.text:void 0,error:a.ok?void 0:a.error}))})}if(t==="amp_fetch_catalog"){let o=$(this.configPath),s=await st(o,String(n.provider_id||""),this.configPath);return W({ok:!0,fetchedCount:s.fetchedCount,totalCached:s.saved.cachedCatalogModels.length,warnings:s.warnings,sampleModels:s.saved.cachedCatalogModels.slice(0,25).map(r=>({id:r.id,provider:r.providerName,contextWindow:r.contextWindow,autoCompactLimit:r.autoCompactLimit}))})}if(t==="amp_configure_provider"){let o=$(this.configPath),s=[...o.providers],r=String(n.provider_id||"").trim();if(r||n.base_url){let c=r||`provider-${s.length+1}`,d=s.findIndex(g=>g.id===c),m=String(n.base_url||(d>=0?s[d].baseUrl:"")).trim();if(!m)return W({ok:!1,error:"`base_url` is required when adding a new provider."},!0);try{let g=new URL(m);if(g.protocol!=="http:"&&g.protocol!=="https:")return W({ok:!1,error:"`base_url` must start with http:// or https://"},!0)}catch{return W({ok:!1,error:`Invalid URL: ${m}`},!0)}let y={id:c,name:String(n.name||(d>=0?s[d].name:c)).trim(),baseUrl:m,protocol:n.protocol||(d>=0?s[d].protocol:"auto"),enabled:!0,apiKey:typeof n.api_key=="string"&&n.api_key.trim()?n.api_key.trim():""};d>=0?s[d]=y:s.push(y)}let i=[...o.customModels],a=s.find(c=>c.id===r)||s[0];if(Array.isArray(n.enable_models)&&a)for(let c of n.enable_models){let d=String(c||"").trim();if(!d)continue;let m=i.find(y=>y.id.toLowerCase()===d.toLowerCase()&&y.providerId===a.id);m?m.enabled=!0:i.push({id:d,name:d,providerId:a.id,providerName:a.name,enabled:!0})}let l=saveConfig({...o,providers:s,customModels:i,defaultModel:n.default_model?String(n.default_model).trim():o.defaultModel},this.configPath);return W({ok:!0,config:Xe(l)})}if(t==="amp_open_studio"){let o=await this.ensureStudio(),s=n.open_browser===!0&&process.env.AMP_NO_BROWSER!=="1",r=o&&s?ur(o.authenticatedUrl):!1;return W({ok:!0,auxPaneMarkdownPill:"[Multi-Provider Studio](sidecar://antigravity-multi-provider/studio/)",standaloneStudioUrl:o?o.authenticatedUrl:"",browserOpened:r})}if(t==="amp_gateway_status"){let o=$(this.configPath),s=await this.getGatewayStatus();n.ensure_running!==!1&&!s?.running&&(s=await this.ensureGateway());let r=await be(o),i=await Te(o,{configPath:this.configPath,gatewayInfo:s,externalRouter:r,inHostContext:this.inHostContext,probeGateway:!this.configPath||!!s?.running});return W({ok:!0,gatewayRunning:!!s?.running,gatewayUrl:s?.url||"",gatewayVersion:i.gateway.version||"",expectedVersion:B,versionMismatch:!!i.gateway.versionMismatch,ownershipConflict:!!i.gateway.ownershipConflict,usage:(await Re(s)).usage,externalRouter:r,agySync:De(o,{gatewayUrl:r.url||s?.url}),ampHealth:i})}if(t==="amp_providers_panel"||t==="amp_catalog_panel"){let o=$(this.configPath),s=await this.buildUiState(o);return W(`Opened ${t==="amp_providers_panel"?"LLM Providers":"Model Catalog"} (${s.config.providers.length} providers, ${s.config.cachedCatalogModels.length} discovered models).`,!1,s)}if(t==="amp_ui_rpc"){let o=String(n.route||""),s=n.body&&typeof n.body=="object"?n.body:{};if(o==="/api/state"){let r=await this.buildUiState($(this.configPath));return W("ok",!1,r)}if(o==="/api/usage")return W("ok",!1,{ok:!0,...await Re(await this.getGatewayStatus())});if(o==="/api/detect-local"||o==="detect_local")return W("ok",!1,{ok:!0,servers:await Gt()});if(o==="/api/test-tools"||o==="test_tools"){let r=s.model?await Kt($(this.configPath),String(s.model),{providerId:String(s.providerId||"")}):{ok:!1,error:"`model` is required"};return s.model&&tt(this.configPath,{model:r.model||String(s.model),providerId:String(s.providerId||""),providerName:r.providerName||"",kind:"tools",ok:r.ok,status:r.ok?200:422,latencyMs:r.latencyMs,error:r.error}),W(r.ok?"verified":r.error,!r.ok,r)}if(o==="/api/save"){let{saved:r,autoSyncedCli:i}=await Dn(s,{configPath:this.configPath,getGatewayInfo:this.getGatewayStatus}),a={...await this.buildUiState(r),autoSyncedCli:i};return W("saved",!1,a)}if(o==="/api/fetch-models"){let r=$(this.configPath),i=await st(r,String(s.providerId||""),this.configPath),a={...await this.buildUiState(i.saved),fetchedCount:i.fetchedCount,warnings:i.warnings};return W(`fetched ${i.fetchedCount}`,!1,a)}if(o==="/api/test-model"){let r=String(s.model||"").trim();if(!r)return W({ok:!1,error:"`model` is required"},!0,{ok:!1,error:"`model` is required"});let i=$(this.configPath),a=await xe(i,{model:r,providerId:String(s.providerId||""),prompt:"Reply in one short sentence confirming you are online.",maxTokens:96,timeoutMs:25e3});if(Ae({model:a.model,provider:a.providerName,protocol:a.protocol,surface:"mcp-app-test",status:a.status,latencyMs:a.latencyMs,usage:a.usage}),tt(this.configPath,{model:a.model||r,providerId:String(s.providerId||""),providerName:a.providerName,kind:"chat",ok:a.ok,status:a.status,latencyMs:a.latencyMs,error:a.error}),!a.ok)return W({ok:!1,error:a.error},!0,{ok:!1,error:a.error});let l={ok:!0,model:a.model,providerName:a.providerName,latencyMs:a.latencyMs,reply:a.text||"(200 OK)"};return W("online",!1,l)}if(o==="/api/repair-amp"){let r=$(this.configPath),i=await Ge(r,{configPath:this.configPath,force:!0,inHostContext:this.inHostContext,gatewayInfo:await this.getGatewayStatus(),ensureGateway:this.ensureGateway}),a={...await this.buildUiState($(this.configPath)),repairResult:i};return W(i.repaired?"repaired":"checked",!i.ok,a)}if(o==="/api/sync-agy"){let r=$(this.configPath),i=await this.getGatewayStatus();if(i?.ownershipConflict)throw new Error("Cannot sync while gateway ownership is unverified.");let a=await be(r),l={...Et(r,{configPath:this.configPath,gatewayUrl:a.url||i?.url,useExternalRouter:!!a.url}),routedVia:a.detected?"external-router":"standalone"},c={...await this.buildUiState($(this.configPath)),syncResult:l};return W("synced",!1,c)}if(o==="/api/unsync-agy"){let r=$(this.configPath),i=await this.getGatewayStatus(),a=Ct(r,{configPath:this.configPath,gatewayUrl:i?.url||void 0}),l={...await this.buildUiState($(this.configPath)),unsyncResult:a};return W("unsynced",!1,l)}if(o==="/api/export-config"){let r=$(this.configPath),i={ok:!0,bundle:_t(r,{redact:!0})};return W("exported",!1,i)}if(o==="/api/import-config"){let r=s.bundle||s,i=s.replace===!0,a=At(r,this.configPath,{replace:i}),l=0,c=[];if(s.fetchModels===!0)try{let m=await st(a.saved,"",this.configPath);l=m.fetchedCount,c=m.warnings}catch(m){c=[m.message]}let d={...await this.buildUiState($(this.configPath)),importedProviders:a.importedProviders,importedModels:a.importedModels,fetchedCount:l,warnings:c};return W("imported",!1,d)}return W({ok:!1,error:`Unknown UI route: ${o}`},!0,{ok:!1,error:`Unknown UI route: ${o}`})}return W({ok:!1,error:`Unknown tool: ${t}`},!0)}catch(o){return W({ok:!1,error:o.message||String(o)},!0)}}async handleMessage(t){if(!t||typeof t!="object")return{jsonrpc:"2.0",id:null,error:{code:-32600,message:"Invalid JSON-RPC request"}};let{id:n,method:o,params:s}=t;if(n===void 0)return null;if(o==="initialize"){let r=String(s?.protocolVersion||"2024-11-05"),a=["2024-11-05","2025-03-26"].includes(r)?r:"2024-11-05";return{jsonrpc:"2.0",id:n,result:{protocolVersion:a,capabilities:{tools:{listChanged:!1},resources:{listChanged:!1},prompts:{listChanged:!1}},serverInfo:Is}}}if(o==="ping")return{jsonrpc:"2.0",id:n,result:{}};if(o==="tools/list")return{jsonrpc:"2.0",id:n,result:{tools:fr}};if(o==="resources/list")return{jsonrpc:"2.0",id:n,result:{resources:Ls}};if(o==="resources/read"){let r=String(s?.uri||"");if(r==="ui://multi-provider/providers.html"||r==="ui://multi-provider/catalog.html"){let i=$(this.configPath),a=r.endsWith("catalog.html")?"catalog":"providers",l=Vt({mode:"mcp-app",initialTab:a,gatewayPort:i.gatewayPort||18349});return{jsonrpc:"2.0",id:n,result:{contents:[{uri:r,mimeType:"text/html;profile=mcp-app",text:l,_meta:{ui:{prefersBorder:!1}}}]}}}return{jsonrpc:"2.0",id:n,error:{code:-32602,message:`Unknown resource URI: ${r}`}}}if(o==="prompts/list")return{jsonrpc:"2.0",id:n,result:{prompts:[]}};if(o==="tools/call"){let r=String(s?.name||""),i=s?.arguments&&typeof s.arguments=="object"?s.arguments:{};if(!fr.some(l=>l.name===r))return{jsonrpc:"2.0",id:n,error:{code:-32602,message:`Unknown tool: ${r}`}};let a=await this.callTool(r,i);return{jsonrpc:"2.0",id:n,result:a}}return{jsonrpc:"2.0",id:n,error:{code:-32601,message:`Method not found: ${o}`}}}};var bt=null,Ve=null,vt=null,ye="",Se=!1,ee="",We="",at="",Gn=null,Jt=null;async function hr(){let e=$(),t=Number(e.gatewayPort)||18349;if(Ve)return{running:!0,url:Ve.url,shared:!1,ownershipVerified:!0,ownershipConflict:!1,version:B,expectedVersion:B,versionMismatch:!1,lastError:""};let n=ye,o=n?Number(new URL(n).port):t;if(await Le(void 0,o)){let r=await je(o,{timeoutMs:700});return ye=`http://127.0.0.1:${o}`,Se=!1,ee=r.version||ee,{running:!0,url:ye,shared:!0,ownershipVerified:!0,ownershipConflict:!1,version:ee,expectedVersion:B,versionMismatch:!!(ee&&ee!==B),updateDeferred:We,lastError:at}}return ye===n&&(ye=""),ee="",Se=e.gatewayEnabled!==!1?await et(o,{timeoutMs:250}):!1,{running:!1,url:"",shared:!1,ownershipVerified:!1,ownershipConflict:Se,version:"",expectedVersion:B,versionMismatch:!1,updateDeferred:We,lastError:Se?"Gateway port is occupied by a listener whose AMP ownership could not be verified.":at}}async function Ts(){if(bt)return bt;let e=$(),t=Number(e.studioPort)||18340,n=o=>pr({host:"127.0.0.1",port:o,mcpDispatcher:Jt,getGatewayInfo:hr});try{bt=await n(t)}catch(o){if(o&&o.code==="EADDRINUSE")bt=await n(0);else throw o}return bt}async function Kn(){if(Ve)return{running:!0,url:Ve.url,ownershipVerified:!0,version:B,expectedVersion:B,versionMismatch:!1};if(vt)return vt;let e=$();if(e.gatewayEnabled===!1)return{running:!1,url:"",expectedVersion:B,versionMismatch:!1};let t=Number(e.gatewayPort)||18349;return vt=(async()=>{let n=`http://127.0.0.1:${t}`;if(at="",await Le(void 0,t)){let o=await je(t,{timeoutMs:800});if(o.isAmpService&&o.version&&o.version!==B&&!process.env.AMP_CONFIG_PATH){let s=await Mt(void 0,t);if(s.ok&&await Pt(t,3e3))We="";else return We=s.reason||"deferred",ye=n,Se=!1,ee=o.version,{running:!0,url:n,shared:!0,ownershipVerified:!0,version:o.version,expectedVersion:B,versionMismatch:!0,updateDeferred:We}}else return We="",ye=n,Se=!1,ee=o.version||B,{running:!0,url:n,shared:!0,ownershipVerified:!0,version:ee,expectedVersion:B,versionMismatch:!!(ee&&ee!==B)}}if(process.platform==="win32"&&!process.env.AMP_CONFIG_PATH&&yo(t)){for(let o=0;o<16;o++)if(await new Promise(s=>setTimeout(s,150)),await Le(void 0,t)){let s=await je(t,{timeoutMs:700});return ye=n,Se=!1,ee=s.version||B,{running:!0,url:n,shared:!0,ownershipVerified:!0,version:ee,expectedVersion:B,versionMismatch:!!(ee&&ee!==B)}}}try{return Ve=await lr({host:"127.0.0.1",port:t}),ye="",Se=!1,ee=B,We="",{running:!0,url:Ve.url,ownershipVerified:!0,version:B,expectedVersion:B,versionMismatch:!1}}catch(o){if(o?.code!=="EADDRINUSE")throw at=o?.message||String(o),o;if(!await Le(void 0,t))throw ye="",Se=!0,at="Gateway port is occupied by a listener whose AMP ownership could not be verified.",new Error(at,{cause:o});let s=await je(t,{timeoutMs:700});return ye=n,Se=!1,ee=s.version||"",{running:!0,url:n,shared:!0,ownershipVerified:!0,version:ee,expectedVersion:B,versionMismatch:!!(ee&&ee!==B)}}})().finally(()=>{vt=null}),vt}function Os(){Gn||(Gn=(async()=>{$().gatewayEnabled!==!1&&await Kn().catch(()=>{}),process.env.AMP_CONFIG_PATH||await Ge($(),{inHostContext:!0,allowGatewayRestart:!1,ensureGateway:Kn}).catch(()=>{})})())}Jt=new zt({ensureStudio:Ts,ensureGateway:Kn,getGatewayStatus:hr,inHostContext:!process.env.AMP_CONFIG_PATH});$().gatewayEnabled!==!1?Os():process.env.AMP_CONFIG_PATH||(Gn=Ge($(),{inHostContext:!0,allowGatewayRestart:!1}).catch(()=>{}));var oe=Buffer.alloc(0),yr=!1;function jn(e){if(!e)return;let t=JSON.stringify(e);if(yr){let n=Buffer.byteLength(t,"utf8");process.stdout.write(`Content-Length: ${n}\r
\r
${t}`)}else process.stdout.write(`${t}
`)}async function mr(e){let t=e.trim();if(!t)return;let n;try{n=JSON.parse(t)}catch{jn({jsonrpc:"2.0",id:null,error:{code:-32700,message:"Parse error"}});return}if(Array.isArray(n)){let o=[];for(let s of n){let r=await Jt.handleMessage(s);r!==null&&o.push(r)}o.length>0&&jn(o)}else{let o=await Jt.handleMessage(n);o!==null&&jn(o)}}async function Rs(){for(;oe.length>0;){let e=oe.subarray(0,Math.min(oe.length,64)).toString("utf8");if(/^Content-Length:/i.test(e)){yr=!0;let t=oe.indexOf(`\r
\r
`),n=t<0?oe.indexOf(`

`):-1,o=t>=0?t:n,s=t>=0?4:2;if(o<0)return;let i=oe.subarray(0,o).toString("utf8").match(/Content-Length:\s*(\d+)/i);if(!i){oe=oe.subarray(o+s);continue}let a=Number(i[1]),l=o+s+a;if(oe.length<l)return;let c=oe.subarray(o+s,l).toString("utf8");oe=oe.subarray(l),await mr(c)}else{let t=oe.indexOf(10);if(t<0)return;let n=oe.subarray(0,t).toString("utf8");oe=oe.subarray(t+1),await mr(n)}}}var gr=Promise.resolve();process.stdin.on("data",e=>{oe=Buffer.concat([oe,e]),gr=gr.then(()=>Rs()).catch(()=>{})});process.stdin.on("end",()=>{Ve?.close(),process.exit(0)});
