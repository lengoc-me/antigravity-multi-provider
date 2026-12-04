#!/usr/bin/env node
import ft from"node:fs";import{fileURLToPath as br,pathToFileURL as vr}from"node:url";import be from"node:fs";import gn from"node:os";import Oe from"node:path";import{randomUUID as hn}from"node:crypto";import Wt from"node:crypto";var Be="amp_agy_session",zt="amp-studio-",Me=new Map;function mt(){return Wt.randomBytes(32).toString("hex")}var Jt=()=>zt+mt();function Vt(e){return Me.set(e,(Me.get(e)||0)+1),()=>{let t=Me.get(e)-1;t>0?Me.set(e,t):Me.delete(e)}}function Yt(e){return e.startsWith(zt)||Me.has(e)}function Xt(e){let t=String(e||"").trim();if(!t)return"";if(t.length<=8)return"\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";let o=t.slice(0,Math.min(4,t.indexOf("-")>0?t.indexOf("-")+1:3)),n=t.slice(-4);return`${o}\u2022\u2022\u2022\u2022${n}`}function gt(e,t){if(typeof e!="string"||typeof t!="string")return!1;let o=Buffer.from(e,"utf8"),n=Buffer.from(t,"utf8");return o.length===0||o.length!==n.length?!1:Wt.timingSafeEqual(o,n)}function pn(e){let t={};if(!e||typeof e!="string")return t;for(let o of e.split(";")){let n=o.indexOf("=");if(n<=0)continue;let s=o.slice(0,n).trim(),r=o.slice(n+1).trim();if(s)try{t[s]=decodeURIComponent(r)}catch{t[s]=r}}return t}function Qt(e){return`${Be}=${encodeURIComponent(e)}; HttpOnly; SameSite=Strict; Path=/`}function je(e,t,o={}){let n=o.port?String(o.port):null,s=String(e.headers?.host||"").trim().toLowerCase();if(s){let f=n?new Set([`127.0.0.1:${n}`,`localhost:${n}`,`[::1]:${n}`]):null;if(!(f?f.has(s):/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(s)))return{ok:!1,status:403,reason:"Invalid Host header (loopback required)"}}let r=String(e.headers?.origin||"").trim().toLowerCase();if(r){let f=!1;try{let u=new URL(r);f=u.protocol==="http:"&&(u.hostname==="127.0.0.1"||u.hostname==="localhost"||u.hostname==="[::1]")&&(!n||u.port===n)}catch{f=!1}if(!f)return{ok:!1,status:403,reason:"Cross-origin request forbidden"}}let i=String(e.headers?.["x-amp-token"]||"").trim(),a=String(e.headers?.authorization||"").trim(),l=a.toLowerCase().startsWith("bearer ")?a.slice(7).trim():"",c=pn(e.headers?.cookie||""),d=String(c[Be]||"").trim(),m="";if(o.allowQueryToken)try{let f=new URL(e.url||"/","http://127.0.0.1");m=String(f.searchParams.get("token")||"").trim()}catch{m=""}let g=i||l||d||m;return!g||!gt(g,t)?{ok:!1,status:401,reason:"Missing or invalid Studio authentication token"}:{ok:!0,status:200,usedQueryToken:!!(!i&&!l&&!d&&m)}}var fn="http://127.0.0.1:18317";function le(e){let t=typeof e=="string"&&/^http:\/\/127\.0\.0\.1:([0-9]{1,5})$/.exec(e),o=t?Number(t[1]):0;if(!o||o>65535||t[0]!==e)throw new Error("Expected a loopback HTTP URL in the form http://127.0.0.1:<port> with no path, credentials, query, or fragment.");return`http://127.0.0.1:${o}`}async function ge(e={},{probeUrl:t,fetchImpl:o=fetch,timeoutMs:n=500}={}){let s=e?.routing;if(s?.autoDetectExternalRouter===!1&&!s.externalRouterUrl&&!t)return{detected:!1,url:"",reason:"disabled"};let r;try{r=le(t||s?.externalRouterUrl||fn)}catch{return{detected:!1,url:"",reason:"invalid_url"}}try{let i=await o(`${r}/__router/api/health`,{redirect:"error",signal:AbortSignal.timeout(n)});if(!i.ok)return await i.body?.cancel(),{detected:!1,url:"",reason:"http_error"};let a=await i.json().catch(()=>null);return a?.ok!==!0||typeof a.service!="string"||!a.service.length?{detected:!1,url:"",reason:"invalid_health"}:{detected:!0,url:r,service:a.service,version:typeof a.version=="string"?a.version:"",byomEnabled:(a.byomEnabled??a.antigravityByomEnabled)===!0,nativeSplitEnabled:(a.nativeSplitEnabled??a.antigravityNativeSplitEnabled)===!0}}catch{return{detected:!1,url:"",reason:"unreachable"}}}var mn=["low","medium","high","xhigh"],Zt=["minimal","low","medium","high","xhigh","max"],ht=["orchestrator","executor"];function De(e){let t=new Set,o=[];for(let n of Array.isArray(e)?e:[]){let s=String(n||"").toLowerCase().trim();!s||t.has(s)||(t.add(s),o.push(s))}return o.sort((n,s)=>{let r=Zt.indexOf(n),i=Zt.indexOf(s);return r>=0&&i>=0?r-i:r>=0?-1:i>=0?1:0})}function yt(e){return String(e||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}function eo(e){let t=e.match(/^(.+)-(minimal|low|medium|high|xhigh|max)$/i);return t?{id:t[1],effort:t[2].toLowerCase()}:{id:e,effort:""}}function Ie(e,t){let o=String(e||"").trim().replace(/\/+$/,"");if(!o)throw new Error("Provider baseUrl is empty");let n="/"+String(t||"").trim().replace(/^\/+/,"");return/\/(v1|openai)$/i.test(o)&&n.startsWith("/v1/")?o+n.slice(3):/\/v1beta$/i.test(o)&&n.startsWith("/v1beta/")?o+n.slice(7):/\/v1$/i.test(o)&&n.startsWith("/v1beta/")?o.replace(/\/v1$/i,"")+n:o+n}function he(e){let t=typeof e=="string"?{id:e}:e||{};if(t.reasoning===!1||t.supports_reasoning===!1||t.reasoning_type==="none"||t.reasoningType==="none")return{reasoningType:"none",effortLevels:[],defaultEffort:"medium"};let o=t.effortLevels||t.effort_levels||t.reasoning_efforts||t.supported_effort_levels||t.capabilities?.effort_levels;if(Array.isArray(o)&&o.length>0){let n=De(o);if(n.length>0)return{reasoningType:"effort",effortLevels:n,defaultEffort:t.defaultEffort||t.default_effort||(n.includes("high")?"high":n[0])}}return{reasoningType:"effort",effortLevels:[...mn],defaultEffort:t.defaultEffort||"high"}}function ye(e){let t=typeof e=="string"?{id:e}:e||{},o=String(t.id||"").trim().toLowerCase(),n=Number(t.inputTokenLimit||t.contextWindow||t.context_window||t.context_length||t.max_context_length||t.max_input_tokens||t.top_provider?.context_length||t.runtime?.max_input_tokens||0),s=Number(t.autoCompactLimit||t.auto_compact_token_limit||t.runtime?.auto_compact_token_limit||0),r=Number(t.outputTokenLimit||t.maxOutputTokens||t.max_completion_tokens||t.max_output_tokens||t.top_provider?.max_completion_tokens||0),i=n>0?n:0;i<=0&&(o.includes("gemini-")||o.includes("1m")||o.includes("qwen3")&&o.includes("max")?i=1048576:o.includes("claude-opus")||o.includes("claude-sonnet")?i=2e5:o.includes("gpt-5")||o.includes("gpt-6")||o.includes("o3")||o.includes("o4")?i=272e3:o.includes("swe-2")||o.includes("kimi")||o.includes("minimax")?i=262144:o.includes("deepseek")||o.includes("llama")||o.includes("mistral")||o.includes("qwen")?i=131072:i=2e5);let a=s>0?Math.min(i,s):Math.round(i*.9),l=r>0?r:64e3;return{contextWindow:i,autoCompactLimit:a,maxOutputTokens:l}}function to(e,t,o){let n=new Map,s=Array.isArray(t?.models)?t.models:[];for(let l of s){if(!l||!l.name)continue;let c=String(l.name).replace(/^models\//i,"").trim();c&&(n.set(c,l),n.set(c.toLowerCase(),l))}let r=[];Array.isArray(e?.data)?r=e.data:Array.isArray(e?.models)?r=e.models.map(l=>({...l,id:l.id||String(l.name||"").replace(/^models\//i,"")})):Array.isArray(e)&&(r=e);let i=new Set,a=[];for(let l of r){if(!l)continue;let c=String(l.id||l.name||"").replace(/^models\//i,"").trim();if(!c||i.has(c.toLowerCase()))continue;i.add(c.toLowerCase());let d=n.get(c)||n.get(c.toLowerCase())||null,m={...l,id:c,inputTokenLimit:d?.inputTokenLimit||l.inputTokenLimit,outputTokenLimit:d?.outputTokenLimit||l.outputTokenLimit},g=ye(m),f=he(m);a.push({id:c,name:String(l.display_name||d?.displayName||c).trim(),ownedBy:String(l.owned_by||(c.includes("/")?c.split("/")[0]:o.name||o.id)),providerId:o.id,providerName:o.name||o.id,contextWindow:g.contextWindow,autoCompactLimit:g.autoCompactLimit,maxOutputTokens:g.maxOutputTokens,reasoningType:f.reasoningType,effortLevels:f.effortLevels,defaultEffort:f.defaultEffort})}if(s.length>0)for(let l of s){let c=String(l?.name||"").replace(/^models\//i,"").trim();if(!c||i.has(c.toLowerCase()))continue;i.add(c.toLowerCase());let d=ye({...l,id:c}),m=he({...l,id:c});a.push({id:c,name:String(l.displayName||c).trim(),ownedBy:o.name||o.id,providerId:o.id,providerName:o.name||o.id,contextWindow:d.contextWindow,autoCompactLimit:d.autoCompactLimit,maxOutputTokens:d.maxOutputTokens,reasoningType:m.reasoningType,effortLevels:m.effortLevels,defaultEffort:m.defaultEffort})}return a}function ve(){return process.env.GEMINI_HOME&&String(process.env.GEMINI_HOME).trim()?Oe.resolve(String(process.env.GEMINI_HOME).trim()):Oe.join(gn.homedir(),".gemini")}function Ge(){return process.env.AMP_CONFIG_PATH&&String(process.env.AMP_CONFIG_PATH).trim()?Oe.resolve(String(process.env.AMP_CONFIG_PATH).trim()):Oe.join(ve(),"antigravity-multi-provider.json")}function yn(){let e=String(process.env.AMP_PROVIDER_BASE_URL||"").trim(),t=String(process.env.AMP_PROVIDER_API_KEY||"").trim(),o=String(process.env.AMP_PROVIDER_NAME||"Primary Gateway").trim(),n=String(process.env.AMP_PROVIDER_PROTOCOL||"auto").trim().toLowerCase(),s=String(process.env.AMP_DEFAULT_MODEL||"").trim(),r=Number(process.env.AMP_STUDIO_PORT)||18340,i=Number(process.env.AMP_GATEWAY_PORT)||18349,a=[];e&&a.push({id:"default-provider",name:o||"Primary Gateway",baseUrl:e.replace(/\/+$/,""),apiKey:t,protocol:["auto","openai","anthropic"].includes(n)?n:"auto",enabled:!0});let l=[];if(s&&a.length>0){let c=ye(s),d=he(s);l.push({id:s,name:s,providerId:a[0].id,providerName:a[0].name,contextWindow:c.contextWindow,autoCompactLimit:c.autoCompactLimit,maxOutputTokens:c.maxOutputTokens,reasoningType:d.reasoningType,effortLevels:d.effortLevels,defaultEffort:d.defaultEffort,enabled:!0})}return{version:1,studioPort:r,gatewayPort:i,gatewayEnabled:!0,defaultModel:s||"",providers:a,customModels:l,cachedCatalogModels:[]}}function oo(e,t=0){let o=String(e?.id||`provider-${t+1}`).trim()||`provider-${t+1}`,n=String(e?.name||o).trim(),s=String(e?.baseUrl||"").trim().replace(/\/+$/,""),r=String(e?.protocol||"auto").trim().toLowerCase();return{id:o,name:n,baseUrl:s,apiKey:typeof e?.apiKey=="string"?e.apiKey.trim():"",protocol:["auto","openai","anthropic"].includes(r)?r:"auto",enabled:e?.enabled!==!1}}function no(e,t){let o=String(e?.id||"").trim();if(!o)return null;let n=ye(e),s=he(e),r=String(e?.providerId||"").trim(),i=t.get(r)||Array.from(t.values())[0]||null;return{id:o,name:String(e?.name||o).trim(),alias:yt(e?.alias)||yt(o)||"model",roles:Array.isArray(e?.roles)?ht.filter(a=>e.roles.includes(a)):[...ht],...typeof(e?.supportsImages??e?.multimodal)=="boolean"?{supportsImages:e.supportsImages??e.multimodal}:{},providerId:i?i.id:r||"default-provider",providerName:i?i.name:String(e?.providerName||"Provider"),contextWindow:Number(e?.contextWindow)>0?Number(e.contextWindow):n.contextWindow,autoCompactLimit:Number(e?.autoCompactLimit)>0?Number(e.autoCompactLimit):n.autoCompactLimit,maxOutputTokens:Number(e?.maxOutputTokens)>0?Number(e.maxOutputTokens):n.maxOutputTokens,reasoningType:e?.reasoningType||s.reasoningType,effortLevels:Array.isArray(e?.effortLevels)?De(e.effortLevels):s.effortLevels,defaultEffort:String(e?.defaultEffort||s.defaultEffort),enabled:e?.enabled!==!1}}function ne(e){let t=yn(),o=e&&typeof e=="object"?e:{},n=Array.isArray(o.providers)?o.providers:t.providers,s=[],r=new Set;for(let f=0;f<n.length;f++){let u=oo(n[f],f);!u.baseUrl&&!u.name||(r.has(u.id)&&(u.id=`${u.id}-${f+1}`),r.add(u.id),s.push(u))}let i=new Map(s.map(f=>[f.id,f])),a=Array.isArray(o.customModels)?o.customModels:t.customModels,l=[],c=new Set;for(let f of a){let u=no(f,i);if(!u)continue;let p=`${u.providerId}::${u.id.toLowerCase()}`;c.has(p)||(c.add(p),l.push(u))}let d=new Set,m=new Set(l.map(f=>f.alias));for(let f of l){let u=f.alias;for(let p=2;d.has(f.alias);p++){let y=`${u}-${p}`;m.has(y)||(f.alias=y)}d.add(f.alias)}let g=Array.isArray(o.cachedCatalogModels)?o.cachedCatalogModels.filter(f=>f&&f.id).map(f=>{let u=ye(f),p=he(f);return{id:String(f.id).trim(),name:String(f.name||f.id).trim(),ownedBy:String(f.ownedBy||f.owned_by||f.providerName||""),providerId:String(f.providerId||""),providerName:String(f.providerName||""),contextWindow:Number(f.contextWindow)>0?Number(f.contextWindow):u.contextWindow,autoCompactLimit:Number(f.autoCompactLimit)>0?Number(f.autoCompactLimit):u.autoCompactLimit,maxOutputTokens:Number(f.maxOutputTokens)>0?Number(f.maxOutputTokens):u.maxOutputTokens,reasoningType:f.reasoningType||p.reasoningType,effortLevels:Array.isArray(f.effortLevels)?De(f.effortLevels):p.effortLevels,defaultEffort:f.defaultEffort||p.defaultEffort}}):[];return{version:1,studioPort:Number(o.studioPort)>0?Number(o.studioPort):t.studioPort,gatewayPort:Number(o.gatewayPort)>0?Number(o.gatewayPort):t.gatewayPort,gatewayEnabled:o.gatewayEnabled!==!1,defaultModel:String(o.defaultModel??t.defaultModel??"").trim(),providers:s,customModels:l,cachedCatalogModels:g,routing:{backgroundModel:String(o.routing?.backgroundModel||"").trim(),multimodalModel:String(o.routing?.multimodalModel||"").trim(),promptCacheControl:o.routing?.promptCacheControl!==!1,unlockOrchestrator:o.routing?.unlockOrchestrator===!0,externalRouterUrl:o.routing?.externalRouterUrl==null||o.routing.externalRouterUrl===""?"":le(o.routing.externalRouterUrl),autoDetectExternalRouter:o.routing?.autoDetectExternalRouter!==!1},ideSettingsPath:String(o.ideSettingsPath||"").trim(),agyCliSettingsPath:String(o.agyCliSettingsPath||"").trim(),syncedAgyModelKeys:Array.isArray(o.syncedAgyModelKeys)?o.syncedAgyModelKeys.map(f=>String(f||"").trim()).filter(Boolean):[]}}function ae(e,t){let o=Oe.dirname(e);be.mkdirSync(o,{recursive:!0,mode:448});let n=`${e}.${hn()}.tmp`;try{be.writeFileSync(n,t,{mode:384,flag:"wx"}),be.renameSync(n,e)}finally{be.existsSync(n)&&be.unlinkSync(n)}}function ro(e,t){ae(e,JSON.stringify(t,null,2)+`
`)}function so(e,t){if(!e?.apiKey)return"";try{let o=new URL(t);if(["http:","https:"].includes(o.protocol)&&o.origin===new URL(e.baseUrl).origin)return e.apiKey}catch{}return""}function N(e){let t=e||Ge();try{if(be.existsSync(t)){let n=JSON.parse(be.readFileSync(t,"utf8"));if(n?.routing?.externalRouterUrl!=null&&n.routing.externalRouterUrl!=="")try{le(n.routing.externalRouterUrl)}catch{n.routing={...n.routing,externalRouterUrl:"",autoDetectExternalRouter:!1}}return ne(n)}}catch{}let o=ne({});try{ro(t,o)}catch{}return o}function Te(e,t){let o=t||Ge(),n=N(o),s=new Map(n.providers.map(a=>[a.id,a])),r={...n,...e||{},routing:{...n.routing,...e?.routing}};Array.isArray(e?.providers)&&(r.providers=e.providers.map((a,l)=>{let c=String(a?.id||`provider-${l+1}`).trim(),d=so(s.get(c),a?.baseUrl),m=typeof a?.apiKey=="string"?a.apiKey.trim():"",g=m.includes("\u2022\u2022\u2022\u2022"),f=d;return a?.clearApiKey===!0?f="":m&&!g&&(f=m),{...a,id:c,apiKey:f}}));let i=ne(r);return ro(o,i),i}function Fe(e){let t=ne(e);return{...t,providers:t.providers.map(o=>{let n=!!(o.apiKey&&o.apiKey.length>0);return{id:o.id,name:o.name,baseUrl:o.baseUrl,protocol:o.protocol,enabled:o.enabled,hasApiKey:n,apiKeyMasked:n?Xt(o.apiKey):""}})}}function Ke(e,{redact:t=!1}={}){let o=ne(e);return{format:"antigravity-multi-provider-bundle",version:1,exportedAt:new Date().toISOString(),redacted:!!t,defaultModel:o.defaultModel,routing:o.routing,providers:o.providers.map(n=>({id:n.id,name:n.name,baseUrl:n.baseUrl,apiKey:t?"":n.apiKey||"",protocol:n.protocol,enabled:n.enabled!==!1})),customModels:o.customModels.map(n=>({id:n.id,name:n.name,alias:n.alias,roles:n.roles,...n.supportsImages!==void 0?{supportsImages:n.supportsImages}:{},providerId:n.providerId,providerName:n.providerName,contextWindow:n.contextWindow,autoCompactLimit:n.autoCompactLimit,maxOutputTokens:n.maxOutputTokens,reasoningType:n.reasoningType,effortLevels:n.effortLevels,defaultEffort:n.defaultEffort,enabled:n.enabled!==!1}))}}function He(e,t,{replace:o=!1}={}){if(!e||typeof e!="object")throw new Error("Invalid config bundle: expected JSON object");let n=Array.isArray(e.providers)?e.providers:[],s=Array.isArray(e.customModels)?e.customModels:[];if(n.length===0&&s.length===0)throw new Error("Config bundle contains no providers or customModels");for(let g of n){let f=String(g?.baseUrl||"").trim();if(!f)throw new Error(`Provider '${g?.name||g?.id||"unknown"}' is missing baseUrl`);let u;try{u=new URL(f)}catch{throw new Error(`Invalid provider baseUrl: ${f}`)}if(u.protocol!=="http:"&&u.protocol!=="https:")throw new Error(`Provider baseUrl must use http:// or https://: ${f}`)}let r=N(t),i=new Map(r.providers.map(g=>[g.id,g])),a=new Map(o?[]:i);for(let g=0;g<n.length;g++){let f=oo(n[g],g),u=n[g]?.clearApiKey===!0?"":f.apiKey&&!f.apiKey.includes("\u2022\u2022\u2022\u2022")?f.apiKey:so(i.get(f.id),f.baseUrl);a.set(f.id,{...f,apiKey:u,clearApiKey:!u})}let l=Array.from(a.values()),c=g=>`${String(g.providerId||"").toLowerCase()}::${String(g.id||"").toLowerCase()}`,d=new Map(o?[]:r.customModels.map(g=>[c(g),g]));for(let g of s){let f=no(g,a);f&&d.set(c(f),f)}return{saved:Te({providers:l,customModels:Array.from(d.values()),routing:e.routing,defaultModel:String(e.defaultModel||r.defaultModel||"").trim()},t),importedProviders:n.length,importedModels:s.length}}function bt(e){return String(e||"").trim().replace(/^gemini-api:\/\//i,"").replace(/^https?:\/{1,2}(?:127\.0\.0\.1|localhost)(?::\d+)?\//i,"").replace(/^(?:v1(?:beta|alpha|internal)\/)?models\//i,"")}function Le(e,t,o=""){let n=ne(e),s=n.providers.filter(k=>k.enabled!==!1&&k.baseUrl);if(s.length===0)throw new Error("No enabled LLM providers configured. Open Multi-Provider Studio or call amp_configure_provider first.");let r=bt(t||n.defaultModel);if(r||(r=n.customModels.find(v=>v.enabled&&s.some(h=>h.id===v.providerId))?.id||n.cachedCatalogModels.find(v=>s.some(h=>h.id===v.providerId))?.id||""),!r)throw new Error("No target model specified and no default model configured.");let i=/^byom\//i.test(r);i&&(r=r.slice(5));let a=k=>s.some(v=>v.id===k.providerId)&&(!o||k.providerId===o),l=k=>!o||k.providerId===o,c=n.customModels.filter(l),d=n.cachedCatalogModels.filter(l),m=k=>k.find(v=>v.enabled!==!1&&a(v))||k[0],g=k=>{let v=k.toLowerCase();return i?c.find(h=>h.alias===v)||m(c.filter(h=>h.id.toLowerCase()===v)):m(c.filter(h=>h.id.toLowerCase()===v))||c.find(h=>h.alias===v)||m(d.filter(h=>h.id.toLowerCase()===v))},f=eo(r),u=g(r),p=u||f.effort&&g(f.id);if(i&&!p||p&&(p.enabled===!1||!a(p))||o&&!s.some(k=>k.id===o))throw new Error("Requested model or provider is not enabled.");let y=o||p?.providerId||"",b=s.find(k=>k.id===y)||s[0],x=p||{id:r,name:r,providerId:b.id,providerName:b.name,...ye(r),...he(r)};return{modelId:p?.id||r,provider:b,modelMeta:x,effort:!u&&p?f.effort:""}}import{execFileSync as qe}from"node:child_process";import z from"node:fs";import wn from"node:os";import K from"node:path";import{fileURLToPath as xn}from"node:url";import{isDeepStrictEqual as lo}from"node:util";import{isDeepStrictEqual as bn}from"node:util";var ao=/"(?:\\[\s\S]|[^"\\])*"|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|[{}[\]:,]|[^\s{}[\]:,"/]+|\S/g,io=e=>e.startsWith("//")||e.startsWith("/*");function vt(e){let t=(e||"").replace(/^\uFEFF/,"").match(ao)?.filter(n=>!io(n))||[];if(!t.length)return{};let o=JSON.parse(t.filter((n,s)=>n!==","||!["}","]"].includes(t[s+1])).join(" "));if(!o||typeof o!="object"||Array.isArray(o))throw new Error("Settings must contain a JSON object.");return o}function vn(e){let t=[...e.matchAll(ao)].filter(([s])=>!io(s)),o=[],n=1;for(;t[n]?.[0]!=="}";){let s=t[n++];n++;let r=t[n++];if(r[0]==="{"||r[0]==="["){let l=1;for(;l;){let[c]=t[n++];(c==="{"||c==="[")&&l++,(c==="}"||c==="]")&&l--}}let i=t[n-1].index+t[n-1][0].length,a=t[n]?.[0]===","?t[n++].index:null;o.push({name:JSON.parse(s[0]),start:s.index,value:r.index,end:i,comma:a})}return{entries:o,open:t[0].index}}function W(e,t,o,n){let s=vt(e),r=/^[\s\uFEFF]*$/.test(e||"")?`{}
`:e,i=/^\s*(?:\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|\s)*$/.test(r)?`${r}
{}
`:r,{entries:a,open:l}=vn(i),c=a.filter(y=>y.name===t);if(c.length>1)throw new Error("Duplicate AMP-owned setting.");if(!n&&bn(s[t],o))return e;let d=c[0];if(d){if(o!==void 0||n){let x=i.slice(d.value,d.end);return i.slice(0,d.value)+(n?n(x):JSON.stringify(o))+i.slice(d.end)}let y=d.comma??a[a.indexOf(d)-1]?.comma;return[[d.start,d.end],...y==null?[]:[[y,y+1]]].sort((x,k)=>k[0]-x[0]).reduce((x,[k,v])=>x.slice(0,k)+x.slice(v),i)}if(o===void 0&&!n)return e;let m=a[0],g=m?i.lastIndexOf(`
`,m.start-1)+1:-1,f=m&&/^[ \t]*$/.test(i.slice(g,m.start))?i.slice(g,m.start):"  ",u=i.includes(`\r
`)?`\r
`:`
`,p=`${u}${f}${JSON.stringify(t)}: ${n?n("{}"):JSON.stringify(o)}${m?",":u}`;return i.slice(0,l+1)+p+i.slice(l+1)}var ce="jetski.cloudCodeUrl",V="codeiumDev.languageServerEnv",we="codeiumDev.disableOneLS",re="GOOGLE_GEMINI_BASE_URL",Z="GEMINI_API_KEY",ee="amp-local",wt=["CLOUD_CODE_URL","GOOGLE_GEMINI_BASE_URL","AICODE_ENDPOINT_URL"],St="antigravity-multi-provider-gateway.vbs",te=e=>e&&typeof e=="object"&&!Array.isArray(e),co=(e,t)=>typeof t=="string"&&t.trim()!==""&&e===t;function J(e){try{return z.readFileSync(e,"utf8")}catch(t){if(t.code==="ENOENT")return null;throw t}}function se(e){try{return vt(e)}catch{throw new Error("Settings contain invalid JSON or JSONC and were left unchanged.")}}function de(e,t,o,n=!1){if(t===o)return!1;if(n){z.mkdirSync(K.dirname(e),{recursive:!0,mode:448});try{z.writeFileSync(`${e}.bak-amp`,t??`{}
`,{flag:"wx",mode:384})}catch(s){if(s.code!=="EEXIST")throw s}}return ae(e,o),!0}var xt=e=>JSON.stringify(e,null,2)+`
`;function ue(e,t){return le(t.gatewayUrl||t.externalRouterUrl||`http://127.0.0.1:${e?.gatewayPort||18349}`)}function Sn(e="",t=ve()){let o=e||process.env.AMP_AGY_CLI_SETTINGS_PATH||process.env.AGY_CLI_SETTINGS_PATH;return o?K.resolve(o):K.join(t,"antigravity-cli","settings.json")}var uo=(e,t)=>Sn(t.cliSettingsPath||t.settingsPath||e?.agyCliSettingsPath,t.geminiHome);function kn(e="",t=process.platform){let o=e||process.env.AMP_IDE_SETTINGS_PATH;if(o)return K.resolve(o);let n=wn.homedir(),s=t==="win32"?process.env.APPDATA||K.join(n,"AppData","Roaming"):t==="darwin"?K.join(n,"Library","Application Support"):process.env.XDG_CONFIG_HOME||K.join(n,".config");return K.join(s,"Antigravity IDE","User","settings.json")}var kt=(e,t)=>kn(t.ideSettingsPath||t.settingsPath||e?.ideSettingsPath,t.platform);function po(e,t){return`gemini-api://${t}/models/${encodeURIComponent(e)}`}function _n(e,{gatewayUrl:t="http://127.0.0.1:18349"}={}){let o=String(e.name||e.id).trim(),n=String(e.providerName||"").trim();return{modelName:po(e.id,t),label:n&&!o.toLowerCase().includes(n.toLowerCase())?`${o} (${n})`:o}}function fo(e){return Array.isArray(e)?e.map(t=>({entry:t})):te(e)?Object.entries(e).map(([t,o])=>({legacyKey:t,entry:te(o)?{...o,modelName:o.modelName||`gemini-api://${t}`,label:o.label||t}:{modelName:typeof o=="string"?o:`gemini-api://${t}`,label:t}})):[]}function mo(e,t){let o=new Map;for(let n of e.syncedAgyModelKeys){for(let s of[n,po(n,t),`gemini-api://${n}`])o.set(s,n);if(n.startsWith("gemini-api://"))try{o.set(n,decodeURIComponent(new URL(n.slice(13)).pathname.slice(8)))}catch{}}return o}function go(e,t,o){let n=ne(e),s=uo(n,t),r=ue(n,t),i=J(s),a=se(i),l=`${s}.amp-pending-ownership.json`,c=J(l),d=c===null?[]:JSON.parse(c)?.modelNames;if(!Array.isArray(d)||d.some(A=>typeof A!="string"||!/^gemini-api:\/\/http:\/\/127\.0\.0\.1(?::\d+)?\/models\/[^/?#]+$/.test(A)))throw new Error("Invalid AMP CLI pending ownership record.");let m=te(a.customModelsConfig)?a.customModelsConfig:{},g=fo(m.customModels),f=mo(n,r),u=new Set(d),p=g.filter(({legacyKey:A,entry:w})=>!f.has(A)&&!f.has(w?.modelName)&&!u.has(w?.modelName)).map(({entry:A})=>A),y=g.length-p.length,b=new Set(n.providers.filter(A=>A.enabled&&A.baseUrl).map(A=>A.id)),x=new Set(p.map(A=>A?.modelName)),k=[],v=[];if(!o)for(let A of n.customModels.filter(w=>w.enabled&&b.has(w.providerId))){let w=_n(A,{gatewayUrl:r});x.has(w.modelName)||(x.add(w.modelName),p.push(w),k.push(A.id),v.push(w.modelName))}let h=y>0||k.length>0||!o&&te(m.customModels),S=xt({...a,customModelsConfig:{...m,customModels:p}}),E=h&&de(s,i,S,!0);try{lo(v,n.syncedAgyModelKeys)||Te({syncedAgyModelKeys:v},t.configPath)}catch{if(E)try{if(J(s)!==S)throw new Error("Settings changed concurrently.");i===null?z.unlinkSync(s):ae(s,i)}catch{let w={ok:!1,settingsPath:s,gatewayUrl:r,settingsChanged:!0};try{return ae(l,xt({modelNames:[...new Set([...d,...v])]})),{...w,recoveryPath:l,error:"Could not save CLI ownership tracking or restore settings. Pending ownership was saved for recovery."}}catch{return{...w,error:"Could not save CLI ownership tracking, restore settings, or write a recovery record. The original backup was retained."}}}return{ok:!1,settingsPath:s,gatewayUrl:r,settingsChanged:!1,error:"Could not save CLI ownership tracking; CLI settings were left unchanged."}}if(c!==null)try{z.unlinkSync(l)}catch{return{ok:!1,settingsPath:s,gatewayUrl:r,settingsChanged:E,recoveryPath:l,error:"CLI ownership tracking was saved, but the pending ownership record could not be removed."}}return{ok:!0,settingsPath:s,gatewayUrl:r,settingsChanged:E,...o?{removedCount:y}:{syncedCount:k.length,syncedKeys:k}}}var _t=(e,t={})=>go(e,t,!1),En=(e,t={})=>go(e,t,!0);function An(e,t={}){let o=ne(e),n=uo(o,t),s=ue(o,t),r=mo(o,s),i=J(n),a=[],l;try{let c=se(i);a=fo(c.customModelsConfig?.customModels).map(({legacyKey:d,entry:m})=>r.get(d)??r.get(m?.modelName)).filter(Boolean)}catch(c){l=c.message}return{settingsPath:n,gatewayUrl:s,syncedCount:a.length,syncedKeys:a,envSnippet:`GOOGLE_GEMINI_BASE_URL=${s} GEMINI_API_KEY=${ee} agy models`,...l?{error:l}:{}}}function xe(e,t,o,n){return{settingsPath:e,gatewayUrl:t,installed:n!==null||z.existsSync(K.dirname(e)),backupExists:z.existsSync(`${e}.bak-amp`),inSync:o[ce]===t&&o[we]===!0&&o[V]?.[re]===t&&o[V]?.[Z]===ee}}function Cn(e,t={}){let o=kt(e,t),n=ue(e,t),s=J(o);try{return xe(o,n,se(s),s)}catch(r){return{...xe(o,n,{},s),error:r.message}}}function Mn(e,t={}){let o=kt(e,t),n=ue(e,t),s=J(o),r=se(s),i=xe(o,n,r,s);if(i.inSync)return{...i,ok:!0,settingsChanged:!1};let a=`${o}.install-amp`,l=J(a),c=ho(l),d={cloud:r[ce],oneLs:r[we],base:r[V]?.[re],key:r[V]?.[Z]},m={cloud:n,oneLs:!0,base:n,key:ee},g=Object.fromEntries(Object.entries(d).map(([x,k])=>[x,c&&lo(k,c.applied[x])?c.original[x]:k]));c&&d.key===ee&&d.base!==c.applied.base&&!co(d.base,c.original.base)&&delete g.key,c&&d.base===c.applied.base&&d.key!==ee&&(g.base=d.base),te(r[V])?c&&(g.env=c.original.env):g.env=r[V];let f=!!(te(r[V])&&(c?.envWasObject??!0)),u=W(s,ce,m.cloud);u=W(u,we,m.oneLs);let p=x=>W(W(x,re,m.base),Z,m.key);u=te(r[V])?W(u,V,void 0,p):W(u,V,{[re]:n,[Z]:ee});let y=se(u);ae(a,xt({original:g,applied:m,envWasObject:f}));let b;try{b=de(o,s,u,!0)}catch(x){throw l===null?z.unlinkSync(a):ae(a,l),x}return{...xe(o,n,y,u),ok:!0,settingsChanged:b}}function ho(e){if(e===null)return null;let t=se(e);if(!te(t.original)||!te(t.applied)||t.applied.key!==ee||typeof t.envWasObject!="boolean")throw new Error("Invalid AMP IDE install snapshot.");return t}function Tn(e,t={}){let o=kt(e,t),n=ue(e,t),s=J(o),r=se(s),i=`${o}.install-amp`,a=ho(J(i)),l=r[V];if(!a){let x=xe(o,n,r,s);if(!x.backupExists||s===null)return{...x,ok:!0,settingsChanged:!1};let k=w=>typeof w=="string"&&/^http:\/\/127\.0\.0\.1(?::\d+)?$/.test(w),v=te(l)&&l[Z]!==void 0&&l[Z]!==ee,h=!v&&(l?.[re]===n||l?.[Z]===ee&&k(l?.[re])),S=!v&&(r[ce]===n||h&&r[ce]===l[re]),E=s;S&&(E=W(E,ce,void 0)),(h||S)&&r[we]===!0&&(E=W(E,we,void 0)),te(l)&&(h||l[Z]===ee)&&(E=W(E,V,void 0,w=>(h&&(w=W(w,re,void 0)),l[Z]===ee?W(w,Z,void 0):w)));let A=de(o,s,E);return{...xe(o,n,se(E),E),ok:!0,settingsChanged:A}}let{original:c,applied:d,envWasObject:m}=a,g=s;r[ce]===d.cloud&&(g=W(g,ce,c.cloud)),r[we]===d.oneLs&&(g=W(g,we,c.oneLs));let f=te(l)&&l[Z]===d.key,u=te(l)&&l[re]===d.base,p=f&&!u&&!co(l[re],c.base)&&c.key!==void 0&&c.key!==ee;if(f||u&&l[Z]===void 0&&c.key===void 0){let k=W(g,V,void 0,v=>(u&&(v=W(v,re,c.base)),f&&(v=W(v,Z,p?void 0:c.key)),v));g=!m&&!Object.keys(se(k)[V]).length?W(g,V,c.env):k}let y=s!==null&&de(o,s,g),b;try{z.unlinkSync(i)}catch{b="IDE settings were restored, but the AMP install snapshot could not be removed."}return{...xe(o,n,se(g),g),ok:!b,settingsChanged:y,...b?{error:b}:{},...p?{credentialRestoreSkipped:p,warning:"The Gemini base URL changed while synced; the saved API key was not restored."}:{}}}function Et(e,t){let o=n=>typeof n=="string"&&/^[a-z]:\\(?:[^<>:"/|?*%^!&'\x00-\x1f]+\\)*[^<>:"/|?*%^!&'\x00-\x1f]+$/i.test(n)&&K.win32.basename(n).toLowerCase()===t;for(let n of e)if(o(n))try{let s=z.realpathSync(n);if(o(s)&&z.statSync(s).isFile())return s}catch{}return null}function Ln(e){let t=e.desktopExecutablePaths??[process.env.LOCALAPPDATA&&K.win32.join(process.env.LOCALAPPDATA,"Programs","Antigravity","Antigravity.exe"),...[process.env.ProgramFiles,process.env["ProgramFiles(x86)"]].map(o=>o&&K.win32.join(o,"Antigravity","Antigravity.exe"))];return Et(t,"antigravity.exe")}var yo=e=>Et([e.nodeExecutable??process.execPath],"node.exe");function bo(e){let t=e.cliScriptPath??xn(new URL("../../bin/cli.mjs",import.meta.url));return Et([t],"cli.mjs")}function At(e,t){let o=(t.platform||process.platform)==="win32",n=K.resolve(t.launcherPath||K.join(t.geminiHome||ve(),o?"launch-antigravity-amp.cmd":"env-amp.sh")),s=o?/\.cmd$/i.test(n)?n.replace(/\.cmd$/i,".vbs"):`${n}.vbs`:"",r=ue(e,t),i=le(`http://127.0.0.1:${e?.gatewayPort||18349}`).split(":").at(-1),a=`http://127.0.0.1:${i}/healthz`,l=`fetch('${a}',{redirect:'error',signal:AbortSignal.timeout(800)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))`,c={CLOUD_CODE_URL:r,GOOGLE_GEMINI_BASE_URL:r,AICODE_ENDPOINT_URL:r,GEMINI_API_KEY:ee},d="Generated by antigravity-multi-provider",m=o?Ln(t):null,g=o?yo(t):null,f=o?bo(t):null,u=g&&f?[`"${g}" -e "${l}" >nul 2>&1`,"if errorlevel 1 (",`  "${g}" -e "require('node:child_process').spawn(process.execPath,process.argv.slice(1),{windowsHide:true,detached:true,stdio:'ignore'}).unref()" "${f}" gateway --port ${i} >nul 2>&1`,`  "${g}" -e "(async()=>{for(let i=0;i<25;i++){try{const r=await fetch('${a}',{redirect:'error',signal:AbortSignal.timeout(400)});if(r.ok)process.exit(0)}catch{}await new Promise(r=>setTimeout(r,200))}process.exit(1)})()" >nul 2>&1`,")"]:[],p=o?m&&["@echo off",`REM ${d}`,"setlocal DisableDelayedExpansion",...Object.entries(c).map(([w,_])=>`set "${w}=${_}"`),`if not exist "${m}" (`,"  >&2 echo Antigravity executable not found. Run AMP sync again after installing it.","  exit /b 1",")",...u,`start "" "${m}"`]:[`# ${d}`,...Object.entries(c).map(([w,_])=>`export ${w}="${_}"`)],y=p?[...p,""].join(o?`\r
`:`
`):null,b=o&&m?[`' ${d}`,"Option Explicit","Dim sh, fs, env, exePath, nodePath, cliPath, cmdLine, i",'Set sh = CreateObject("WScript.Shell")','Set fs = CreateObject("Scripting.FileSystemObject")','Set env = sh.Environment("Process")',...Object.entries(c).map(([w,_])=>`env("${w}") = "${_}"`),`exePath = "${m}"`,"If Not fs.FileExists(exePath) Then WScript.Quit 1",...g&&f?[`nodePath = "${g}"`,`cliPath = "${f}"`,"If fs.FileExists(nodePath) And fs.FileExists(cliPath) Then",`  cmdLine = """" & nodePath & """ -e ""${l}"""`,"  If sh.Run(cmdLine, 0, True) <> 0 Then",`    sh.Run """" & nodePath & """ """ & cliPath & """ gateway --port ${i}", 0, False`,"    For i = 1 To 25","      WScript.Sleep 200","      If sh.Run(cmdLine, 0, True) = 0 Then Exit For","    Next","  End If","End If"]:[],'sh.Run """" & exePath & """", 1, False']:null,x=b?[...b,""].join(`\r
`):null,k=J(n),v=s?J(s):null,h=(w,_)=>w?.split(/\r?\n/).some(I=>I===`${_} ${d}`)===!0,S=h(k,o?"REM":"#"),E=s?h(v,"'"):!1;return{raw:k,text:y,rawVbs:v,vbsText:x,vbsFile:s,vbsInstalled:E,status:{installed:S,inSync:y!==null&&k===y&&(!x||v===x),envFile:n,launcherPath:n,...s?{silentLauncherPath:s}:{}}}}function vo(){let e="HKCU\\Environment";return{get(t){try{let n=qe("reg.exe",["query",e,"/v",t],{encoding:"utf8",stdio:["ignore","pipe","ignore"],windowsHide:!0}).split(/\r?\n/).find(s=>new RegExp(`^\\s*${t}\\s+REG_(?:EXPAND_)?SZ\\s+`,"i").test(s));return n?n.replace(new RegExp(`^\\s*${t}\\s+REG_(?:EXPAND_)?SZ\\s+`,"i"),"").trim():null}catch{return null}},set(t,o){qe("reg.exe",["add",e,"/v",t,"/t","REG_SZ","/d",o,"/f"],{stdio:"ignore",windowsHide:!0})},remove(t){try{qe("reg.exe",["delete",e,"/v",t,"/f"],{stdio:"ignore",windowsHide:!0})}catch{}},broadcast(){try{qe("powershell.exe",["-NoProfile","-NonInteractive","-Command",`Add-Type -Namespace Win32 -Name Native -MemberDefinition '[DllImport("user32.dll",SetLastError=true,CharSet=CharSet.Auto)] public static extern IntPtr SendMessageTimeout(IntPtr hWnd,uint Msg,UIntPtr wParam,string lParam,uint fuFlags,uint uTimeout,out UIntPtr lpdwResult);' -ErrorAction SilentlyContinue; $r=[UIntPtr]::Zero; [void][Win32.Native]::SendMessageTimeout([IntPtr]0xffff,0x1A,[UIntPtr]::Zero,'Environment',2,1000,[ref]$r)`],{stdio:"ignore",windowsHide:!0,timeout:4e3})}catch{}}}}function Ct(e){return e.startupDir?K.resolve(e.startupDir):process.env.APPDATA?K.win32.join(process.env.APPDATA,"Microsoft","Windows","Start Menu","Programs","Startup"):""}function wo(e,t){return t?e.persistEnv!==void 0?!!e.persistEnv:e.envStore||e.startupDir?!0:!e.geminiHome&&!e.launcherPath&&!e.platform:!1}function xo(e){let t=J(e);if(!t)return null;try{let o=JSON.parse(t);return o?.managedBy==="antigravity-multi-provider"?o:null}catch{return null}}var Pn=(e,t={})=>{let o=At(e,t),n=(t.platform||process.platform)==="win32",s=K.join(t.geminiHome||ve(),"amp-user-env.json"),r=xo(s),i=n?Ct(t):"",a=i?K.join(i,St):"",l=a?J(a):null,c=!!(l&&l.includes("Generated by antigravity-multi-provider"));return{...o.status,persistentEnv:{enabled:!!r,gatewayUrl:r?.gatewayUrl||"",inSync:!!(r&&r.gatewayUrl===ue(e,t))},startupGateway:{installed:c,path:a||""}}};function In(e,t={}){let{raw:o,text:n,rawVbs:s,vbsText:r,vbsFile:i,vbsInstalled:a,status:l}=At(e,t);if(o!==null&&!l.installed)throw new Error("Launcher path already contains a file not managed by AMP.");if(s!==null&&!a)throw new Error("Silent launcher path already contains a file not managed by AMP.");if(n===null)throw new Error("Antigravity executable not found at a safe absolute installation path.");let c=de(l.envFile,o,n),d=r!==null&&i?de(i,s,r):!1,m=(t.platform||process.platform)==="win32",g=ue(e,t),f=K.join(t.geminiHome||ve(),"amp-user-env.json"),u=!1,p=!1,y=!1,b=!1,x=m?Ct(t):"",k=x?K.join(x,St):"";if(wo(t,m)){let v=t.envStore||vo();for(let w of wt)v.get(w)!==g&&(v.set(w,g),u=!0);let h=JSON.stringify({managedBy:"antigravity-multi-provider",gatewayUrl:g,vars:wt},null,2)+`
`;de(f,J(f),h)&&(u=!0),u&&typeof v.broadcast=="function"&&v.broadcast(),y=!0;let S=!!t.useExternalRouter,E=k?J(k):null,A=!!(E&&E.includes("Generated by antigravity-multi-provider"));if(S)A&&k&&(z.unlinkSync(k),p=!0),b=!1;else if(k){let w=yo(t),_=bo(t),I=le(`http://127.0.0.1:${e?.gatewayPort||18349}`).split(":").at(-1);if(w&&_){let U=`fetch('${`http://127.0.0.1:${I}/healthz`}',{redirect:'error',signal:AbortSignal.timeout(800)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))`,H=["' Generated by antigravity-multi-provider","Option Explicit","Dim sh, fs, nodePath, cliPath, cmdLine",'Set sh = CreateObject("WScript.Shell")','Set fs = CreateObject("Scripting.FileSystemObject")',`nodePath = "${w}"`,`cliPath = "${_}"`,"If fs.FileExists(nodePath) And fs.FileExists(cliPath) Then",`  cmdLine = """" & nodePath & """ -e ""${U}"""`,"  If sh.Run(cmdLine, 0, True) <> 0 Then",`    sh.Run """" & nodePath & """ """ & cliPath & """ gateway --port ${I}", 0, False`,"  End If","End If",""].join(`\r
`);if(E!==null&&!A)throw new Error("Startup gateway path already contains a file not managed by AMP.");p=de(k,E,H),b=!0}}}return{...l,installed:!0,inSync:!0,ok:!0,persistentEnv:{enabled:y,gatewayUrl:y?g:"",inSync:y},startupGateway:{installed:b,path:k||""},settingsChanged:c||d||u||p}}function On(e,t={}){let{status:o,vbsFile:n,vbsInstalled:s}=At(e,t);o.installed&&z.unlinkSync(o.envFile),s&&n&&z.unlinkSync(n);let r=(t.platform||process.platform)==="win32",i=K.join(t.geminiHome||ve(),"amp-user-env.json"),a=xo(i),l=r?Ct(t):"",c=l?K.join(l,St):"",d=c?J(c):null,m=!!(d&&d.includes("Generated by antigravity-multi-provider")),g=!1,f=!1;if(r&&a&&(wo(t,r)||t.envStore)){let u=t.envStore||vo();for(let p of wt){let y=u.get(p);y&&y===a.gatewayUrl&&(u.remove(p),g=!0)}try{z.unlinkSync(i),g=!0}catch{}g&&typeof u.broadcast=="function"&&u.broadcast()}return r&&m&&c&&(z.unlinkSync(c),f=!0),{...o,installed:!1,inSync:!1,ok:!0,persistentEnv:{enabled:!1,gatewayUrl:"",inSync:!1},startupGateway:{installed:!1,path:c||""},settingsChanged:o.installed||s||g||f}}function Mt(e,t,o,n,s){let r={...t,settingsPath:void 0},i=(d,m)=>{try{return d(e,m)}catch(g){return{ok:!1,error:g.message,settingsChanged:!1}}},a=i(o,t),l=i(n,r),c=i(s,r);return{...a,ok:a.ok!==!1&&l.ok!==!1&&c.ok!==!1,cli:a,ide:l,desktop:c,settingsChanged:!!(a.settingsChanged||l.settingsChanged||c.settingsChanged)}}var We=(e,t={})=>Mt(e,t,_t,Mn,In),ze=(e,t={})=>Mt(e,t,En,Tn,On),Je=(e,t={})=>Mt(e,t,An,Cn,Pn);import Nn from"node:http";import Un from"node:https";import pe from"node:crypto";var Tt=class{#e=new Map;constructor({threshold:t=3,cooldownMs:o=3e4,now:n=Date.now}={}){this.threshold=t,this.cooldownMs=o,this.now=n}acquire(t){let o=this.#e.get(t)||{failures:0,openedAt:null,probe:!1,generation:0,lastStatus:503};if(o.openedAt!==null){if(o.probe||this.now()-o.openedAt<this.cooldownMs)return null;o.probe=!0}this.#e.set(t,o);let n=o.generation,s=!1;return r=>{s||n!==o.generation||(s=!0,r===429||r>=500&&r<600?(o.lastStatus=r,(++o.failures>=this.threshold||o.probe)&&(o.openedAt=this.now(),o.generation++)):(o.failures=0,o.probe&&o.generation++,o.openedAt=null),o.probe=!1)}}lastStatus(t){return this.#e.get(t)?.lastStatus||503}};function So(e){let t=e?.generateContentRequest||e?.generate_content_request||e?.request||e,o=t?.contents||t?.messages||t?.input||[];return[...Ve(t?.systemInstruction?.parts||t?.system_instruction?.parts),...Ve(t?.system),...Array.isArray(o)?o.flatMap(n=>{let s=n?.parts||n?.content;return typeof s=="string"?[{text:s}]:Array.isArray(s)?s:n?.type?[n]:[]}):[]]}function Ve(e){return Array.isArray(e)?e:[]}function ko(e){return So(e).some(t=>t&&(t.inlineData||t.inline_data||t.fileData||t.file_data||t.image_url||t.image||["image","image_url","input_image","video","video_url","input_video","file","input_file","document","input_audio","audio"].includes(t.type)))}function Xe(e){let t=e?.generateContentRequest||e?.generate_content_request||e?.request||e;return Math.ceil(Buffer.byteLength(JSON.stringify({contents:t?.contents??t?.messages??t?.input??t?.prompt,system:t?.systemInstruction??t?.system_instruction??t?.system??t?.instructions,tools:t?.tools??t?.functionDeclarations??t?.function_declarations}))/4)}function Rn(e,t){let o=e?.generateContentRequest||e?.generate_content_request||e?.request||e,n=o?.contents||o?.messages||o?.input,s=c=>Array.isArray(c)?c.length>0:!!c;if([o?.tools,o?.functionDeclarations,o?.function_declarations,o?.functions].some(s)||ko(e)||Xe(e)>4e3||Array.isArray(n)&&n.some(c=>s(c?.tool_calls)||c?.role==="tool")||So(e).some(c=>c?.functionCall||c?.functionResponse||c?.function_call||c?.function_response))return!1;let r=Ve(n).filter(c=>c?.role==="user").at(-1),i=r?r.parts??r.content:typeof n=="string"?n:n===void 0?o?.prompt:void 0,a=[t,e?.model,o?.model,e?.tier,e?.metadata?.tier,e?.metadata?.requestType];return e?.metadata?.utility===!0||a.some(c=>typeof c=="string"&&/\bflash[-_]lite\b/i.test(c))?!0:[...a,...typeof i=="string"?[i]:Ve(i).filter(c=>!c?.role&&!c?.thought).map(c=>c?.text)].some(c=>typeof c=="string"&&(/^\s*\/compact(?:\s|$)/i.test(c)||/^\s*(?:(?:please\s+)?(?:generate|create|write|provide|suggest)\s+(?:only\s+)?(?:a\s+)?(?:short\s+|brief\s+|concise\s+)?(?:conversation\s+|chat\s+|session\s+)?title\b|title[-_ ]generation\b|you are a title generator\b)/i.test(c)))}function _o(e,{enabled:t=!0,skipCache:o=!1}={}){if(!t||o)return e;let n=structuredClone(e);typeof n.system=="string"&&n.system&&(n.system=[{type:"text",text:n.system}]);let s=n.messages||[],r=s.filter(c=>c.role==="user").slice(-2);for(let c of r)typeof c.content=="string"&&c.content&&(c.content=[{type:"text",text:c.content}]);let i=[n.system?.at?.(-1),n.tools?.at(-1),...r.map(c=>c.content?.at?.(-1))],l=4-[n,...Array.isArray(n.system)?n.system:[],...n.tools||[],...s.flatMap(c=>Array.isArray(c.content)?c.content:[])].filter(c=>c?.cache_control).length;for(let c of i)l>0&&c&&typeof c=="object"&&!c.cache_control&&(c.cache_control={type:"ephemeral"},l--);return n}var Ye=class{constructor({circuitBreaker:t=new Tt}={}){this.circuitBreaker=t}route(t,o,n){let s=Le(t,o),r=t.routing?.backgroundModel&&Rn(n,o);return r&&(s=Le(t,t.routing.backgroundModel)),(s.modelMeta.supportsImages===!1||s.modelMeta.supportsImages!==!0&&!/(?:gemini|claude|gpt-4o|gpt-[56]|vision|[/-]vl\b)/i.test(s.modelId))&&t.routing?.multimodalModel&&ko(n)&&(s=Le(t,t.routing.multimodalModel)),{target:s,effort:r?"minimal":s.effort,skipCache:!!r}}};var Ze="c2tpcF90aG91Z2h0X3NpZ25hdHVyZV92YWxpZGF0b3I=";function Eo(e){return typeof e=="string"&&/^(?:amp-|agy-openai-reasoning-v1:|agy-anthropic-sig-v1:|agy-raw-sig-v1:)/.test(e)}var Qe=class{#e=new Map;#t=0;#o=0;constructor({maxEntries:t=500,ttlMs:o=18e5,now:n=Date.now}={}){this.maxEntries=Number.isSafeInteger(t)&&t>0?t:500,this.ttlMs=Number.isFinite(o)&&o>0?o:18e5,this.now=n}set(t,o){for(this.prune(),this.#e.delete(t),this.#e.set(t,{value:o,expires:this.now()+this.ttlMs});this.#e.size>this.maxEntries;)this.#e.delete(this.#e.keys().next().value);return this}get(t){let o=this.#e.get(t);if(this.#e.delete(t),!o||o.expires<=this.now()){this.#o++;return}return this.#e.set(t,o),this.#t++,o.value}delete(t){return this.#e.delete(t)}prune(){let t=this.#e.size,o=this.now();for(let[n,s]of this.#e)s.expires<=o&&this.#e.delete(n);return t-this.#e.size}stats(){return this.prune(),{size:this.#e.size,maxEntries:this.maxEntries,ttlMs:this.ttlMs,hits:this.#t,misses:this.#o}}};var Lt=new Map;function tt(e,{method:t="GET",headers:o={},body:n=null,timeoutMs:s=45e3,signal:r,onEvent:i}={}){return new Promise((a,l)=>{let c;try{c=new URL(e)}catch(u){return l(new Error(`Invalid upstream URL "${e}": ${u.message}`))}let d=c.protocol==="https:"?Un:Nn,m=n==null?null:Buffer.isBuffer(n)?n:Buffer.from(typeof n=="string"?n:JSON.stringify(n),"utf8"),g={...o};m&&!g["Content-Length"]&&!g["content-length"]&&(g["Content-Length"]=String(m.length));let f=d.request(c,{method:t,headers:g,timeout:s,signal:r},u=>{if(i&&u.statusCode>=200&&u.statusCode<300&&/^text\/event-stream\b/i.test(u.headers["content-type"]||""))return $n(u,i).then(b=>a({status:u.statusCode,headers:u.headers,data:b}),l);let p=[],y=0;u.on("error",l),u.on("data",b=>{if(y+=b.length,y>32*1024*1024)return u.destroy(new Error("Provider response exceeds limit"));p.push(b)}),u.on("end",()=>{let b=Buffer.concat(p).toString("utf8"),x=null;try{x=b?JSON.parse(b):null}catch{x=null}a({status:u.statusCode||200,headers:u.headers,data:x,rawText:b})})});f.on("error",l),f.on("timeout",()=>f.destroy(new Error(`Request timed out after ${s}ms`))),m&&m.length>0&&f.write(m),f.end()})}async function $n(e,t){e.setEncoding("utf8");let o="",n=0,s=async r=>{let i=r.split(/\r?\n/).filter(l=>l.startsWith("data:")).map(l=>l.slice(5).trimStart()).join(`
`);if(!i||i==="[DONE]")return;let a=JSON.parse(i);if(!Se(a))throw new Error("Invalid provider stream event.");if(a?.error||a?.type==="error")throw new Error("Provider returned a streaming error.");await t(a)};for await(let r of e){if(n+=Buffer.byteLength(r),n>32*1024*1024)throw new Error("Provider response exceeds limit");o+=r;let i;for(;i=/\r?\n\r?\n/.exec(o);)await s(o.slice(0,i.index)),o=o.slice(i.index+i[0].length)}return o.trim()&&await s(o),t.result()}function Ao(e,t,o,n){let s=new Map,r=new Map,i={},a={},l=!1,c=!1,d=new Set,m=async(f,u)=>{let p=l&&!d.has(f)?`
`:"";d.add(f),l=!0,await t({index:0,text:p+u,usage:a})},g=async f=>{let u=await o?.(e,f);if(e==="openai"){i.id=f.id||i.id,i.model=f.model||i.model,f.usage&&(a=f.usage);for(let[p,y]of G(f.choices).entries()){let b=y.index??p,x=s.get(b)||{index:b,message:{role:"assistant",content:"",reasoning_content:""},calls:new Map};s.set(b,x);let k=y.delta||y.message||{};typeof k.content=="string"&&k.content&&(x.message.content+=k.content,u||await t({index:b,text:k.content,usage:a})),x.message.reasoning_content+=k.reasoning_content||"";for(let v of G(k.tool_calls)){let h=v.index??0,S=x.calls.get(h)||Re("","","");S.id||=v.id,S.function.name+=v.function?.name||"",S.function.arguments+=v.function?.arguments||"",x.calls.set(h,S),!u&&n&&S.id&&S.function.name&&await n({index:b,usage:a,id:S.id,...S.function})}x.finish_reason=y.finish_reason||x.finish_reason}return}if(f.type==="message_start")i=f.message||{},a={...i.usage};else if(f.type==="content_block_start"){let p=f.content_block;if(!p)return;r.set(f.index,{...p}),!u&&p.type==="text"&&p.text&&await m(f.index,p.text),!u&&p.type==="tool_use"&&await n?.({index:0,usage:a,id:p.id,name:p.name,arguments:""})}else if(f.type==="content_block_delta"){let p=r.get(f.index);if(!p)return;let y=f.delta;y?.type==="text_delta"&&y.text?(p.text=(p.text||"")+y.text,u||await m(f.index,y.text)):y?.type==="input_json_delta"?(p.partial=(p.partial||"")+y.partial_json,u||await n?.({index:0,usage:a,id:p.id,name:p.name,arguments:p.partial})):y?.type==="thinking_delta"&&(p.thinking=(p.thinking||"")+y.thinking)}else f.type==="message_delta"?(i.stop_reason=f.delta?.stop_reason,a={...a,...f.usage}):f.type==="message_stop"&&(c=!0)};return g.result=()=>{if(e==="anthropic"){if(!c||!i.stop_reason)throw Object.assign(new Error("Truncated Anthropic stream: missing message_stop or stop reason."),{code:"AMP_TRUNCATED_MESSAGES_STREAM"});return{...i,usage:a,content:[...r.values()].map(({partial:f,...u})=>f!==void 0?{...u,input:Se(f)}:u)}}if(!s.size||[...s.values()].some(f=>!f.finish_reason))throw new Error("Incomplete OpenAI stream.");return{...i,object:"chat.completion",usage:a,choices:[...s.values()].map(({calls:f,...u})=>(f.size&&(u.message.tool_calls=[...f.values()]),u))}},g}var G=e=>Array.isArray(e)?e:[],Mo={type:"object",properties:{}};function Se(e){try{let t=typeof e=="string"?JSON.parse(e):e;return t&&typeof t=="object"&&!Array.isArray(t)?t:null}catch{return null}}function nt(e,t,o){return{type:"function",function:{name:e,...t?{description:t}:{},parameters:o||Mo}}}function Re(e,t,o){return{id:e,type:"function",function:{name:t,arguments:typeof o=="string"?o:JSON.stringify(o??{})}}}function ot(e){return{type:"image_url",image_url:{url:e}}}function Bn(e){return e?.type==="url"&&e.url?ot(e.url):e?.type==="base64"&&e.data?ot(`data:${e.media_type};base64,${e.data}`):null}function Co(e){return typeof e=="string"?e?[{type:"text",text:e}]:[]:G(e).flatMap(t=>{if(t?.type==="text"&&t.text)return[{type:"text",text:t.text}];if(t?.type==="image_url"){let o=t.image_url?.url||t.image_url,n=typeof o=="string"&&o.match(/^data:(image\/[^;,]+);base64,(.+)$/s);if(n)return[{type:"image",source:{type:"base64",media_type:n[1],data:n[2]}}];if(typeof o=="string"&&/^https?:\/\//i.test(o))return[{type:"image",source:{type:"url",url:o}}];throw new Error("Anthropic requires an inline image or HTTP(S) image URL.")}if(t?.type==="file"){if(t.file?.file_data&&/^data:application\/pdf;base64,/i.test(t.file.file_data))return[{type:"document",source:{type:"base64",media_type:"application/pdf",data:t.file.file_data.split(",")[1]}}];if(/^https?:\/\//i.test(t.file?.file_url||""))return[{type:"document",source:{type:"url",url:t.file.file_url}}];throw new Error("Anthropic requires an inline PDF or HTTP(S) document URL.")}if(t?.type==="video_url"||t?.type==="input_audio")throw new Error("This Anthropic adapter cannot translate video or audio.");return[]})}function It(e){return e.every(t=>t.type==="text")?e.map(t=>t.text).join(`
`):e}function ke(e={}){e||={};let t=Number(e.cached_tokens??e.cache_read_input_tokens??e.prompt_tokens_details?.cached_tokens??e.input_tokens_details?.cached_tokens)||0,o=Number(e.prompt_tokens??(Number(e.input_tokens)||0)+(Number(e.cache_read_input_tokens)||0)+(Number(e.cache_creation_input_tokens)||0))||0,n=Number(e.completion_tokens??e.output_tokens)||0;return{...e,prompt_tokens:o,completion_tokens:n,cached_tokens:t,total_tokens:Number(e.total_tokens)||o+n}}function To(e){let t=e.inlineData||e.inline_data,o=e.fileData||e.file_data;if(!t&&!o)return null;let n=(t||o).mimeType||(t||o).mime_type||"",s=t?`data:${n};base64,${t.data}`:o.fileUri||o.file_uri;if(!s)throw new Error("Media part is missing its data or URI.");return/^image\//i.test(n)?ot(s):/^video\//i.test(n)?{type:"video_url",video_url:{url:s}}:t&&/^audio\/(?:mpeg|mp3|wav)$/i.test(n)?{type:"input_audio",input_audio:{data:t.data,format:/wav$/i.test(n)?"wav":"mp3"}}:{type:"file",file:t?{file_data:s,filename:n==="application/pdf"?"input.pdf":"input"}:{file_url:s}}}function et(e){return Array.isArray(e)?e.map(et):!e||typeof e!="object"?e:Object.fromEntries(Object.entries(e).map(([t,o])=>[t,t==="type"&&typeof o=="string"&&/^(?:OBJECT|ARRAY|STRING|NUMBER|INTEGER|BOOLEAN|NULL)$/.test(o)?o.toLowerCase():t==="properties"&&o&&typeof o=="object"?Object.fromEntries(Object.entries(o).map(([n,s])=>[n,et(s)])):et(o)]))}function jn(e){let t=e.response,o=G(e.parts),n=[],s=[];for(let i of o){if(!i||typeof i!="object")continue;if(typeof i.text=="string"){n.push(i.text);continue}let a=To(i);if(a){s.push(a);continue}try{n.push(JSON.stringify(i))}catch{n.push(String(i))}}let r;return t!=null?typeof t=="string"?r=[t,...n].filter(Boolean).join(`
`):typeof t=="object"&&!Array.isArray(t)&&Object.keys(t).length===0&&n.length>0?r=n.join(`
`):n.length>0?r=typeof t=="object"&&!Array.isArray(t)?JSON.stringify({...t,partsText:n.join(`
`)}):JSON.stringify({response:t,partsText:n.join(`
`)}):r=JSON.stringify(t):n.length>0?r=n.join(`
`):e.output!==void 0?r=typeof e.output=="string"?e.output:JSON.stringify(e.output):e.result!==void 0?r=typeof e.result=="string"?e.result:JSON.stringify(e.result):s.length>0?r="[Tool returned media attachment]":r="{}",{text:r||"{}",media:s}}function Lo(e,{replayCache:t,replayScope:o=""}={}){let n=[],s=e?.systemInstruction||e?.system_instruction,r=G(s?.parts).map(p=>p?.text).filter(p=>typeof p=="string").join(`
`);r&&n.push({role:"system",content:r});let i=[],a=null,l=()=>{if(!i.length)return;let p=a||n.at(-1),y=i.filter(b=>b.result);if(p){y.length?p.tool_calls=y.map(x=>x.chat):delete p.tool_calls;let b=i.filter(x=>!x.result).map(x=>`[Earlier tool call ${x.chat.function.name}]`).join(`
`);b&&(p.content=`${p.content||""}
${b}`.trimStart())}n.push(...y.map(b=>b.result)),i=[],a=null};for(let p of G(e?.contents)){let y=p.role==="model"?"assistant":"user",b=[],x=[],k=[],v=[];for(let h of G(p.parts)){if(!h||typeof h!="object")continue;let S=h.functionCall||h.function_call,E=h.functionResponse||h.function_response;if(S?.name&&y==="assistant"){let A=typeof S.id=="string"&&S.id.length<=100&&t?.get(`${o}:${S.id}`),w=A?.name===S.name?A.upstreamId:S.id||`call_${pe.randomUUID().replace(/-/g,"")}`;x.push({chat:Re(w,S.name,S.args),externalId:S.id})}else if(E&&typeof E=="object")v.push(E);else if(typeof h.text=="string"&&!h.thought)b.push({type:"text",text:h.text});else{let A=To(h);A&&b.push(A)}}if(!(!b.length&&!x.length&&!v.length)){if(v.length){for(let h of v){let S=-1;h.id&&(S=i.findIndex(w=>!w.result&&(w.externalId===h.id||w.chat.id===h.id)&&(!h.name||w.chat.function.name===h.name))),S<0&&h.name&&(S=i.findIndex(w=>!w.result&&w.chat.function.name===h.name&&(!h.id||!w.externalId||h.id===w.externalId||h.id===w.chat.id))),S<0&&h.name&&(S=i.findIndex(w=>!w.result&&w.chat.function.name===h.name)),S<0&&!h.name&&(S=i.findIndex(w=>!w.result));let{text:E,media:A}=jn(h);S>=0?i[S].result={role:"tool",tool_call_id:i[S].chat.id,content:E}:k.push({type:"text",text:`[Earlier tool result ${h.name||h.id||"tool"}] ${E}`}),b.push(...A)}if(b.length===0&&k.length===0&&x.length===0&&i.some(h=>!h.result))continue;l()}else l();if(b.length||x.length||k.length){let h={role:y,content:It([...b,...k])||(x.length?null:""),...x.length?{tool_calls:x.map(S=>S.chat)}:{}};n.push(h),x.length&&(i=x,a=h)}}}l();let c=[...G(e?.tools).flatMap(p=>G(p?.functionDeclarations||p?.function_declarations)),...G(e?.functionDeclarations||e?.function_declarations)].filter(p=>p?.name).map(p=>nt(p.name,p.description,p.parametersJsonSchema||p.parameters_json_schema||et(p.parameters))),d=e?.toolConfig?.functionCallingConfig||e?.tool_config?.function_calling_config,m=String(d?.mode||"").toUpperCase(),g=G(d?.allowedFunctionNames||d?.allowed_function_names),f=m==="ANY"||m==="VALIDATED"?m==="ANY"?"required":"auto":m==="NONE"?"none":"auto",u=e?.generationConfig||e?.generation_config||{};return{messages:n,tools:(m==="ANY"||m==="VALIDATED")&&g.length?c.filter(p=>g.includes(p.function.name)):c,toolChoice:f,maxTokens:Number(u.maxOutputTokens??u.max_output_tokens)||4096,temperature:u.temperature,effort:String(u.thinkingConfig?.thinkingLevel||u.thinking_config?.thinking_level||"").toLowerCase()}}function Po(e,t,{replayCache:o,replayScope:n="",estimatedPromptTokens:s=0}={}){let r=ke(e?.usage),i=Number(s)>0?Math.round(Number(s)):0,a=r.prompt_tokens<=0||i>=4096&&r.prompt_tokens<Math.floor(i*.5)?i:r.prompt_tokens,l=r.completion_tokens,c=a===r.prompt_tokens?r.total_tokens:a+l;return{candidates:G(e?.choices).map((d,m)=>{let g=[],f=d.message||{};typeof f.content=="string"&&f.content&&g.push({text:f.content});for(let u of G(f.tool_calls)){let p=Se(u?.function?.arguments);if(!u?.function?.name||!p)continue;let y=u.id;if(o&&typeof y=="string"&&y.length<=512){let b=`amp-${pe.randomUUID()}`;o.set(`${n}:${b}`,{upstreamId:y,name:u.function.name}),y=b}g.push({functionCall:{...y?{id:y}:{},name:u.function.name,args:p},thoughtSignature:Ze})}return g.length||g.push({text:""}),{index:d.index??m,content:{role:"model",parts:g},finishReason:d.finish_reason==="length"?"MAX_TOKENS":d.finish_reason==="content_filter"?"SAFETY":"STOP"}}),usageMetadata:{promptTokenCount:a,candidatesTokenCount:l,totalTokenCount:c,cachedContentTokenCount:r.cached_tokens},modelVersion:t}}function Pt(e,t={}){let o={Accept:"application/json",...t},n=String(e?.apiKey||"").trim();return n&&(o.Authorization=`Bearer ${n}`,o["x-api-key"]=n),o}function Dn(e){let t=String(e?.protocol||"auto").toLowerCase();if(t==="openai"||t==="anthropic")return t;let o=String(e?.baseUrl||"").toLowerCase();return Lt.has(o)?Lt.get(o):o.includes("api.anthropic.com")||o.endsWith("/anthropic")?"anthropic":"openai"}function Ot(e){return typeof e=="string"?e:Array.isArray(e)?e.map(t=>typeof t=="string"?t:typeof t?.text=="string"?t.text:"").filter(Boolean).join(`
`):""}function Io(e,t){let o=[];typeof e?.instructions=="string"&&e.instructions.trim()&&o.push({role:"system",content:e.instructions.trim()});let n=e?.input;if(typeof n=="string")o.push({role:"user",content:n});else if(Array.isArray(n)){for(let r of n)if(r){if(r.type==="function_call"&&r.name){let i=Re(r.call_id||r.id||`call_${pe.randomUUID()}`,r.name,r.arguments),a=o.at(-1);a?.role==="assistant"&&a.tool_calls?a.tool_calls.push(i):o.push({role:"assistant",content:null,tool_calls:[i]})}else if(r.type==="function_call_output"&&r.call_id)o.push({role:"tool",tool_call_id:r.call_id,content:typeof r.output=="string"?r.output:JSON.stringify(r.output??{})});else if(r.role){let i=Array.isArray(r.content)?It(r.content.flatMap(a=>a?.type==="input_image"&&a.image_url?[ot(a.image_url)]:typeof a?.text=="string"?[{type:"text",text:a.text}]:typeof a=="string"?[{type:"text",text:a}]:[])):Ot(r.content);o.push({role:r.role==="developer"?"system":r.role,content:i})}}}o.length===0&&o.push({role:"user",content:""});let s={model:t,messages:o,stream:!!e?.stream,tools:G(e?.tools).filter(r=>r?.type==="function"&&r.name).map(r=>nt(r.name,r.description,r.parameters)),tool_choice:e?.tool_choice?.type==="function"?{type:"function",function:{name:e.tool_choice.name}}:e?.tool_choice};if(Number(e?.max_output_tokens)>0&&(s.max_tokens=Number(e.max_output_tokens)),typeof e?.temperature=="number"&&(s.temperature=e.temperature),e?.reasoning?.effort){let r=String(e.reasoning.effort).toLowerCase();s.reasoning_effort=r}return s}function Oo(e,t){let o=[];if(typeof e?.system=="string"&&e.system.trim())o.push({role:"system",content:e.system.trim()});else if(Array.isArray(e?.system)){let n=Ot(e.system).trim();n&&o.push({role:"system",content:n})}for(let n of G(e?.messages)){if(!n||!n.role)continue;let s=n.role==="assistant"?"assistant":"user";if(typeof n.content=="string"){o.push({role:s,content:n.content});continue}let r=[],i=[];for(let a of G(n.content)){if(a?.type==="text"&&r.push({type:"text",text:a.text}),a?.type==="image"){let l=Bn(a.source);l&&r.push(l)}if(a?.type==="tool_use"&&i.push(Re(a.id,a.name,a.input)),a?.type==="tool_result"){let l=typeof a.content=="string"?a.content:JSON.stringify(a.content??"");o.push({role:"tool",tool_call_id:a.tool_use_id,content:l})}}(r.length||i.length)&&o.push({role:s,content:It(r)||null,...i.length?{tool_calls:i}:{}})}return o.length===0&&o.push({role:"user",content:""}),{model:t,messages:o,max_tokens:Number(e?.max_tokens)>0?Number(e.max_tokens):4096,temperature:e?.temperature,reasoning_effort:e?.output_config?.effort||"",tools:G(e?.tools).filter(n=>n?.name).map(n=>nt(n.name,n.description,n.input_schema)),tool_choice:{auto:"auto",any:"required",none:"none",tool:{type:"function",function:{name:e?.tool_choice?.name}}}[e?.tool_choice?.type]}}function Gn(e,t,o){let n=[],s=[];for(let a of e?.messages||[]){if(!a||!a.role)continue;if(a.role==="system"||a.role==="developer"){let d=Ot(a.content).trim();d&&n.push(d);continue}let l=a.role==="assistant"?"assistant":"user",c=a.role==="tool"?[{type:"tool_result",tool_use_id:a.tool_call_id,content:typeof a.content=="string"?a.content:Co(a.content)}]:Co(a.content);for(let d of G(a.tool_calls)){let m=Se(d?.function?.arguments);m&&d.id&&d.function.name&&c.push({type:"tool_use",id:d.id,name:d.function.name,input:m})}c.length&&(s.at(-1)?.role===l?s.at(-1).content.push(...c):s.push({role:l,content:c}))}for(let a=0;a<s.length;a++){let l=s[a];if(l.role==="assistant"){let c=new Set(G(s[a+1]?.content).filter(d=>d.type==="tool_result").map(d=>d.tool_use_id));l.content=l.content.map(d=>d.type==="tool_use"&&!c.has(d.id)?{type:"text",text:`[Earlier tool call ${d.name}]`}:d)}else{let c=new Set(G(s[a-1]?.content).filter(m=>m.type==="tool_use").map(m=>m.id)),d=l.content.filter(m=>m.type==="tool_result"&&c.has(m.tool_use_id));l.content=[...d,...l.content.filter(m=>!d.includes(m)).map(m=>m.type==="tool_result"?{type:"text",text:`[Earlier tool result] ${typeof m.content=="string"?m.content:JSON.stringify(m.content)}`}:m)]}}s.length===0&&s.push({role:"user",content:"Hello"});let r={model:t,max_tokens:Number(e?.max_tokens)>0?Number(e.max_tokens):4096,messages:s,stream:!!e?.stream};if(n.length>0&&(r.system=n.join(`

`)),typeof e?.temperature=="number"&&(r.temperature=e.temperature),e?.reasoning_effort){let a=String(e.reasoning_effort).toLowerCase();r.output_config={effort:{minimal:"low",xhigh:"max"}[a]||a}}let i=G(e?.tools).filter(a=>a?.function?.name);if(i.length){r.tools=i.map(({function:l})=>({name:l.name,...l.description?{description:l.description}:{},input_schema:l.parameters||Mo}));let a=e.tool_choice;typeof a=="string"&&["auto","required","none"].includes(a)?r.tool_choice={type:a==="required"?"any":a}:a?.function?.name&&(r.tool_choice={type:"tool",name:a.function.name})}return _o(r,o)}function Fn(e,t){let o=Array.isArray(e?.content)?e.content:[],n=[],s=[];for(let a of o)a&&(a.type==="text"&&typeof a.text=="string"&&a.text?n.push(a.text):a.type==="thinking"&&typeof a.thinking=="string"&&s.push(a.thinking));let r={role:"assistant",content:n.join(`
`)};s.length>0&&(r.reasoning_content=s.join(`
`));let i=o.filter(a=>a?.type==="tool_use"&&a.name&&Se(a.input)).map(a=>Re(a.id,a.name,a.input));return i.length&&(r.tool_calls=i,r.content||(r.content=null)),{id:e?.id?String(e.id).replace(/^msg_/,"chatcmpl-"):`chatcmpl-${pe.randomBytes(8).toString("hex")}`,object:"chat.completion",created:Math.floor(Date.now()/1e3),model:t||e?.model||"external-model",choices:[{index:0,message:r,finish_reason:i.length?"tool_calls":e?.stop_reason==="max_tokens"?"length":"stop"}],usage:ke(e?.usage)}}function rt(e,t){let o=Array.isArray(e?.choices)?e.choices[0]:null,n=o?.message||{},s=[];n.reasoning_content&&s.push({type:"thinking",thinking:String(n.reasoning_content)}),n.content&&s.push({type:"text",text:n.content});for(let i of G(n.tool_calls)){let a=Se(i?.function?.arguments);a&&i.function.name&&s.push({type:"tool_use",id:i.id,name:i.function.name,input:a})}let r=ke(e?.usage);return s.length||s.push({type:"text",text:""}),{id:`msg_${pe.randomBytes(10).toString("hex")}`,type:"message",role:"assistant",model:t||e?.model||"external-model",content:s,stop_reason:s.some(i=>i.type==="tool_use")?"tool_use":o?.finish_reason==="length"?"max_tokens":"end_turn",stop_sequence:null,usage:{input_tokens:r.input_tokens??Math.max(0,r.prompt_tokens-r.cached_tokens),output_tokens:r.completion_tokens,cache_read_input_tokens:r.cached_tokens,...r.cache_creation_input_tokens!==void 0?{cache_creation_input_tokens:r.cache_creation_input_tokens}:{}}}}function st(e,t){let o=`resp_${pe.randomBytes(10).toString("hex")}`,n=`msg_${pe.randomBytes(10).toString("hex")}`,r=(Array.isArray(e?.choices)?e.choices[0]:null)?.message||{},i=typeof r.content=="string"?r.content:"",{prompt_tokens:a,completion_tokens:l,cached_tokens:c,total_tokens:d}=ke(e?.usage),m=G(r.tool_calls).map(g=>({id:`fc_${pe.randomUUID().replace(/-/g,"")}`,type:"function_call",status:"completed",call_id:g.id,name:g.function?.name,arguments:g.function?.arguments}));return{id:o,object:"response",created_at:Math.floor(Date.now()/1e3),status:"completed",model:t||e?.model||"external-model",output:[...i||!m.length?[{id:n,type:"message",status:"completed",role:"assistant",content:[{type:"output_text",text:i,annotations:[]}]}]:[],...m],output_text:i,usage:{input_tokens:a,output_tokens:l,total_tokens:d,input_tokens_details:{cached_tokens:c}}}}async function Ro(e,t=2e4){let o=Pt(e),n=Ie(e.baseUrl,"/v1/models"),s=Ie(e.baseUrl,"/v1beta/models"),[r,i]=await Promise.all([tt(n,{method:"GET",headers:o,timeoutMs:t}).catch(a=>({status:0,data:null,error:a.message})),tt(s,{method:"GET",headers:o,timeoutMs:8e3}).catch(()=>({status:0,data:null}))]);if((r.status<200||r.status>=300)&&(i.status<200||i.status>=300)){let a=r.data?.error?.message||r.error||r.rawText?.slice(0,200)||`HTTP ${r.status}`,l=e.apiKey?String(a).split(e.apiKey).join("[redacted]"):a;throw new Error(`Failed to fetch models from ${e.name||e.baseUrl}: ${l}`)}return{status:r.status||i.status||200,models:to(r.data,i.data,e)}}async function fe(e,{model:t,providerId:o="",messages:n=null,prompt:s="",system:r="",effort:i="",maxTokens:a=4096,temperature:l=void 0,timeoutMs:c=9e4,tools:d=[],toolChoice:m,skipCache:g=!1,onDelta:f,onProviderEvent:u,onToolDelta:p,signal:y}={}){let{modelId:b,provider:x,effort:k}=Le(e,t,o),v=[];r&&v.push({role:"system",content:String(r)}),Array.isArray(n)&&n.length>0?v.push(...n):v.push({role:"user",content:String(s||"")});let h={model:b,messages:v,max_tokens:Number(a)>0?Number(a):4096};f&&(h.stream=!0),typeof l=="number"&&(h.temperature=l),(i||k)&&(h.reasoning_effort=String(i||k).toLowerCase()),d.length&&(h.tools=d,m&&(h.tool_choice=m));let S=Dn(x),E=Date.now(),A={max:"xhigh",xhigh:"high"},w=async(M=h.reasoning_effort,R=!0)=>{let L=Ie(x.baseUrl,"/v1/chat/completions"),C={...h};M?C.reasoning_effort=M:delete C.reasoning_effort,f&&R&&(C.stream_options={include_usage:!0});let P=await tt(L,{method:"POST",headers:Pt(x,{"Content-Type":"application/json",...f?{Accept:"text/event-stream, application/json"}:{}}),body:C,timeoutMs:c,signal:y,onEvent:f&&Ao("openai",f,u,p)}).catch(()=>({status:502,data:null,transportFailed:!0}));if(P.status===400){let q=String(P.data?.error?.message||P.rawText||"");if(C.stream_options&&/stream_options|include_usage/i.test(q))return w(M,!1);if(M){let X=A[String(M).toLowerCase()]||"";return w(X,R)}}return{res:P,protocolUsed:"openai"}},_=async()=>{let M=Ie(x.baseUrl,"/v1/messages"),R=Gn(h,b,{enabled:e.routing?.promptCacheControl!==!1,skipCache:g});return{res:await tt(M,{method:"POST",headers:Pt(x,{"Content-Type":"application/json","anthropic-version":"2023-06-01",...f?{Accept:"text/event-stream, application/json"}:{}}),body:R,timeoutMs:c,signal:y,onEvent:f&&Ao("anthropic",f,u,p)}).catch(C=>({status:502,data:null,transportFailed:!0,truncatedStream:C.code==="AMP_TRUNCATED_MESSAGES_STREAM"})),protocolUsed:"anthropic"}},I;S==="anthropic"?(I=await _(),(I.res.status===404||I.res.status===405||I.res.status===501)&&x.protocol==="auto"&&(I=await w())):(I=await w(),(I.res.status===404||I.res.status===405||I.res.status===501)&&x.protocol==="auto"&&(I=await _()));let F=Date.now()-E,{res:U,protocolUsed:H}=I,j=U.status>=200&&U.status<300,$=U.data,oe=M=>!!(M&&typeof M=="object"&&!Array.isArray(M)),O=oe($)&&!$.error&&(H==="anthropic"?Array.isArray($.content)&&$.content.length&&$.content.every(M=>oe(M)&&typeof M.type=="string"&&(M.type!=="text"||typeof M.text=="string")&&(M.type!=="tool_use"||typeof M.id=="string"&&M.id.length>0&&typeof M.name=="string"&&M.name.length>0&&oe(M.input))):Array.isArray($.choices)&&$.choices.length&&$.choices.every(M=>{let R=oe(M?.message)?M.message:null;if(!R)return!1;let L=R.tool_calls;return L!=null&&(!Array.isArray(L)||!L.every(C=>oe(C)&&typeof C.function?.name=="string"&&C.function.name.length>0&&typeof C.function?.arguments=="string"))?!1:typeof R.content=="string"&&R.content.length>0||Array.isArray(L)&&L.length>0||typeof R.reasoning_content=="string"&&R.reasoning_content.length>0||typeof R.refusal=="string"&&R.refusal.length>0||(R.content===null||R.content==="")&&M.finish_reason==="content_filter"}));if(j&&O){x.protocol==="auto"&&Lt.set(x.baseUrl.toLowerCase(),H);let M=H==="anthropic"?Fn(U.data,b):{...U.data,usage:ke(U.data.usage)},L=(Array.isArray(M.choices)?M.choices[0]:null)?.message||{},C=typeof L.content=="string"?L.content.trim():"",P=String(L.reasoning_content||L.reasoning||"").trim();return{ok:!0,status:U.status,model:b,providerId:x.id,providerName:x.name,protocol:H,latencyMs:F,text:C,thinking:P,chatCompletion:M,usage:{input_tokens:Number(M.usage?.prompt_tokens)||0,output_tokens:Number(M.usage?.completion_tokens)||0,cached_tokens:M.usage.cached_tokens,total_tokens:M.usage.total_tokens}}}let T=j?"Provider returned an invalid success response.":U.truncatedStream?"Truncated Anthropic stream: missing message_stop or stop reason.":U.transportFailed?"Provider request failed.":U.data?.error?.message||(typeof U.data?.error=="string"?U.data.error:"")||U.rawText?.slice(0,400)||`Upstream returned HTTP ${U.status}`,D=M=>e.providers.reduce((R,L)=>L?.apiKey?R.split(L.apiKey).join("[redacted]"):R,String(M));return{ok:!1,status:j?502:U.status||502,model:b,providerId:x.id,providerName:x.name,protocol:H,latencyMs:F,error:D(T),...U.truncatedStream?{truncatedStream:!0}:{}}}var Rt=[{id:"ollama",name:"Ollama",port:11434},{id:"lm-studio",name:"LM Studio",port:1234},{id:"vllm",name:"vLLM",port:8e3},{id:"llama-cpp",name:"llama.cpp",port:8080},{id:"cliproxyapi",name:"CLIProxyAPI (CPA)",port:8317},{id:"litellm",name:"LiteLLM Proxy",port:4e3}].map(e=>({...e,baseUrl:`http://127.0.0.1:${e.port}/v1`,protocol:"openai"}));async function at({timeoutMs:e=750,fetchImpl:t=globalThis.fetch}={}){return Promise.all(Rt.map(async o=>{try{let n=await t(`${o.baseUrl}/models`,{signal:AbortSignal.timeout(e),redirect:"error",headers:{Accept:"application/json"}});if(n.status===401||n.status===403)return await n.body?.cancel(),{...o,detected:!0,requiresAuth:!0,status:n.status};if(n.ok){let s=await n.json();if(Array.isArray(s?.data)||Array.isArray(s?.models))return{...o,detected:!0,requiresAuth:!1,status:n.status}}else await n.body?.cancel();return{...o,detected:!1,status:n.status}}catch{return{...o,detected:!1,status:0}}}))}async function it(e,t,{providerId:o="",timeoutMs:n=25e3}={}){let s="amp_echo",r="amp-tool-check",i=[nt(s,"Echo a supplied diagnostic string.",{type:"object",properties:{value:{type:"string"}},required:["value"],additionalProperties:!1})];try{let a=await fe(e,{model:t,providerId:o,timeoutMs:n,maxTokens:256,skipCache:!0,tools:i,prompt:`Call ${s} with value "${r}". Do not answer with text.`}),l=G(a.chatCompletion?.choices?.[0]?.message?.tool_calls),c=a.ok&&l.some(d=>d?.type==="function"&&typeof d.id=="string"&&d.id&&d.function?.name===s&&Se(d.function.arguments)?.value===r);return{ok:!!c,supported:!!c,model:a.model,providerId:a.providerId,protocol:a.protocol,status:a.status,latencyMs:a.latencyMs,...c?{}:{error:a.ok?"Model did not return the expected JSON tool call.":a.error}}}catch{return{ok:!1,supported:!1,error:"Tool probe could not reach a configured model."}}}import dr from"node:http";import Kn from"node:https";import{pipeline as Hn}from"node:stream/promises";import{brotliDecompressSync as qn,gunzipSync as Wn,inflateSync as zn}from"node:zlib";var No=["https://daily-cloudcode-pa.googleapis.com","https://cloudcode-pa.googleapis.com"],Uo=["https://aicode.googleapis.com"],Go=32*1024*1024,Jn=/:(generateContent|streamGenerateContent|countTokens)\/*$/,Vn=new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0}),Q=e=>e&&typeof e=="object"&&!Array.isArray(e),$o=e=>Array.isArray(e)?e:[],Fo=["request","generateContentRequest","generate_content_request","body","payload"],Ko=[...Fo,"generationConfig","generation_config"],Ho=6,Yn=["contents","systemInstruction","system_instruction","cachedContent","cached_content","generationConfig","generation_config","tools","toolConfig","tool_config"],Xn=["text","functionCall","function_call","functionResponse","function_response","inlineData","inline_data","fileData","file_data","executableCode","executable_code","codeExecutionResult","code_execution_result"],Ut=e=>/^\/v1internal[:/]/.test(e),qo=e=>/^\/(?:v1alpha[:/]|v1beta:|v1main[:/])/.test(e);function Bo(e,t){let o={maxOutputLength:Go};switch(String(t||"").trim().toLowerCase()){case"gzip":return Wn(e,o);case"br":return qn(e,o);case"deflate":return zn(e,o);case"":case"identity":return e;default:throw new Error("Unsupported content encoding")}}function*$t(e,t=0){if(Q(e)){if(t>Ho)throw Object.assign(new Error("Generation envelope is too deeply nested"),{status:400});yield e;for(let o of Ko)yield*$t(e[o],t+1)}}function Qn(e,t){let o=!1;for(let n of $t(e))for(let s of[n,n?.cachedContent,n?.cached_content])for(let r of[...$o(s?.contents),s?.systemInstruction,s?.system_instruction])for(let i of $o(r?.parts))if(!(!Q(i)||!Xn.some(a=>Object.hasOwn(i,a))))for(let a of["thoughtSignature","thought_signature"])Eo(i[a])&&(Object.hasOwn(i,"functionCall")||Object.hasOwn(i,"function_call")?i[a]=Ze:delete i[a],o=!0);if(o)return{body:Buffer.from(JSON.stringify(e)),modified:o,strippedEncoding:!!t}}function ie(e,t,o,n){return Object.hasOwn(e,t)||(e[t]=o),n(e[t])?e[t]:void 0}function Bt(e){let t=ne(e),o=new Set(t.providers.filter(n=>n.enabled&&n.baseUrl).map(n=>n.id));return t.customModels.filter(n=>n.enabled&&o.has(n.providerId))}var Nt={minimal:1,low:1,medium:2,high:3,xhigh:4,max:4},jo={minimal:0,low:1,medium:2,high:3,xhigh:4,max:5};function Zn(e,t){let o=Bt(t);if(!Q(e)||!o.length)return e;let n=ie(e,"models",{},Q);if(!n)return e;let s=new Set(Object.values(n).map(d=>d?.model)),r=new Set(o.map(d=>`byom/${d.alias}`)),i=334,a=[];function l(d,m,g,f,u=d){if(Object.hasOwn(n,d))return d==="gemini-pro-orchestrator"&&Q(n[d])&&(n[d].modelUrl=`gemini-api://http://127.0.0.1:${t?.gatewayPort||18349}/models/${u}`),!1;for(;i<=365&&s.has(`MODEL_PLACEHOLDER_M${i}`);)i++;if(i>365)return!1;let p=m.reasoningType!=="none",y=m.supportsImages!==!1||!!t?.routing?.multimodalModel;return n[d]={model:`MODEL_PLACEHOLDER_M${i++}`,displayName:g,modelUrl:`gemini-api://http://127.0.0.1:${t?.gatewayPort||18349}/models/${u}`,maxTokens:m.autoCompactLimit>0?Math.min(m.contextWindow,m.autoCompactLimit):m.contextWindow,maxOutputTokens:m.maxOutputTokens,recommended:d!=="gemini-pro-orchestrator",supportsThinking:p,supportsThoughtCirculation:p,supportsImages:y,supportedMimeTypes:{"text/plain":!0,...y?{"image/png":!0,"image/jpeg":!0,"image/webp":!0,"image/gif":!0}:{}},apiProvider:"API_PROVIDER_GOOGLE_GEMINI",modelProvider:"MODEL_PROVIDER_GOOGLE",toolFormatterType:"TOOL_FORMATTER_TYPE_NONE",quotaInfo:{remainingFraction:1},...p?{thinkingLevel:Nt[f]||Nt.high}:{}},a.push(d),!0}for(let d of o){let m=`byom/${d.alias}`,g=d.reasoningType!=="none"?[...new Set(d.effortLevels.length?d.effortLevels:[d.defaultEffort])].filter(f=>Object.hasOwn(Nt,f)).sort((f,u)=>jo[f]-jo[u]):[];if(g.length>1&&!Object.hasOwn(n,m)){let f=[],u=!1;for(let p of g){let y=`${m}-${p}`,b=p==="xhigh"?"Extra High":p[0].toUpperCase()+p.slice(1),x=Object.hasOwn(n,y);!r.has(y)&&(l(y,d,`${d.name} (${b})`,p)||x)&&(u=!0,f.push({thinkingSuffix:p,thinkingDisplayName:b}))}if(f.length){let p=ie(e,"groupedModels",{},Q);if(p&&!Object.hasOwn(p,m)){let y=f.find(b=>b.thinkingSuffix===d.defaultEffort)?.thinkingSuffix||f[0].thinkingSuffix;p[m]={displayName:d.name,defaultThinkingSuffix:y,supportedThinkingLevels:f}}}else u||l(m,d,d.name,d.defaultEffort)}else l(m,d,d.name,d.defaultEffort)}let c=o.find(d=>d.roles.includes("orchestrator"));if(t?.routing?.unlockOrchestrator&&c&&l("gemini-pro-orchestrator",c,"Orchestrator",c.defaultEffort,`byom/${c.alias}`),a.length){let d=ie(e,"agentModelSorts",[],Array.isArray);if(!d)return e;let m=d.find(p=>Q(p)&&/^recommended$/i.test(p.displayName));m||d.push(m={displayName:"Recommended"});let g=ie(m,"groups",[],Array.isArray);if(!g)return e;let f=g.find(Q);f||g.push(f={displayName:"Models"});let u=ie(f,"modelIds",[],Array.isArray);u&&(f.modelIds=[...new Set([...u,...a])])}return e}function Wo(e,t,o){let n="orchestrator-model-roles",s=e.find(l=>l?.name===n),r={};if(s&&Object.hasOwn(s,"stringValue")){if(typeof s.stringValue!="string")return;try{r=JSON.parse(s.stringValue)}catch{return e}if(!Q(r))return e}else if(s&&Object.keys(s).some(l=>/Value$/.test(l)))return;let i=JSON.stringify(r);for(let l of["orchestrator","executor"]){let c=ie(r,`${l}s`,[],Array.isArray);if(!c)continue;let d=o.filter(m=>m.roles.includes(l)).map(m=>`byom/${m.alias}`);r[`${l}s`]=[...new Set(t?.routing?.unlockOrchestrator?[...d,...c]:[...c,...d])]}let a=JSON.stringify(r);s?i!==a&&(s.stringValue=a):e.push({name:n,stringValue:a})}function er(e,t){let o=Bt(t).filter(n=>n.roles.length);if(Q(e)&&o.length){let n=ie(e,"flags",[],Array.isArray);n&&Wo(n,t,o)}return e}function tr(e,t){let o=Bt(t).filter(n=>n.roles.length);if(Q(e)&&o.length){let n=ie(e,"experimentConfig",{},Q),s=n&&ie(n,"experimentFlags",[],Array.isArray);s&&Wo(s,t,o)}return e}function lt(e,t=[]){let o=new Set(["host","connection","keep-alive","transfer-encoding","te","trailer","upgrade","proxy-authorization","proxy-authenticate",...String(e.connection||"").toLowerCase().split(/\s*,\s*/),...t]);return Object.fromEntries(Object.entries(e).filter(([n,s])=>s!==void 0&&!o.has(n)))}async function ct(e,t=Go){let o=[],n=0;for await(let s of e.iterator({destroyOnReturn:!1})){if(n+=s.length,n>t)throw e.resume(),Object.assign(new Error("Payload too large"),{status:413});o.push(s)}return Buffer.concat(o)}function or(e,t,o){return new Promise((n,s)=>{let r=Kn.request(e,t,n);r.on("error",s),r.setTimeout(9e4,()=>r.destroy(new Error("Upstream timed out"))),r.end(o)})}function _e(e,t,o){e.writeHead(t,{"Content-Type":"application/json; charset=utf-8"}),e.end(JSON.stringify(o))}function Do(e){let t=typeof e=="string"?bt(e):"";if(!t||!/^[\w.@-]+(?:\/[\w.@-]+)*$/.test(t)||/^(?:models|byom)$/i.test(t)||/^models\//i.test(t))throw Object.assign(new Error("Invalid generation model"),{status:422});return t}function nr(e){let t=/"(?:\\[\s\S]|[^"\\])*"|[{}\[\],]/g,o=[],n=!0;for(let s;s=t.exec(e);){let[r]=s;if(r==="{"||r==="[")o.push(n&&r==="{"&&o.length<=Ho?new Set:null),n=!1;else if(r==="}"||r==="]")o.pop(),n=!1;else if(r===",")n=!1;else if(o.at(-1)){let i=t.lastIndex;for(;/\s/.test(e[i]||"");)i++;if(e[i]!==":")continue;let a=JSON.parse(r);if(n=Ko.includes(a),a!=="model"&&!n)continue;let l=o.at(-1);if(l.has(a))throw Object.assign(new Error("Duplicate generation routing field"),{status:422});l.add(a)}}}function rr(e,t){if(!Q(t))throw Object.assign(new Error("Expected a JSON request object"),{status:400});let o=[];for(let i of $t(t))Object.hasOwn(i,"model")&&o.push(Do(i.model));if(o.some(i=>i!==o[0]))throw Object.assign(new Error("Conflicting generation models in request body"),{status:400});let n=t;for(;;){let i=Fo.filter(l=>Object.hasOwn(n,l));if(!i.length)break;let a=n[i[0]];if(i.length>1||!Q(a)||Yn.some(l=>Object.hasOwn(n,l)))throw Object.assign(new Error("Ambiguous generation envelope"),{status:422});n=a}let s=e.match(/^\/v1(?:internal|alpha|beta|main)\/models\/(.+):[^/:]+$/)?.[1];if(!s&&!/^\/v1(?:internal|alpha|beta|main):[^/:]+$/.test(e))throw Object.assign(new Error("Invalid generation path"),{status:422});let r=[...s?[Do(s)]:[],...o];if(!r[0]||r.some(i=>i!==r[0]))throw Object.assign(new Error("Missing or conflicting generation model"),{status:422});return{input:n,model:r[0]}}function sr(e){let t=o=>{let n=String(o).trim().replace(/^bearer\s+/i,"");return/^amp-local$/i.test(n)||Yt(n)};for(let o of Object.keys(e))(o.startsWith("x-amp-")||String(e[o]).split(",").some(t))&&delete e[o];if(e.cookie){let o=e.cookie.split(";").map(n=>n.trim()).filter(n=>{let s=n.indexOf("="),r=n.slice(0,s).trim().toLowerCase(),i=n.slice(s+1).trim().replace(/^"|"$/g,"");try{i=decodeURIComponent(i)}catch{}return s>0&&r!==Be&&!/^amp[-_]/.test(r)&&!t(i)});o.length?e.cookie=o.join("; "):delete e.cookie}}function ar(e){let t=e.search.slice(1).split("&").filter(o=>{let n=new URLSearchParams(o).keys().next().value||"";return!/^(?:token$|(?:x[-_])?amp[-_])/i.test(n)}).join("&");return t?`?${t}`:""}async function zo(e,t,{cfg:o,cloudCodeUpstreams:n=No,aiCodeUpstreams:s=Uo,handleByom:r,transport:i=or}={}){let a=new URL(e.url,"http://127.0.0.1"),l=a.pathname,c;try{c=decodeURIComponent(l)}catch{return _e(t,400,{error:{message:"Invalid request path"}})}let d=c.match(Jn)?.[1],m={"/v1internal:fetchAvailableModels":Zn,"/v1internal:listExperiments":er,"/v1alpha:fetchConfig":tr}[l],g=new AbortController,f=()=>g.abort();t.once("close",f);let u;try{let p=await ct(e),y=lt(e.headers,["content-length"]);if(sr(y),d){if(e.method!=="POST")return _e(t,400,{error:{message:"Generation requires POST"}});let h,S;try{S=Vn.decode(Bo(p,e.headers["content-encoding"])),h=JSON.parse(S)}catch(_){return _e(t,_.code==="ERR_BUFFER_TOO_LARGE"?413:400,{error:{message:"Invalid generation body"}})}nr(S);let{input:E,model:A}=rr(c,h);if(/^byom\//i.test(A))return typeof r!="function"?_e(t,503,{error:{message:"BYOM handler unavailable"}}):await r(E,A,d);e.headers["content-encoding"]&&(y["content-encoding"]=e.headers["content-encoding"]);let w=Qn(h,y["content-encoding"]);if(w){p=w.body,w.strippedEncoding&&delete y["content-encoding"];for(let _ of["content-md5","digest","content-digest"])delete y[_]}}m&&(y["accept-encoding"]="identity"),(p.length||e.headers["content-length"]!==void 0)&&(y["content-length"]=p.length);let b=Ut(l),x=b?n:s,k=m&&["GET","POST"].includes(e.method),v=Array.isArray(x)?x:[x];for(let h of k?v:v.slice(0,1)){let S=new URL(h);if(!(b?No:Uo).includes(S.origin)||S.username||S.password||S.pathname!=="/"||S.search||S.hash)return _e(t,502,{error:{message:"CloudCode upstream origin is not allowed"}});S.pathname=l,S.search=ar(a);try{let E=await i(S,{method:e.method,headers:y,signal:g.signal},p);if(u?.destroy(),u=E,!k||!([401,403,404].includes(E.statusCode)||E.statusCode>=500))break}catch{if(g.signal.aborted)return}}if(!u)return _e(t,502,{error:{message:"CloudCode upstream unavailable"}});if(m&&u.statusCode===200){let h=await ct(u),S;try{let E=JSON.parse(Bo(h,u.headers["content-encoding"]).toString("utf8")),A=JSON.stringify(E);m(E,{...o,gatewayPort:t.socket?.localPort||o?.gatewayPort});let w=JSON.stringify(E);w!==A&&(S=Buffer.from(w))}catch{}return S?(t.writeHead(200,{...lt(u.headers,["content-encoding","content-length","content-md5","digest","content-digest","etag"]),"content-type":"application/json; charset=utf-8","content-length":S.length}),t.end(S)):(t.writeHead(200,lt(u.headers)),t.end(h))}t.writeHead(u.statusCode,lt(u.headers)),await Hn(u,t)}catch(p){if(!t.headersSent&&!t.destroyed){let y=[400,413,422].includes(p.status)?p.status:502;_e(t,y,{error:{message:y===502?"CloudCode proxy request failed":p.message}})}else t.writableEnded||t.destroy()}finally{t.off("close",f),u&&!u.complete&&u.destroy(),t.destroyed&&!t.writableEnded&&g.abort()}}import{randomUUID as Jo}from"node:crypto";import{once as ir}from"node:events";function Vo(e,t,o,n){let s=Jo().replace(/-/g,""),r={chat:`chatcmpl-${s}`,responses:`resp_${s}`,messages:`msg_${s}`}[t],i=`msg_${s}`,a=Math.floor(Date.now()/1e3),l={id:r,object:"chat.completion.chunk",created:a,model:o},c={id:r,object:"response",created_at:a,model:o},d={id:i,type:"message",status:"in_progress",role:"assistant",content:[]},m={type:"output_text",text:"",annotations:[]},g=new Set,f=new Map,u=0,p,y="",b=!1,x,k=!1,v=!1,h=!1,S,E=0,A,w=async(O,T)=>{if(e.destroyed||n.aborted)throw new Error("Client disconnected.");e.headersSent||e.writeHead(200,{"Content-Type":"text/event-stream; charset=utf-8","Cache-Control":"no-cache, no-transform"});let D=O==="[DONE]"?O:JSON.stringify(O);e.write(`${T?`event: ${T}
`:""}data: ${D}

`)||await ir(e,"drain",{signal:n})},_=(O,T)=>w({type:O,...t==="responses"?{sequence_number:E++}:{},...T},O),I=(O,T,D=null)=>w({...l,choices:[{index:O,delta:T,finish_reason:D}]});async function F(O){if(!k){if(k=!0,t==="responses"){let T={...c,status:"in_progress",output:[],usage:null};await _("response.created",{response:T}),await _("response.in_progress",{response:T})}else if(t==="messages"){let T=ke(O);await _("message_start",{message:{id:r,type:"message",role:"assistant",model:o,content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:T.input_tokens??Math.max(0,T.prompt_tokens-T.cached_tokens),output_tokens:0,cache_read_input_tokens:T.cached_tokens,...T.cache_creation_input_tokens!==void 0?{cache_creation_input_tokens:T.cache_creation_input_tokens}:{}}}})}}}async function U({index:O,text:T,usage:D}){if(t==="chat"){g.has(O)||await I(O,{role:"assistant"}),g.add(O),T&&await I(O,{content:T});return}S??=O,O===S&&(await F(D),!(t==="messages"&&x)&&(v||(v=!0,p=u++,t==="messages"?await _("content_block_start",{index:p,content_block:{type:"text",text:""}}):(await _("response.output_item.added",{output_index:p,item:d}),await _("response.content_part.added",{item_id:i,output_index:p,content_index:0,part:m}))),T&&(y+=T,t==="messages"?await _("content_block_delta",{index:p,delta:{type:"text_delta",text:T}}):await _("response.output_text.delta",{item_id:i,output_index:p,content_index:0,delta:T,logprobs:[]}))))}async function H({index:O,usage:T,id:D,name:M,arguments:R}){if(t==="chat"||!D||!M||(S??=O,O!==S||t==="messages"&&x&&x.callId!==D))return;await F(T);let L=f.get(D);L||(L={callId:D,id:`fc_${Jo().replace(/-/g,"")}`,index:u++,length:0},f.set(D,L),t==="messages"?(v&&!b&&(await _("content_block_stop",{index:p}),b=!0),x=L,await _("content_block_start",{index:L.index,content_block:{type:"tool_use",id:D,name:M,input:{}}})):await _("response.output_item.added",{output_index:L.index,item:{id:L.id,type:"function_call",status:"in_progress",call_id:D,name:M,arguments:""}}));let C=R.slice(L.length);C&&(L.length=R.length,t==="messages"?await _("content_block_delta",{index:L.index,delta:{type:"input_json_delta",partial_json:C}}):await _("response.function_call_arguments.delta",{item_id:L.id,output_index:L.index,delta:C}))}async function j(O){if(h)return t==="chat"&&await w("[DONE]"),t==="messages"&&await w(A,"message_stop"),e.end();if(t==="chat"){for(let[T,D]of O.choices.entries()){let M=D.index??T,{content:R,tool_calls:L,reasoning_content:C,refusal:P}=D.message;g.has(M)||await U({index:M,text:R}),C&&await I(M,{reasoning_content:C}),P&&await I(M,{refusal:P}),L?.length&&await I(M,{tool_calls:L.map((q,X)=>({index:X,...q}))}),await I(M,{},D.finish_reason||"stop")}await w({...l,choices:[],usage:O.usage}),await w("[DONE]")}else{let T=O.choices,D=T.find((R,L)=>(R.index??L)===S)||T[0],M={...O,choices:[D]};if(await F(O.usage),t==="messages"){let R=rt(M,o),L=R.content;v&&!b&&await _("content_block_stop",{index:p}),x&&await _("content_block_stop",{index:x.index});let C=L.flatMap(P=>{if(P.type==="tool_use"&&f.has(P.id))return[];if(P.type!=="text"||!v)return[P];let q=P.text.slice(y.length);return q?[{...P,text:q}]:[]});for(let P of C){let q=u++,[X,me,qt]=P.type==="tool_use"?["input","input_json_delta",JSON.stringify(P.input)]:P.type==="thinking"?["thinking","thinking_delta",P.thinking]:["text","text_delta",P.text];await _("content_block_start",{index:q,content_block:{...P,[X]:P.type==="tool_use"?{}:""}}),qt&&await _("content_block_delta",{index:q,delta:{type:me,[P.type==="tool_use"?"partial_json":X]:qt}}),await _("content_block_stop",{index:q})}await _("message_delta",{delta:{stop_reason:R.stop_reason,stop_sequence:null},usage:R.usage}),await _("message_stop",{})}else{let R={...st(M,o),...c},L=[];for(let C of R.output){let P;if(C.type==="message"){C.id=i;let q=C.content[0];v||await U({index:D.index??0,text:q.text}),P=p;let X={item_id:i,output_index:P,content_index:0};await _("response.output_text.done",{...X,text:q.text,logprobs:[]}),await _("response.content_part.done",{...X,part:q})}else{let q=f.get(C.call_id);P=q?.index??u++,q?C.id=q.id:await _("response.output_item.added",{output_index:P,item:{...C,arguments:"",status:"in_progress"}});let X={item_id:C.id,output_index:P},me=C.arguments?.slice(q?.length||0);me&&await _("response.function_call_arguments.delta",{...X,delta:me}),await _("response.function_call_arguments.done",{...X,arguments:C.arguments,name:C.name})}await _("response.output_item.done",{output_index:P,item:C}),L[P]=C}R.output=L.filter(Boolean),await _("response.completed",{response:R})}}e.end()}async function $(O,T){return t==="chat"&&O==="openai"&&(Array.isArray(T?.choices)||T?.usage)?(h=!0,await w(T)):t==="messages"&&O==="anthropic"&&/^(?:message_(?:start|delta|stop)|content_block_(?:start|delta|stop)|ping)$/.test(T?.type)&&(h=!0,T.type==="message_stop"?A=T:await w(T,T.type)),h}async function oe(O){await _("error",{error:{type:"api_error",message:O}}),e.end()}return{delta:U,finish:j,providerEvent:$,toolDelta:H,failTruncatedMessages:oe}}import jt from"node:fs";import{createHmac as lr,randomBytes as cr}from"node:crypto";var Yo=(e,t)=>`${e||Ge()}.gateway-${t}.runtime`,Xo=()=>cr(32).toString("hex"),Qo=e=>typeof e=="string"&&/^[a-f0-9]{64}$/.test(e),Zo=(e,t)=>lr("sha256",e).update(`amp-gateway:${t}`).digest("hex");function en(e){let t=jt.lstatSync(e);return!t.isFile()||t.size!==64||process.getuid&&(t.uid!==process.getuid()||t.mode&63)?"":jt.readFileSync(e,"utf8")}function tn(e){let t=Xo(),o;return{sign:n=>Qo(n)?Zo(t,n):null,publish(n){try{let s=Yo(e,n);ae(s,t),o=s}catch{}},remove(){try{o&&en(o)===t&&jt.unlinkSync(o)}catch{}}}}async function on(e,t){try{let o=en(Yo(e,t));if(!Qo(o))return!1;let n=Xo(),s=await fetch(`http://127.0.0.1:${t}/healthz/ownership?challenge=${n}`,{signal:AbortSignal.timeout(1e3),redirect:"error"}),r=s.headers.get("x-amp-gateway-proof");return await s.body?.cancel(),s.ok&&gt(r,Zo(o,n))}catch{return!1}}var Ne=[],dt=50;function Ee(e){Ne.unshift({time:new Date().toISOString(),model:e.model||"unknown",provider:e.provider||"unknown",protocol:e.protocol||"auto",surface:e.surface||"gateway",status:e.status||200,latencyMs:Number(e.latencyMs)||0,tokens:Number(e.tokens??e.usage?.total_tokens)||0,cachedTokens:Number(e.cachedTokens??e.usage?.cached_tokens)||0,cacheHit:!!(e.cacheHit??(e.cachedTokens??e.usage?.cached_tokens)>0)}),Ne.length>dt&&(Ne.length=dt)}function ur(){return[...Ne]}function pr(e=Ne){return e.reduce((t,o)=>({requests:t.requests+1,tokens:t.tokens+o.tokens,cachedTokens:t.cachedTokens+o.cachedTokens,cacheHits:t.cacheHits+Number(o.cacheHit)}),{requests:0,tokens:0,cachedTokens:0,cacheHits:0})}async function Ae(e){let t=ur();if(e?.shared&&/^http:\/\/127\.0\.0\.1:\d+$/.test(e.url||""))try{let o=await fetch(`${e.url}/usage`,{redirect:"error",signal:AbortSignal.timeout(600)});if(o.ok){let n=await o.json();n.service==="antigravity-multi-provider-gateway"&&Array.isArray(n.logs)&&(t=[...t,...n.logs.slice(0,dt)].sort((s,r)=>r.time.localeCompare(s.time)).slice(0,dt))}else await o.body?.cancel()}catch{}return{logs:t,usage:pr(t)}}async function nn(e){let t=(await ct(e)).toString("utf8");try{let o=t.trim()?JSON.parse(t):{};if(!o||typeof o!="object"||Array.isArray(o))throw new Error;return o}catch{throw new Error("Malformed JSON payload")}}function Y(e,t,o){e.writeHead(t,{"Content-Type":"application/json; charset=utf-8"}),e.end(JSON.stringify(o))}function rn(e){return e===400?"INVALID_ARGUMENT":e===401?"UNAUTHENTICATED":e===403?"PERMISSION_DENIED":e===404?"NOT_FOUND":e===429?"RESOURCE_EXHAUSTED":e===503?"UNAVAILABLE":e===504?"DEADLINE_EXCEEDED":e>=500?"INTERNAL":"INVALID_ARGUMENT"}function fr(e,t,o={}){return e!==429?[]:[{"@type":"type.googleapis.com/google.rpc.ErrorInfo",reason:/quota|insufficient|balance|credit|billing|exhaust/i.test(String(t||""))?"QUOTA_EXHAUSTED":"RATE_LIMIT_EXCEEDED",domain:"cloudcode-pa.googleapis.com",metadata:{...o.model?{model:String(o.model)}:{},...o.provider?{provider:String(o.provider)}:{}}}]}async function sn({host:e="127.0.0.1",port:t,configPath:o,cloudCodeUpstreams:n,aiCodeUpstreams:s,cloudCodeTransport:r,smartRouter:i=new Ye,replayCache:a=new Qe}={}){if(e!=="127.0.0.1")throw new Error("Gateway must bind to 127.0.0.1.");let l=N(o),c=Number(t!==void 0?t:l.gatewayPort||18349),d=Date.now(),m=tn(o);async function g(y,b,x,k,v,h,S=!1,E=!0){let A=(C,P,q=rn(C),X={})=>{let me=fr(C,P,X);return Y(v,C,{error:{code:C,message:P,status:q,...me.length?{details:me}:{}}})},w,_,I;try{if(w=i.route(y,x,b),k==="countTokens"){let C=Xe(b);return Y(v,200,{totalTokens:C})}I=JSON.stringify([w.target.provider.id,w.target.provider.baseUrl,w.target.modelId]),_=Lo(b,{replayCache:a,replayScope:I})}catch(C){return A(400,C.message,"INVALID_ARGUMENT")}let F=w.target.provider,U=`${F.id}::${w.target.modelId.toLowerCase()}`,H=i.circuitBreaker.acquire(U);if(!H){let C=i.circuitBreaker.lastStatus?.(U)===429?429:503;return Ee({model:w.target.modelId,provider:F.name,surface:h,status:C}),C===429?A(429,`Model quota exhausted or rate-limited (${w.target.modelId} on ${F.name}). Switch models or wait for quota reset.`,"RESOURCE_EXHAUSTED",{model:w.target.modelId,provider:F.name}):A(503,`Model ${w.target.modelId} on ${F.name} is cooling down after repeated errors.`,"UNAVAILABLE",{model:w.target.modelId,provider:F.name})}let j,$=Date.now(),oe=k==="streamGenerateContent",O=new AbortController,T=()=>O.abort();v.once("close",T);let D=new Set,M=C=>{if(v.destroyed)return;let P=JSON.stringify(S?{response:C}:C);v.headersSent?E||v.write(","):(v.writeHead(200,{"Content-Type":E?"text/event-stream; charset=utf-8":"application/json; charset=utf-8","Cache-Control":"no-cache, no-transform"}),E||v.write("[")),v.write(E?`data: ${P}

`:P)};try{j=await fe(y,{..._,model:w.target.modelId,providerId:F.id,effort:w.effort||_.effort,skipCache:w.skipCache,signal:O.signal,onDelta:oe?({index:C,text:P})=>{D.add(C),M({candidates:[{index:C,content:{role:"model",parts:[{text:P}]}}],modelVersion:w.target.modelId})}:void 0})}catch{j={status:502,latencyMs:Date.now()-$,error:"Provider request failed."}}finally{v.off("close",T),H(O.signal.aborted?499:j?.status||502)}if(Ee({model:w.target.modelId,provider:F.name,protocol:j.protocol,surface:h,status:j.status,latencyMs:j.latencyMs,usage:j.usage}),v.destroyed)return;if(!j.ok){if(v.headersSent)return v.destroy();let C=j.status||502;return A(C,j.error,rn(C),{model:w.target.modelId,provider:F.name})}let R=Xe(b),L=Po(j.chatCompletion,j.model,{replayCache:a,replayScope:I,estimatedPromptTokens:R});if(!oe)return Y(v,200,S?{response:L}:L);for(let C of L.candidates)D.has(C.index)&&(C.content.parts=C.content.parts.filter(P=>P.functionCall));M(L),v.end(E?"":"]")}async function f(y,b){let x=u.address()?.port||c;if(!new Set([`127.0.0.1:${x}`,`localhost:${x}`,...x===80?["127.0.0.1","localhost"]:[]]).has(y.headers.host)||y.headers.origin&&y.headers.origin!==`http://${y.headers.host}`)return Y(b,403,{error:{message:"Invalid gateway host or origin."}});let v;try{v=new URL(y.url||"/",`http://${e}`)}catch{return Y(b,400,{error:{message:"Invalid request URL."}})}let h=v.pathname;if(y.method==="GET"&&h==="/healthz/ownership"){let A=m.sign(v.searchParams.get("challenge"));return A?(b.writeHead(204,{"X-AMP-Gateway-Proof":A,"Cache-Control":"no-store"}),b.end()):Y(b,400,{error:"Invalid challenge"})}if(y.method==="GET"&&(h==="/health"||h==="/healthz")){let A=N(o);return Y(b,200,{ok:!0,service:"antigravity-multi-provider-gateway",version:"2.2.3",host:e,port:u.address()?.port||c,uptimeSec:Math.round((Date.now()-d)/1e3),rssMb:Math.round(process.memoryUsage().rss/(1024*1024)*10)/10,providersCount:A.providers.filter(w=>w.enabled!==!1).length,enabledModelsCount:A.customModels.filter(w=>w.enabled!==!1).length})}if(y.method==="GET"&&h==="/usage")return Y(b,200,{service:"antigravity-multi-provider-gateway",...await Ae()});if(Ut(h)||qo(h)){let A=N(o);return zo(y,b,{cfg:A,cloudCodeUpstreams:n,aiCodeUpstreams:s,transport:r,handleByom:(w,_,I)=>g(A,w,_,I,b,`gateway:${h}`,!0,!0)})}if(y.method==="GET"&&h==="/v1/models"){let w=N(o).customModels.filter(_=>_.enabled!==!1).map(_=>({id:_.id,object:"model",created:Math.floor(d/1e3),owned_by:_.providerName||"multi-provider",context_window:_.contextWindow,auto_compact_token_limit:_.autoCompactLimit}));return Y(b,200,{object:"list",data:w})}let S={"/v1/chat/completions":"chat","/v1/responses":"responses","/v1/messages":"messages"}[h];if(y.method==="POST"&&S){let A=(I,F)=>Y(b,I,{...S==="messages"?{type:"error"}:{},error:{...S==="messages"?{type:I<500?"invalid_request_error":"api_error"}:{},message:F}}),w=new AbortController,_=()=>w.abort();b.once("close",_);try{let I=await nn(y);if(S!=="responses"&&!Array.isArray(I.messages))return A(400,"`messages` must be an array.");let F=N(o),U=I.model||F.defaultModel,H=S==="responses"?Io(I,U):S==="messages"?Oo(I,U):I,j=I.stream===!0?Vo(b,S,U,w.signal):null,$=await fe(F,{model:U,messages:H.messages,maxTokens:H.max_tokens||H.max_completion_tokens||4096,temperature:H.temperature,effort:H.reasoning_effort,tools:Array.isArray(H.tools)?H.tools:[],toolChoice:H.tool_choice,signal:w.signal,onDelta:j?.delta,onProviderEvent:j?.providerEvent,onToolDelta:j?.toolDelta});if(Ee({model:$.model,provider:$.providerName,protocol:$.protocol,surface:`gateway:${h}`,status:$.status,latencyMs:$.latencyMs,usage:$.usage}),b.destroyed)return;if(!$.ok)return b.headersSent&&S==="messages"&&$.truncatedStream?await j.failTruncatedMessages($.error):b.headersSent?b.destroy():A($.status||502,$.error);if(j)return await j.finish($.chatCompletion);let oe=S==="responses"?st($.chatCompletion,$.model):S==="messages"?rt($.chatCompletion,$.model):$.chatCompletion;return Y(b,200,oe)}catch(I){return b.destroyed?void 0:b.headersSent?b.destroy():A(I.status||400,I.message)}finally{b.off("close",_)}}if(y.method==="GET"&&h==="/v1beta/models"){let w=N(o).customModels.filter(_=>_.enabled!==!1).map(_=>({name:`models/${_.id}`,displayName:_.name||_.id,inputTokenLimit:_.contextWindow||131072,outputTokenLimit:_.maxOutputTokens||8192,supportedGenerationMethods:["generateContent","streamGenerateContent","countTokens"]}));return Y(b,200,{models:w})}let E=h.match(/^\/(?:v1beta\/)?models\/(.+):(generateContent|streamGenerateContent|countTokens)$/);if(y.method==="POST"&&E)try{let A=await nn(y),w=decodeURIComponent(E[1]),_=E[2];return await g(N(o),A,w,_,b,`gateway:/v1beta/models/${_}`,!1,v.searchParams.get("alt")!=="json")}catch(A){let w=A.status||400;return b.headersSent?b.destroy():Y(b,w,{error:{code:w,message:A.message,status:"INVALID_ARGUMENT"}})}return Y(b,404,{error:{message:`Route not found: ${y.method} ${h}`}})}let u=dr.createServer((y,b)=>{f(y,b).catch(()=>{b.destroyed||b.writableEnded||(b.headersSent?b.destroy():Y(b,500,{error:{message:"Gateway request failed."}}))})});await new Promise((y,b)=>{u.once("error",b),u.listen(c,e,()=>{u.removeListener("error",b),m.publish(u.address().port),y()})});let p=u.address().port;return{server:u,host:e,port:p,url:`http://${e}:${p}`,close:()=>new Promise(y=>{m.remove(),u.close(()=>y()),u.closeIdleConnections?.()})}}import Kt from"node:fs";import hr from"node:http";import{fileURLToPath as yr}from"node:url";import Ft from"node:fs";var an="2.2.3",Dt=null,Gt=null;function ln(e){return e.find(t=>Ft.existsSync(t))||null}function mr(){if(Dt===null){let e=ln([new URL("./mcp-app-sdk.min.js",import.meta.url),new URL("../dist/mcp-app-sdk.min.js",import.meta.url)]);Dt=e?Ft.readFileSync(e,"utf8"):""}return Dt}function gr(){if(Gt===null){let e=ln([new URL("../../assets/logo.svg",import.meta.url),new URL("../assets/logo.svg",import.meta.url)]);Gt=e?"data:image/svg+xml;base64,"+Ft.readFileSync(e).toString("base64"):""}return Gt}function ut({mode:e="standalone",initialTab:t="providers",csrfToken:o="",cspNonce:n="",gatewayPort:s=18349}={}){let r=e==="sidecar",i=e==="mcp-app",a=["providers","catalog","integration","usage"].includes(t)?t:"providers",l=String(o||"").replace(/[^a-zA-Z0-9_-]/g,""),c=String(n||"").replace(/[^a-zA-Z0-9_-]/g,""),d=Number(s)||18349,m=r?'<script src="/preload.js"></script>':i?`<script>${mr()}</script>`:"",g=i?gr():"/favicon.svg";return`<!DOCTYPE html>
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
      --blue-soft: rgba(26, 115, 232, 0.1);
      --green: #188038;
      --green-soft: #e6f4ea;
      --danger: #d93025;
      --danger-soft: #fce8e6;
      --sans: "Google Sans Flex", "Google Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif;
      --mono: "Google Sans Code", "SFMono-Regular", Consolas, Menlo, monospace;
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
          <div class="brand-logo"><img src="${g}" alt="Multi-Provider Studio" /></div>
          <div>
            <div class="brand-title-row">
              <div class="brand-title">Multi-Provider Studio</div>
              <span class="pill mono compact version-pill" id="appVersionPill" title="Plugin version">v${an}</span>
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
        const app = new sdk.App({ name: "Multi-Provider Studio", version: "${an}" }, {});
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
      ...${JSON.stringify(Rt)},
      { id: "openrouter", name: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", protocol: "openai" },
      { id: "gemini", name: "Google Gemini", baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai", protocol: "openai" },
      { id: "anthropic", name: "Anthropic API", baseUrl: "https://api.anthropic.com", protocol: "anthropic" },
      { id: "deepseek", name: "DeepSeek", baseUrl: "https://api.deepseek.com/v1", protocol: "openai" },
      { id: "groq", name: "Groq Cloud", baseUrl: "https://api.groq.com/openai/v1", protocol: "openai" }
    ];

    let state = {
      config: { providers: [], customModels: [], cachedCatalogModels: [], defaultModel: "" },
      gatewayRunning: false,
      gatewayUrl: "http://127.0.0.1:${d}",
      logs: []
    };
    const expanded = new Set();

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

    function moveSelectedModel(fromKey, toKeyOrDelta) {
      partitionCustomModels();
      const arr = state.config.customModels || [];
      const enabled = arr.filter(m => m.enabled !== false);
      const disabled = arr.filter(m => m.enabled === false);
      const fromIdx = enabled.findIndex(m => modelKeyOf(m) === fromKey);
      if (fromIdx < 0) return false;
      const toIdx = typeof toKeyOrDelta === "number"
        ? fromIdx + toKeyOrDelta
        : enabled.findIndex(m => modelKeyOf(m) === toKeyOrDelta);
      if (toIdx < 0 || toIdx >= enabled.length || toIdx === fromIdx) return false;
      const [moved] = enabled.splice(fromIdx, 1);
      enabled.splice(toIdx, 0, moved);
      state.config.customModels = [...enabled, ...disabled];
      renderCatalog();
      toast("Order updated \u2014 click Save Changes to apply.");
      return true;
    }

    function renderCatalog() {
      partitionCustomModels();
      const cfg = state.config;
      const enabled = (cfg.customModels || []).filter(m => m.enabled !== false);
      document.getElementById("cntModels").textContent = String(enabled.length);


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
      const rows = mergedModels().filter(m => {
        if (curFP && m.providerId !== curFP) return false;
        if (modeF === "enabled" && !m.enabled) return false;
        if (q && !m.id.toLowerCase().includes(q) && !String(m.name || "").toLowerCase().includes(q)) return false;
        return true;
      });

      const selectedRows = rows.filter(m => m.enabled);
      const availableRows = modeF === "enabled" ? [] : rows.filter(m => !m.enabled);
      const visibleAvailable = availableRows.slice(0, 120);

      const wrap = document.getElementById("modelsList");
      if (selectedRows.length === 0 && visibleAvailable.length === 0) {
        wrap.innerHTML = '<div class="card"><div class="card-sub">No matching models. Click <strong>Fetch Models</strong> or add a custom ID above.</div></div>';
        syncLiteSelects(document.getElementById("tab-catalog"));
        return;
      }

      const rowByKey = new Map();
      const selectedPosByKey = new Map();
      const renderModelRow = (m, selectedIdx, selectedTotal) => {
        const key = modelKeyOf(m);
        rowByKey.set(key, m);
        const isSelected = selectedIdx >= 0;
        if (isSelected) selectedPosByKey.set(key, selectedIdx);
        const open = expanded.has(key);
        const ctxK = Math.round((Number(m.contextWindow) || 128000) / 1000);
        const cmpK = Math.round((Number(m.autoCompactLimit) || 115200) / 1000);
        const effs = Array.isArray(m.effortLevels) ? m.effortLevels : ["low", "medium", "high"];
        const useInChatBtn = (IS_SIDECAR || (IS_MCP_APP && canSendMessage))
          ? '<button class="btn btn-chat-send" data-model="' + esc(m.id) + '">Use in Chat \u2197</button>'
          : '';
        const displayName = String(m.name || m.id).trim();
        const showId = displayName.toLowerCase() !== String(m.id || "").trim().toLowerCase();
        const orderControls = isSelected
          ? '<span class="order-wrap">' +
              '<span class="drag-handle" title="Drag to reorder">\u22EE\u22EE</span>' +
              '<span class="order-badge">#' + (selectedIdx + 1) + '</span>' +
              '<button type="button" class="btn-order btn-move-up" title="Move up" aria-label="Move up"' + (selectedIdx === 0 ? " disabled" : "") + '>\u2191</button>' +
              '<button type="button" class="btn-order btn-move-down" title="Move down" aria-label="Move down"' + (selectedIdx >= selectedTotal - 1 ? " disabled" : "") + '>\u2193</button>' +
            '</span>'
          : '';
        return '<div class="model-row' + (isSelected ? " selected-row" : "") + '" data-key="' + esc(key) + '"' + (isSelected ? ' draggable="true"' : '') + '>' +
          '<div class="model-head">' +
            '<div class="model-left">' +
              '<div class="model-controls">' +
                orderControls +
                '<input type="checkbox" class="chk-m" ' + (m.enabled ? "checked" : "") + ' />' +
              '</div>' +
              '<div class="model-copy">' +
                '<div class="model-title-line">' +
                  '<strong class="model-name" title="' + esc(displayName) + '">' + esc(displayName) + '</strong>' +
                  (showId ? '<span class="code-inline">' + esc(m.id) + '</span>' : '') +
                  '<span class="pill blue compact">' + esc(m.providerName || m.providerId) + '</span>' +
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
              '<button class="btn btn-exp" data-key="' + esc(key) + '">' + (open ? "Hide" : "Configure") + '</button>' +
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

      const sections = [];
      if (selectedRows.length > 0) {
        sections.push(
          '<div class="catalog-group" id="selectedModelsGroup">' +
            '<div class="catalog-group-head">' +
              '<span class="catalog-group-title">Selected Models <span class="count-chip">' + selectedRows.length + '</span></span>' +
              '<span class="catalog-group-hint">Order in picker &amp; CLI. Drag or use \u2191 / \u2193, then save.</span>' +
            '</div>' +
            selectedRows.map((m, idx) => renderModelRow(m, idx, selectedRows.length)).join("") +
          '</div>'
        );
      }
      if (visibleAvailable.length > 0) {
        const availHint = availableRows.length > 120
          ? "Showing first 120 of " + availableRows.length + " \u2014 filter to narrow."
          : "Check to enable.";
        sections.push(
          '<div class="catalog-group" id="availableModelsGroup">' +
            '<div class="catalog-group-head">' +
              '<span class="catalog-group-title">Available Models <span class="count-chip">' + availableRows.length + '</span></span>' +
              '<span class="catalog-group-hint">' + availHint + '</span>' +
            '</div>' +
            visibleAvailable.map(m => renderModelRow(m, -1, 0)).join("") +
          '</div>'
        );
      }
      wrap.innerHTML = sections.join("");

      wrap.querySelectorAll(".chk-m").forEach(c => {
        c.addEventListener("change", () => {
          const row = c.closest(".model-row");
          const current = rowByKey.get(row.dataset.key);
          if (!current) return;
          upsertModel({ ...current, enabled: c.checked });
          renderCatalog();
        });
      });
      wrap.querySelectorAll(".btn-move-up").forEach(b => {
        b.addEventListener("click", () => {
          const key = b.closest(".model-row").dataset.key;
          const idx = selectedPosByKey.get(key);
          if (idx > 0) moveSelectedModel(key, modelKeyOf(selectedRows[idx - 1]));
        });
      });
      wrap.querySelectorAll(".btn-move-down").forEach(b => {
        b.addEventListener("click", () => {
          const key = b.closest(".model-row").dataset.key;
          const idx = selectedPosByKey.get(key);
          if (idx >= 0 && idx < selectedRows.length - 1) moveSelectedModel(key, modelKeyOf(selectedRows[idx + 1]));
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
      const pill = document.getElementById("agySyncPill");
      if (pill) pill.textContent = "CLI " + (s.syncedCount || 0) + " \xB7 IDE " + (s.ide?.inSync ? "synced" : "off") +
        " \xB7 Desktop " + (s.desktop?.inSync ? "synced" : "off") +
        (s.desktop?.persistentEnv?.enabled ? " (update-proof env)" : "");
      const sn = document.getElementById("agySyncSnippet");
      if (sn && s.envSnippet) sn.textContent = s.envSnippet;
      const router = state.externalRouter;
      document.getElementById("agyRoutingStatus").textContent = router?.detected
        ? "Sync target: external router (" + router.url + ")" : "Sync target: AMP Gateway";
    }

    function renderAll() {
      const gwUrl = (state.gatewayUrl || "http://127.0.0.1:${d}").replace(/^https?:\\/\\//, "");
      document.getElementById("gwPill").textContent =
        (state.gatewayRunning ? "\u25CF Gateway " : "\u25CB Gateway ") + gwUrl;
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
</html>`}function Pe(e,t=8*1024*1024){return new Promise((o,n)=>{let s=[],r=0;e.on("data",i=>{if(r+=i.length,r>t)return e.destroy(new Error("Payload too large")),n(new Error("Payload too large"));s.push(i)}),e.on("end",()=>{let i=Buffer.concat(s).toString("utf8").trim();if(!i)return o({});try{o(JSON.parse(i))}catch{n(new Error("Malformed JSON request body"))}}),e.on("error",n)})}function cn(e){let t=[new URL(`../../assets/${e}`,import.meta.url),new URL(`../assets/${e}`,import.meta.url)].find(o=>Kt.existsSync(o));return t?yr(t):""}function B(e,t,o,n={}){let s=Buffer.from(JSON.stringify(o),"utf8");e.writeHead(t,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Length":String(s.length),...n}),e.end(s)}async function Ht(e,{configPath:t=void 0,getGatewayInfo:o=()=>({running:!1,url:""})}={}){if(Array.isArray(e?.providers))for(let r of e.providers){if(!r||!String(r.baseUrl||"").trim()){let i=new Error("Each provider must have a non-empty Base URL");throw i.statusCode=400,i}try{let i=new URL(String(r.baseUrl).trim());if(i.protocol!=="http:"&&i.protocol!=="https:"){let a=new Error("Provider Base URL must use http:// or https://");throw a.statusCode=400,a}}catch(i){if(i.statusCode)throw i;let a=new Error(`Invalid Base URL: ${r.baseUrl}`);throw a.statusCode=400,a}}let n=Te(e,t),s=!1;if((!t||n.agyCliSettingsPath)&&Array.isArray(n.syncedAgyModelKeys)&&n.syncedAgyModelKeys.length>0)try{let r=await o(),a=(await ge(n)).url||r?.url;a&&(_t(n,{configPath:t,gatewayUrl:a}),s=!0)}catch{}return{saved:n,autoSyncedCli:s}}async function Ue(e,t="",o=void 0){let n=(e.providers||[]).filter(d=>d&&d.baseUrl&&(t?d.id===t:d.enabled!==!1));if(n.length===0)throw new Error("No enabled providers with a valid Base URL to fetch from.");let s=(e.cachedCatalogModels||[]).filter(d=>!n.some(m=>m.id===d.providerId)),r=0,i=new Map,a=[];for(let d of n)try{let{models:m}=await Ro(d);r+=m.length,s=s.concat(m);for(let g of m)i.set(`${d.id}::${g.id.toLowerCase()}`,g)}catch(m){a.push(m.message)}if(r===0&&a.length>0)throw new Error(a.join("; "));let l=(e.customModels||[]).map(d=>{let m=i.get(`${d.providerId}::${d.id.toLowerCase()}`);if(!m)return d;let g=Number(d.contextWindow)||0,f=Number(d.autoCompactLimit)||0,u=f===Math.round(g*.9),p=m.contextWindow||g;return{...d,contextWindow:p,autoCompactLimit:u?Math.round(p*.9):f,maxOutputTokens:m.maxOutputTokens||d.maxOutputTokens}});return{saved:Te({...e,customModels:l,cachedCatalogModels:s},o),fetchedCount:r,warnings:a}}async function dn({host:e="127.0.0.1",port:t=void 0,sessionToken:o=Jt(),configPath:n=void 0,mcpDispatcher:s=null,getGatewayInfo:r=()=>({running:!1,url:""}),requireGatewayForSync:i=!1}={}){if(e!=="127.0.0.1")throw new Error("Studio must bind to 127.0.0.1.");let a=Date.now(),l=N(n),c=Number(t!==void 0?t:l.studioPort||18340),d=async()=>{let u=N(n),p=await r(),y=await ge(u);return{ok:!0,config:Fe(u),gatewayRunning:!!p?.running,gatewayUrl:p?.url||`http://127.0.0.1:${u.gatewayPort||18349}`,externalRouter:y,agySync:Je(u,{gatewayUrl:y.url||p?.url}),...await Ae(p)}},m=hr.createServer(async(u,p)=>{let y=m.address()?.port||c;if(![`127.0.0.1:${y}`,`localhost:${y}`,...y===80?["127.0.0.1","localhost"]:[]].includes(u.headers.host))return B(p,403,{ok:!1,error:"Invalid Studio host."});try{let b=u.url||"/",x=b.split("?")[0];if(x==="/health"&&u.method==="GET"){let k=N(n);return B(p,200,{ok:!0,service:"antigravity-multi-provider-studio",version:"2.2.3",uptimeSec:Math.round((Date.now()-a)/1e3),rssMb:Math.round(process.memoryUsage().rss/(1024*1024)*10)/10,providersConfigured:k.providers.length,enabledModels:k.customModels.filter(v=>v.enabled!==!1).length})}if(x==="/favicon.svg"&&u.method==="GET"){let k=cn("logo.svg");if(k){let v=Kt.readFileSync(k);return p.writeHead(200,{"Content-Type":"image/svg+xml; charset=utf-8","Cache-Control":"public, max-age=86400","Content-Length":String(v.length)}),p.end(v)}}if((x==="/favicon.ico"||x==="/favicon.png")&&u.method==="GET"){let k=cn("icon.png");if(k){let v=Kt.readFileSync(k);return p.writeHead(200,{"Content-Type":"image/png","Cache-Control":"public, max-age=86400","Content-Length":String(v.length)}),p.end(v)}return p.writeHead(204),p.end()}if((x==="/"||x==="/studio")&&u.method==="GET"){let k=je(u,o,{port:y,allowQueryToken:!0});if(!k.ok)return B(p,k.status,{ok:!1,error:k.reason});let v=N(n),S=new URL(b,"http://127.0.0.1").searchParams.get("preview")==="sidecar",E=mt(),A=ut({mode:S?"sidecar":"standalone",csrfToken:o,cspNonce:E,gatewayPort:v.gatewayPort||18349}),w=Buffer.from(A,"utf8"),_={"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Frame-Options":"DENY","X-Content-Type-Options":"nosniff","Content-Security-Policy":`default-src 'self'; style-src 'unsafe-inline'; script-src 'self' 'nonce-${E}'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'`,"Content-Length":String(w.length)};return k.usedQueryToken&&(_["Set-Cookie"]=Qt(o)),p.writeHead(200,_),p.end(w)}if(x==="/preload.js"&&u.method==="GET")return p.writeHead(200,{"Content-Type":"application/javascript; charset=utf-8"}),p.end(`// Standalone preview shim
`);if(x==="/mcp"){let k=je(u,o,{port:y,allowQueryToken:!1});if(!k.ok)return B(p,k.status,{jsonrpc:"2.0",id:null,error:{code:-32001,message:k.reason}});if(!s)return B(p,503,{jsonrpc:"2.0",id:null,error:{code:-32603,message:"MCP dispatcher not attached"}});if(u.method==="POST"){let v=await Pe(u),h=await s.handleMessage(v);return h===null?(p.writeHead(202),p.end()):B(p,200,h)}return B(p,405,{ok:!1,error:"Method not allowed"})}if(x.startsWith("/api/")){let k=je(u,o,{port:y,allowQueryToken:!1});if(!k.ok)return B(p,k.status,{ok:!1,error:k.reason});if(x==="/api/state"&&u.method==="GET")return B(p,200,await d());if(x==="/api/usage"&&u.method==="GET")return B(p,200,{ok:!0,...await Ae(await r())});if(x==="/api/detect-local"&&["GET","POST"].includes(u.method))return B(p,200,{ok:!0,servers:await at()});if(x==="/api/test-tools"&&u.method==="POST"){let v=await Pe(u);if(!String(v?.model||"").trim())return B(p,400,{ok:!1,error:"`model` is required"});let h=await it(N(n),String(v.model),{providerId:String(v.providerId||"")});return B(p,h.ok?200:422,h)}if(x==="/api/save"&&u.method==="POST"){let v=await Pe(u);try{let{autoSyncedCli:h}=await Ht(v,{configPath:n,getGatewayInfo:r});return B(p,200,{...await d(),autoSyncedCli:h})}catch(h){if(h?.statusCode===400)return B(p,400,{ok:!1,error:h.message});throw h}}if(x==="/api/fetch-models"&&u.method==="POST"){let v=await Pe(u),h=N(n),S=await Ue(h,String(v?.providerId||""),n);return B(p,200,{...await d(),fetchedCount:S.fetchedCount,warnings:S.warnings})}if(x==="/api/test-model"&&u.method==="POST"){let v=await Pe(u),h=String(v?.model||"").trim();if(!h)return B(p,400,{ok:!1,error:"`model` is required"});let S=N(n),E=await fe(S,{model:h,providerId:String(v?.providerId||""),prompt:"Reply in one short sentence confirming you are online.",maxTokens:96,timeoutMs:25e3});return Ee({model:E.model,provider:E.providerName,protocol:E.protocol,surface:"studio-test",status:E.status,latencyMs:E.latencyMs,usage:E.usage}),E.ok?B(p,200,{ok:!0,model:E.model,providerName:E.providerName,latencyMs:E.latencyMs,reply:E.text||"(200 OK)"}):B(p,502,{ok:!1,error:E.error,latencyMs:E.latencyMs})}if(x==="/api/sync-agy"&&u.method==="POST"){let v=N(n),h=await r();if(h?.ownershipConflict||i&&(!h?.running||!h?.url))return B(p,503,{ok:!1,error:"Cannot sync without a verified AMP gateway."});let S=await ge(v),E={...We(v,{configPath:n,gatewayUrl:S.url||h?.url,useExternalRouter:!!S.url}),routedVia:S.detected?"external-router":"standalone"};return B(p,200,{...await d(),syncResult:E})}if(x==="/api/unsync-agy"&&u.method==="POST"){let v=N(n),h=await r(),S=ze(v,{configPath:n,gatewayUrl:h?.url||void 0});return B(p,200,{...await d(),unsyncResult:S})}if(x==="/api/export-config"&&u.method==="POST"){let v=N(n);return B(p,200,{ok:!0,bundle:Ke(v,{redact:!0})})}if(x==="/api/import-config"&&u.method==="POST"){let v=await Pe(u),h=v?.bundle||v,S=v?.replace===!0,E=He(h,n,{replace:S}),A=0,w=[];if(v?.fetchModels===!0)try{let _=await Ue(E.saved,"",n);A=_.fetchedCount,w=_.warnings}catch(_){w=[_.message]}return B(p,200,{...await d(),importedProviders:E.importedProviders,importedModels:E.importedModels,fetchedCount:A,warnings:w})}return B(p,404,{ok:!1,error:`Unknown API route: ${x}`})}return B(p,404,{ok:!1,error:"Not found"})}catch(b){return B(p,400,{ok:!1,error:b.message||String(b)})}});await new Promise((u,p)=>{m.once("error",p),m.listen(c,e,()=>{m.removeListener("error",p),u()})}),m.once("close",Vt(o));let g=m.address().port,f=`http://${e}:${g}`;return{server:m,host:e,port:g,sessionToken:o,baseUrl:f,authenticatedUrl:`${f}/?token=${o}`,close:()=>new Promise(u=>m.close(()=>u()))}}var un=br(new URL("../../assets/logo.svg",import.meta.url)),$e=null,pt=null;async function Ce(){let e=N(),t=Number(e.gatewayPort)||18349;if(e.gatewayEnabled===!1)return{running:!1,url:""};if($e)return{running:!0,url:$e.url};pt||(pt=sn({host:"127.0.0.1",port:t}).then(n=>{$e=n}).catch(n=>n).finally(()=>{pt=null}));let o=await pt;return $e?{running:!0,url:$e.url}:o?.code==="EADDRINUSE"?await on(void 0,t)?{running:!0,url:`http://127.0.0.1:${t}`,shared:!0}:{running:!1,url:"",ownershipConflict:!0}:{running:!1,url:""}}async function wr(e){let{SidecarApp:t,Response:o}=e??await import("sidecar_sdk"),n=new t,s=async()=>{let r=N(),i=await Ce(),a=await ge(r);return{ok:!0,config:Fe(r),gatewayRunning:i.running,gatewayUrl:i.url,externalRouter:a,agySync:Je(r,{gatewayUrl:a.url||i.url}),...await Ae(i)}};n.page("/",()=>{let r=N();return ut({mode:"sidecar",gatewayPort:r.gatewayPort||18349})}),n.page("/favicon.svg",()=>{let r=ft.existsSync(un)?ft.readFileSync(un,"utf8"):"";return new o(r,{contentType:"image/svg+xml; charset=utf-8"})}),n.api("/api/state",async()=>s(),"GET"),n.api("/api/usage",async()=>({ok:!0,...await Ae(await Ce())}),"GET"),n.api("/api/detect-local",async()=>({ok:!0,servers:await at()}),"GET"),n.api("/api/test-tools",async r=>String(r?.model||"").trim()?it(N(),String(r.model),{providerId:String(r.providerId||"")}):{ok:!1,error:"`model` is required"},"POST"),n.api("/api/save",async r=>{let{autoSyncedCli:i}=await Ht(r,{getGatewayInfo:Ce});return{...await s(),autoSyncedCli:i}},"POST"),n.api("/api/fetch-models",async r=>{let i=N(),a=await Ue(i,String(r?.providerId||""));return{...await s(),fetchedCount:a.fetchedCount,warnings:a.warnings}},"POST"),n.api("/api/test-model",async r=>{let i=String(r?.model||"").trim();if(!i)throw new Error("`model` is required");let a=N(),l=await fe(a,{model:i,providerId:String(r?.providerId||""),prompt:"Reply in one short sentence confirming you are online.",maxTokens:96,timeoutMs:25e3});if(Ee({model:l.model,provider:l.providerName,protocol:l.protocol,surface:"aux-pane-test",status:l.status,latencyMs:l.latencyMs,usage:l.usage}),!l.ok)throw new Error(l.error||"Model test failed");return{ok:!0,model:l.model,providerName:l.providerName,latencyMs:l.latencyMs,reply:l.text||"(200 OK)"}},"POST"),n.api("/api/sync-agy",async()=>{let r=await Ce();if(!r.running||!r.url)return{ok:!1,error:"Cannot sync without a verified AMP gateway."};let i=N(),a=await ge(i),l={...We(i,{gatewayUrl:a.url||r.url,useExternalRouter:!!a.url}),routedVia:a.detected?"external-router":"standalone"};return{...await s(),syncResult:l}},"POST"),n.api("/api/unsync-agy",async()=>{let r=N(),i=ze(r);return{...await s(),unsyncResult:i}},"POST"),n.api("/api/export-config",async()=>{let r=N();return{ok:!0,bundle:Ke(r,{redact:!0})}},"POST"),n.api("/api/import-config",async r=>{let i=r?.bundle||r,a=r?.replace===!0,l=He(i,void 0,{replace:a}),c=0,d=[];if(r?.fetchModels===!0)try{let m=await Ue(l.saved);c=m.fetchedCount,d=m.warnings}catch(m){d=[m.message]}return{...await s(),importedProviders:l.importedProviders,importedModels:l.importedModels,fetchedCount:c,warnings:d}},"POST"),n.api("/api/send-to-chat",async r=>{let i=String(r?.prompt||"").trim();if(!i)throw new Error("`prompt` is required");let a=n.config.conversationId;return a?n.sendMessage(a,i):n.startConversation(i),{ok:!0}},"POST"),await Ce(),await n.run()}async function xr(){if(process.env.ANTIGRAVITY_SIDECAR_WEB_PORT)await wr();else{await Ce();let e=await dn({host:"127.0.0.1",requireGatewayForSync:!0,getGatewayInfo:Ce});console.log(`Standalone Multi-Provider Studio listening on ${e.authenticatedUrl}`)}}process.argv[1]&&ft.existsSync(process.argv[1])&&vr(ft.realpathSync(process.argv[1])).href===import.meta.url&&xr().catch(e=>{console.error("[antigravity-multi-provider sidecar]",e.message||e),process.exit(1)});export{wr as runAntigravitySidecar};
