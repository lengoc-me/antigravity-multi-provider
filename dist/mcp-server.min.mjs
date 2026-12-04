#!/usr/bin/env node
import _e from"node:fs";import Mn from"node:os";import Be from"node:path";import{randomUUID as Pn}from"node:crypto";import eo from"node:crypto";var qe="amp_agy_session",to="amp-studio-",Ie=new Map;function vt(){return eo.randomBytes(32).toString("hex")}var oo=()=>to+vt();function no(e){return Ie.set(e,(Ie.get(e)||0)+1),()=>{let t=Ie.get(e)-1;t>0?Ie.set(e,t):Ie.delete(e)}}function ro(e){return e.startsWith(to)||Ie.has(e)}function so(e){let t=String(e||"").trim();if(!t)return"";if(t.length<=8)return"\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";let o=t.slice(0,Math.min(4,t.indexOf("-")>0?t.indexOf("-")+1:3)),n=t.slice(-4);return`${o}\u2022\u2022\u2022\u2022${n}`}function wt(e,t){if(typeof e!="string"||typeof t!="string")return!1;let o=Buffer.from(e,"utf8"),n=Buffer.from(t,"utf8");return o.length===0||o.length!==n.length?!1:eo.timingSafeEqual(o,n)}function En(e){let t={};if(!e||typeof e!="string")return t;for(let o of e.split(";")){let n=o.indexOf("=");if(n<=0)continue;let s=o.slice(0,n).trim(),r=o.slice(n+1).trim();if(s)try{t[s]=decodeURIComponent(r)}catch{t[s]=r}}return t}function io(e){return`${qe}=${encodeURIComponent(e)}; HttpOnly; SameSite=Strict; Path=/`}function We(e,t,o={}){let n=o.port?String(o.port):null,s=String(e.headers?.host||"").trim().toLowerCase();if(s){let u=n?new Set([`127.0.0.1:${n}`,`localhost:${n}`,`[::1]:${n}`]):null;if(!(u?u.has(s):/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(s)))return{ok:!1,status:403,reason:"Invalid Host header (loopback required)"}}let r=String(e.headers?.origin||"").trim().toLowerCase();if(r){let u=!1;try{let p=new URL(r);u=p.protocol==="http:"&&(p.hostname==="127.0.0.1"||p.hostname==="localhost"||p.hostname==="[::1]")&&(!n||p.port===n)}catch{u=!1}if(!u)return{ok:!1,status:403,reason:"Cross-origin request forbidden"}}let a=String(e.headers?.["x-amp-token"]||"").trim(),i=String(e.headers?.authorization||"").trim(),l=i.toLowerCase().startsWith("bearer ")?i.slice(7).trim():"",c=En(e.headers?.cookie||""),d=String(c[qe]||"").trim(),m="";if(o.allowQueryToken)try{let u=new URL(e.url||"/","http://127.0.0.1");m=String(u.searchParams.get("token")||"").trim()}catch{m=""}let g=a||l||d||m;return!g||!wt(g,t)?{ok:!1,status:401,reason:"Missing or invalid Studio authentication token"}:{ok:!0,status:200,usedQueryToken:!!(!a&&!l&&!d&&m)}}var An="http://127.0.0.1:18317";function fe(e){let t=typeof e=="string"&&/^http:\/\/127\.0\.0\.1:([0-9]{1,5})$/.exec(e),o=t?Number(t[1]):0;if(!o||o>65535||t[0]!==e)throw new Error("Expected a loopback HTTP URL in the form http://127.0.0.1:<port> with no path, credentials, query, or fragment.");return`http://127.0.0.1:${o}`}async function me(e={},{probeUrl:t,fetchImpl:o=fetch,timeoutMs:n=500}={}){let s=e?.routing;if(s?.autoDetectExternalRouter===!1&&!s.externalRouterUrl&&!t)return{detected:!1,url:"",reason:"disabled"};let r;try{r=fe(t||s?.externalRouterUrl||An)}catch{return{detected:!1,url:"",reason:"invalid_url"}}try{let a=await o(`${r}/__router/api/health`,{redirect:"error",signal:AbortSignal.timeout(n)});if(!a.ok)return await a.body?.cancel(),{detected:!1,url:"",reason:"http_error"};let i=await a.json().catch(()=>null);return i?.ok!==!0||typeof i.service!="string"||!i.service.length?{detected:!1,url:"",reason:"invalid_health"}:{detected:!0,url:r,service:i.service,version:typeof i.version=="string"?i.version:"",byomEnabled:(i.byomEnabled??i.antigravityByomEnabled)===!0,nativeSplitEnabled:(i.nativeSplitEnabled??i.antigravityNativeSplitEnabled)===!0}}catch{return{detected:!1,url:"",reason:"unreachable"}}}var Cn=["low","medium","high","xhigh"],ao=["minimal","low","medium","high","xhigh","max"],xt=["orchestrator","executor"];function Je(e){let t=new Set,o=[];for(let n of Array.isArray(e)?e:[]){let s=String(n||"").toLowerCase().trim();!s||t.has(s)||(t.add(s),o.push(s))}return o.sort((n,s)=>{let r=ao.indexOf(n),a=ao.indexOf(s);return r>=0&&a>=0?r-a:r>=0?-1:a>=0?1:0})}function St(e){return String(e||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}function lo(e){let t=e.match(/^(.+)-(minimal|low|medium|high|xhigh|max)$/i);return t?{id:t[1],effort:t[2].toLowerCase()}:{id:e,effort:""}}function $e(e,t){let o=String(e||"").trim().replace(/\/+$/,"");if(!o)throw new Error("Provider baseUrl is empty");let n="/"+String(t||"").trim().replace(/^\/+/,"");return/\/(v1|openai)$/i.test(o)&&n.startsWith("/v1/")?o+n.slice(3):/\/v1beta$/i.test(o)&&n.startsWith("/v1beta/")?o+n.slice(7):/\/v1$/i.test(o)&&n.startsWith("/v1beta/")?o.replace(/\/v1$/i,"")+n:o+n}function xe(e){let t=typeof e=="string"?{id:e}:e||{};if(t.reasoning===!1||t.supports_reasoning===!1||t.reasoning_type==="none"||t.reasoningType==="none")return{reasoningType:"none",effortLevels:[],defaultEffort:"medium"};let o=t.effortLevels||t.effort_levels||t.reasoning_efforts||t.supported_effort_levels||t.capabilities?.effort_levels;if(Array.isArray(o)&&o.length>0){let n=Je(o);if(n.length>0)return{reasoningType:"effort",effortLevels:n,defaultEffort:t.defaultEffort||t.default_effort||(n.includes("high")?"high":n[0])}}return{reasoningType:"effort",effortLevels:[...Cn],defaultEffort:t.defaultEffort||"high"}}function Se(e){let t=typeof e=="string"?{id:e}:e||{},o=String(t.id||"").trim().toLowerCase(),n=Number(t.inputTokenLimit||t.contextWindow||t.context_window||t.context_length||t.max_context_length||t.max_input_tokens||t.top_provider?.context_length||t.runtime?.max_input_tokens||0),s=Number(t.autoCompactLimit||t.auto_compact_token_limit||t.runtime?.auto_compact_token_limit||0),r=Number(t.outputTokenLimit||t.maxOutputTokens||t.max_completion_tokens||t.max_output_tokens||t.top_provider?.max_completion_tokens||0),a=n>0?n:0;a<=0&&(o.includes("gemini-")||o.includes("1m")||o.includes("qwen3")&&o.includes("max")?a=1048576:o.includes("claude-opus")||o.includes("claude-sonnet")?a=2e5:o.includes("gpt-5")||o.includes("gpt-6")||o.includes("o3")||o.includes("o4")?a=272e3:o.includes("swe-2")||o.includes("kimi")||o.includes("minimax")?a=262144:o.includes("deepseek")||o.includes("llama")||o.includes("mistral")||o.includes("qwen")?a=131072:a=2e5);let i=s>0?Math.min(a,s):Math.round(a*.9),l=r>0?r:64e3;return{contextWindow:a,autoCompactLimit:i,maxOutputTokens:l}}function co(e,t,o){let n=new Map,s=Array.isArray(t?.models)?t.models:[];for(let l of s){if(!l||!l.name)continue;let c=String(l.name).replace(/^models\//i,"").trim();c&&(n.set(c,l),n.set(c.toLowerCase(),l))}let r=[];Array.isArray(e?.data)?r=e.data:Array.isArray(e?.models)?r=e.models.map(l=>({...l,id:l.id||String(l.name||"").replace(/^models\//i,"")})):Array.isArray(e)&&(r=e);let a=new Set,i=[];for(let l of r){if(!l)continue;let c=String(l.id||l.name||"").replace(/^models\//i,"").trim();if(!c||a.has(c.toLowerCase()))continue;a.add(c.toLowerCase());let d=n.get(c)||n.get(c.toLowerCase())||null,m={...l,id:c,inputTokenLimit:d?.inputTokenLimit||l.inputTokenLimit,outputTokenLimit:d?.outputTokenLimit||l.outputTokenLimit},g=Se(m),u=xe(m);i.push({id:c,name:String(l.display_name||d?.displayName||c).trim(),ownedBy:String(l.owned_by||(c.includes("/")?c.split("/")[0]:o.name||o.id)),providerId:o.id,providerName:o.name||o.id,contextWindow:g.contextWindow,autoCompactLimit:g.autoCompactLimit,maxOutputTokens:g.maxOutputTokens,reasoningType:u.reasoningType,effortLevels:u.effortLevels,defaultEffort:u.defaultEffort})}if(s.length>0)for(let l of s){let c=String(l?.name||"").replace(/^models\//i,"").trim();if(!c||a.has(c.toLowerCase()))continue;a.add(c.toLowerCase());let d=Se({...l,id:c}),m=xe({...l,id:c});i.push({id:c,name:String(l.displayName||c).trim(),ownedBy:o.name||o.id,providerId:o.id,providerName:o.name||o.id,contextWindow:d.contextWindow,autoCompactLimit:d.autoCompactLimit,maxOutputTokens:d.maxOutputTokens,reasoningType:m.reasoningType,effortLevels:m.effortLevels,defaultEffort:m.defaultEffort})}return i}function ke(){return process.env.GEMINI_HOME&&String(process.env.GEMINI_HOME).trim()?Be.resolve(String(process.env.GEMINI_HOME).trim()):Be.join(Mn.homedir(),".gemini")}function ze(){return process.env.AMP_CONFIG_PATH&&String(process.env.AMP_CONFIG_PATH).trim()?Be.resolve(String(process.env.AMP_CONFIG_PATH).trim()):Be.join(ke(),"antigravity-multi-provider.json")}function Ln(){let e=String(process.env.AMP_PROVIDER_BASE_URL||"").trim(),t=String(process.env.AMP_PROVIDER_API_KEY||"").trim(),o=String(process.env.AMP_PROVIDER_NAME||"Primary Gateway").trim(),n=String(process.env.AMP_PROVIDER_PROTOCOL||"auto").trim().toLowerCase(),s=String(process.env.AMP_DEFAULT_MODEL||"").trim(),r=Number(process.env.AMP_STUDIO_PORT)||18340,a=Number(process.env.AMP_GATEWAY_PORT)||18349,i=[];e&&i.push({id:"default-provider",name:o||"Primary Gateway",baseUrl:e.replace(/\/+$/,""),apiKey:t,protocol:["auto","openai","anthropic"].includes(n)?n:"auto",enabled:!0});let l=[];if(s&&i.length>0){let c=Se(s),d=xe(s);l.push({id:s,name:s,providerId:i[0].id,providerName:i[0].name,contextWindow:c.contextWindow,autoCompactLimit:c.autoCompactLimit,maxOutputTokens:c.maxOutputTokens,reasoningType:d.reasoningType,effortLevels:d.effortLevels,defaultEffort:d.defaultEffort,enabled:!0})}return{version:1,studioPort:r,gatewayPort:a,gatewayEnabled:!0,defaultModel:s||"",providers:i,customModels:l,cachedCatalogModels:[]}}function uo(e,t=0){let o=String(e?.id||`provider-${t+1}`).trim()||`provider-${t+1}`,n=String(e?.name||o).trim(),s=String(e?.baseUrl||"").trim().replace(/\/+$/,""),r=String(e?.protocol||"auto").trim().toLowerCase();return{id:o,name:n,baseUrl:s,apiKey:typeof e?.apiKey=="string"?e.apiKey.trim():"",protocol:["auto","openai","anthropic"].includes(r)?r:"auto",enabled:e?.enabled!==!1}}function po(e,t){let o=String(e?.id||"").trim();if(!o)return null;let n=Se(e),s=xe(e),r=String(e?.providerId||"").trim(),a=t.get(r)||Array.from(t.values())[0]||null;return{id:o,name:String(e?.name||o).trim(),alias:St(e?.alias)||St(o)||"model",roles:Array.isArray(e?.roles)?xt.filter(i=>e.roles.includes(i)):[...xt],...typeof(e?.supportsImages??e?.multimodal)=="boolean"?{supportsImages:e.supportsImages??e.multimodal}:{},providerId:a?a.id:r||"default-provider",providerName:a?a.name:String(e?.providerName||"Provider"),contextWindow:Number(e?.contextWindow)>0?Number(e.contextWindow):n.contextWindow,autoCompactLimit:Number(e?.autoCompactLimit)>0?Number(e.autoCompactLimit):n.autoCompactLimit,maxOutputTokens:Number(e?.maxOutputTokens)>0?Number(e.maxOutputTokens):n.maxOutputTokens,reasoningType:e?.reasoningType||s.reasoningType,effortLevels:Array.isArray(e?.effortLevels)?Je(e.effortLevels):s.effortLevels,defaultEffort:String(e?.defaultEffort||s.defaultEffort),enabled:e?.enabled!==!1}}function se(e){let t=Ln(),o=e&&typeof e=="object"?e:{},n=Array.isArray(o.providers)?o.providers:t.providers,s=[],r=new Set;for(let u=0;u<n.length;u++){let p=uo(n[u],u);!p.baseUrl&&!p.name||(r.has(p.id)&&(p.id=`${p.id}-${u+1}`),r.add(p.id),s.push(p))}let a=new Map(s.map(u=>[u.id,u])),i=Array.isArray(o.customModels)?o.customModels:t.customModels,l=[],c=new Set;for(let u of i){let p=po(u,a);if(!p)continue;let f=`${p.providerId}::${p.id.toLowerCase()}`;c.has(f)||(c.add(f),l.push(p))}let d=new Set,m=new Set(l.map(u=>u.alias));for(let u of l){let p=u.alias;for(let f=2;d.has(u.alias);f++){let y=`${p}-${f}`;m.has(y)||(u.alias=y)}d.add(u.alias)}let g=Array.isArray(o.cachedCatalogModels)?o.cachedCatalogModels.filter(u=>u&&u.id).map(u=>{let p=Se(u),f=xe(u);return{id:String(u.id).trim(),name:String(u.name||u.id).trim(),ownedBy:String(u.ownedBy||u.owned_by||u.providerName||""),providerId:String(u.providerId||""),providerName:String(u.providerName||""),contextWindow:Number(u.contextWindow)>0?Number(u.contextWindow):p.contextWindow,autoCompactLimit:Number(u.autoCompactLimit)>0?Number(u.autoCompactLimit):p.autoCompactLimit,maxOutputTokens:Number(u.maxOutputTokens)>0?Number(u.maxOutputTokens):p.maxOutputTokens,reasoningType:u.reasoningType||f.reasoningType,effortLevels:Array.isArray(u.effortLevels)?Je(u.effortLevels):f.effortLevels,defaultEffort:u.defaultEffort||f.defaultEffort}}):[];return{version:1,studioPort:Number(o.studioPort)>0?Number(o.studioPort):t.studioPort,gatewayPort:Number(o.gatewayPort)>0?Number(o.gatewayPort):t.gatewayPort,gatewayEnabled:o.gatewayEnabled!==!1,defaultModel:String(o.defaultModel??t.defaultModel??"").trim(),providers:s,customModels:l,cachedCatalogModels:g,routing:{backgroundModel:String(o.routing?.backgroundModel||"").trim(),multimodalModel:String(o.routing?.multimodalModel||"").trim(),promptCacheControl:o.routing?.promptCacheControl!==!1,unlockOrchestrator:o.routing?.unlockOrchestrator===!0,externalRouterUrl:o.routing?.externalRouterUrl==null||o.routing.externalRouterUrl===""?"":fe(o.routing.externalRouterUrl),autoDetectExternalRouter:o.routing?.autoDetectExternalRouter!==!1},ideSettingsPath:String(o.ideSettingsPath||"").trim(),agyCliSettingsPath:String(o.agyCliSettingsPath||"").trim(),syncedAgyModelKeys:Array.isArray(o.syncedAgyModelKeys)?o.syncedAgyModelKeys.map(u=>String(u||"").trim()).filter(Boolean):[]}}function ce(e,t){let o=Be.dirname(e);_e.mkdirSync(o,{recursive:!0,mode:448});let n=`${e}.${Pn()}.tmp`;try{_e.writeFileSync(n,t,{mode:384,flag:"wx"}),_e.renameSync(n,e)}finally{_e.existsSync(n)&&_e.unlinkSync(n)}}function fo(e,t){ce(e,JSON.stringify(t,null,2)+`
`)}function mo(e,t){if(!e?.apiKey)return"";try{let o=new URL(t);if(["http:","https:"].includes(o.protocol)&&o.origin===new URL(e.baseUrl).origin)return e.apiKey}catch{}return""}function I(e){let t=e||ze();try{if(_e.existsSync(t)){let n=JSON.parse(_e.readFileSync(t,"utf8"));if(n?.routing?.externalRouterUrl!=null&&n.routing.externalRouterUrl!=="")try{fe(n.routing.externalRouterUrl)}catch{n.routing={...n.routing,externalRouterUrl:"",autoDetectExternalRouter:!1}}return se(n)}}catch{}let o=se({});try{fo(t,o)}catch{}return o}function Te(e,t){let o=t||ze(),n=I(o),s=new Map(n.providers.map(i=>[i.id,i])),r={...n,...e||{},routing:{...n.routing,...e?.routing}};Array.isArray(e?.providers)&&(r.providers=e.providers.map((i,l)=>{let c=String(i?.id||`provider-${l+1}`).trim(),d=mo(s.get(c),i?.baseUrl),m=typeof i?.apiKey=="string"?i.apiKey.trim():"",g=m.includes("\u2022\u2022\u2022\u2022"),u=d;return i?.clearApiKey===!0?u="":m&&!g&&(u=m),{...i,id:c,apiKey:u}}));let a=se(r);return fo(o,a),a}function Oe(e){let t=se(e);return{...t,providers:t.providers.map(o=>{let n=!!(o.apiKey&&o.apiKey.length>0);return{id:o.id,name:o.name,baseUrl:o.baseUrl,protocol:o.protocol,enabled:o.enabled,hasApiKey:n,apiKeyMasked:n?so(o.apiKey):""}})}}function Ve(e,{redact:t=!1}={}){let o=se(e);return{format:"antigravity-multi-provider-bundle",version:1,exportedAt:new Date().toISOString(),redacted:!!t,defaultModel:o.defaultModel,routing:o.routing,providers:o.providers.map(n=>({id:n.id,name:n.name,baseUrl:n.baseUrl,apiKey:t?"":n.apiKey||"",protocol:n.protocol,enabled:n.enabled!==!1})),customModels:o.customModels.map(n=>({id:n.id,name:n.name,alias:n.alias,roles:n.roles,...n.supportsImages!==void 0?{supportsImages:n.supportsImages}:{},providerId:n.providerId,providerName:n.providerName,contextWindow:n.contextWindow,autoCompactLimit:n.autoCompactLimit,maxOutputTokens:n.maxOutputTokens,reasoningType:n.reasoningType,effortLevels:n.effortLevels,defaultEffort:n.defaultEffort,enabled:n.enabled!==!1}))}}function Ye(e,t,{replace:o=!1}={}){if(!e||typeof e!="object")throw new Error("Invalid config bundle: expected JSON object");let n=Array.isArray(e.providers)?e.providers:[],s=Array.isArray(e.customModels)?e.customModels:[];if(n.length===0&&s.length===0)throw new Error("Config bundle contains no providers or customModels");for(let g of n){let u=String(g?.baseUrl||"").trim();if(!u)throw new Error(`Provider '${g?.name||g?.id||"unknown"}' is missing baseUrl`);let p;try{p=new URL(u)}catch{throw new Error(`Invalid provider baseUrl: ${u}`)}if(p.protocol!=="http:"&&p.protocol!=="https:")throw new Error(`Provider baseUrl must use http:// or https://: ${u}`)}let r=I(t),a=new Map(r.providers.map(g=>[g.id,g])),i=new Map(o?[]:a);for(let g=0;g<n.length;g++){let u=uo(n[g],g),p=n[g]?.clearApiKey===!0?"":u.apiKey&&!u.apiKey.includes("\u2022\u2022\u2022\u2022")?u.apiKey:mo(a.get(u.id),u.baseUrl);i.set(u.id,{...u,apiKey:p,clearApiKey:!p})}let l=Array.from(i.values()),c=g=>`${String(g.providerId||"").toLowerCase()}::${String(g.id||"").toLowerCase()}`,d=new Map(o?[]:r.customModels.map(g=>[c(g),g]));for(let g of s){let u=po(g,i);u&&d.set(c(u),u)}return{saved:Te({providers:l,customModels:Array.from(d.values()),routing:e.routing,defaultModel:String(e.defaultModel||r.defaultModel||"").trim()},t),importedProviders:n.length,importedModels:s.length}}function _t(e){return String(e||"").trim().replace(/^gemini-api:\/\//i,"").replace(/^https?:\/{1,2}(?:127\.0\.0\.1|localhost)(?::\d+)?\//i,"").replace(/^(?:v1(?:beta|alpha|internal)\/)?models\//i,"")}function Re(e,t,o=""){let n=se(e),s=n.providers.filter(_=>_.enabled!==!1&&_.baseUrl);if(s.length===0)throw new Error("No enabled LLM providers configured. Open Multi-Provider Studio or call amp_configure_provider first.");let r=_t(t||n.defaultModel);if(r||(r=n.customModels.find(v=>v.enabled&&s.some(h=>h.id===v.providerId))?.id||n.cachedCatalogModels.find(v=>s.some(h=>h.id===v.providerId))?.id||""),!r)throw new Error("No target model specified and no default model configured.");let a=/^byom\//i.test(r);a&&(r=r.slice(5));let i=_=>s.some(v=>v.id===_.providerId)&&(!o||_.providerId===o),l=_=>!o||_.providerId===o,c=n.customModels.filter(l),d=n.cachedCatalogModels.filter(l),m=_=>_.find(v=>v.enabled!==!1&&i(v))||_[0],g=_=>{let v=_.toLowerCase();return a?c.find(h=>h.alias===v)||m(c.filter(h=>h.id.toLowerCase()===v)):m(c.filter(h=>h.id.toLowerCase()===v))||c.find(h=>h.alias===v)||m(d.filter(h=>h.id.toLowerCase()===v))},u=lo(r),p=g(r),f=p||u.effort&&g(u.id);if(a&&!f||f&&(f.enabled===!1||!i(f))||o&&!s.some(_=>_.id===o))throw new Error("Requested model or provider is not enabled.");let y=o||f?.providerId||"",b=s.find(_=>_.id===y)||s[0],x=f||{id:r,name:r,providerId:b.id,providerName:b.name,...Se(r),...xe(r)};return{modelId:f?.id||r,provider:b,modelMeta:x,effort:!p&&f?u.effort:""}}import{execFile as Vt}from"node:child_process";import Yt from"node:fs";import Pr from"node:http";import{fileURLToPath as Lr}from"node:url";import{execFileSync as Xe}from"node:child_process";import V from"node:fs";import On from"node:os";import H from"node:path";import{fileURLToPath as Rn}from"node:url";import{isDeepStrictEqual as yo}from"node:util";import{isDeepStrictEqual as In}from"node:util";var go=/"(?:\\[\s\S]|[^"\\])*"|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|[{}[\]:,]|[^\s{}[\]:,"/]+|\S/g,ho=e=>e.startsWith("//")||e.startsWith("/*");function kt(e){let t=(e||"").replace(/^\uFEFF/,"").match(go)?.filter(n=>!ho(n))||[];if(!t.length)return{};let o=JSON.parse(t.filter((n,s)=>n!==","||!["}","]"].includes(t[s+1])).join(" "));if(!o||typeof o!="object"||Array.isArray(o))throw new Error("Settings must contain a JSON object.");return o}function Tn(e){let t=[...e.matchAll(go)].filter(([s])=>!ho(s)),o=[],n=1;for(;t[n]?.[0]!=="}";){let s=t[n++];n++;let r=t[n++];if(r[0]==="{"||r[0]==="["){let l=1;for(;l;){let[c]=t[n++];(c==="{"||c==="[")&&l++,(c==="}"||c==="]")&&l--}}let a=t[n-1].index+t[n-1][0].length,i=t[n]?.[0]===","?t[n++].index:null;o.push({name:JSON.parse(s[0]),start:s.index,value:r.index,end:a,comma:i})}return{entries:o,open:t[0].index}}function J(e,t,o,n){let s=kt(e),r=/^[\s\uFEFF]*$/.test(e||"")?`{}
`:e,a=/^\s*(?:\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|\s)*$/.test(r)?`${r}
{}
`:r,{entries:i,open:l}=Tn(a),c=i.filter(y=>y.name===t);if(c.length>1)throw new Error("Duplicate AMP-owned setting.");if(!n&&In(s[t],o))return e;let d=c[0];if(d){if(o!==void 0||n){let x=a.slice(d.value,d.end);return a.slice(0,d.value)+(n?n(x):JSON.stringify(o))+a.slice(d.end)}let y=d.comma??i[i.indexOf(d)-1]?.comma;return[[d.start,d.end],...y==null?[]:[[y,y+1]]].sort((x,_)=>_[0]-x[0]).reduce((x,[_,v])=>x.slice(0,_)+x.slice(v),a)}if(o===void 0&&!n)return e;let m=i[0],g=m?a.lastIndexOf(`
`,m.start-1)+1:-1,u=m&&/^[ \t]*$/.test(a.slice(g,m.start))?a.slice(g,m.start):"  ",p=a.includes(`\r
`)?`\r
`:`
`,f=`${p}${u}${JSON.stringify(t)}: ${n?n("{}"):JSON.stringify(o)}${m?",":p}`;return a.slice(0,l+1)+f+a.slice(l+1)}var ge="jetski.cloudCodeUrl",X="codeiumDev.languageServerEnv",Ee="codeiumDev.disableOneLS",ie="GOOGLE_GEMINI_BASE_URL",te="GEMINI_API_KEY",oe="amp-local",Et=["CLOUD_CODE_URL","GOOGLE_GEMINI_BASE_URL","AICODE_ENDPOINT_URL"],Ct="antigravity-multi-provider-gateway.vbs",ne=e=>e&&typeof e=="object"&&!Array.isArray(e),bo=(e,t)=>typeof t=="string"&&t.trim()!==""&&e===t;function Y(e){try{return V.readFileSync(e,"utf8")}catch(t){if(t.code==="ENOENT")return null;throw t}}function ae(e){try{return kt(e)}catch{throw new Error("Settings contain invalid JSON or JSONC and were left unchanged.")}}function he(e,t,o,n=!1){if(t===o)return!1;if(n){V.mkdirSync(H.dirname(e),{recursive:!0,mode:448});try{V.writeFileSync(`${e}.bak-amp`,t??`{}
`,{flag:"wx",mode:384})}catch(s){if(s.code!=="EEXIST")throw s}}return ce(e,o),!0}var At=e=>JSON.stringify(e,null,2)+`
`;function ye(e,t){return fe(t.gatewayUrl||t.externalRouterUrl||`http://127.0.0.1:${e?.gatewayPort||18349}`)}function Nn(e="",t=ke()){let o=e||process.env.AMP_AGY_CLI_SETTINGS_PATH||process.env.AGY_CLI_SETTINGS_PATH;return o?H.resolve(o):H.join(t,"antigravity-cli","settings.json")}var vo=(e,t)=>Nn(t.cliSettingsPath||t.settingsPath||e?.agyCliSettingsPath,t.geminiHome);function Un(e="",t=process.platform){let o=e||process.env.AMP_IDE_SETTINGS_PATH;if(o)return H.resolve(o);let n=On.homedir(),s=t==="win32"?process.env.APPDATA||H.join(n,"AppData","Roaming"):t==="darwin"?H.join(n,"Library","Application Support"):process.env.XDG_CONFIG_HOME||H.join(n,".config");return H.join(s,"Antigravity IDE","User","settings.json")}var Mt=(e,t)=>Un(t.ideSettingsPath||t.settingsPath||e?.ideSettingsPath,t.platform);function wo(e,t){return`gemini-api://${t}/models/${encodeURIComponent(e)}`}function $n(e,{gatewayUrl:t="http://127.0.0.1:18349"}={}){let o=String(e.name||e.id).trim(),n=String(e.providerName||"").trim();return{modelName:wo(e.id,t),label:n&&!o.toLowerCase().includes(n.toLowerCase())?`${o} (${n})`:o}}function xo(e){return Array.isArray(e)?e.map(t=>({entry:t})):ne(e)?Object.entries(e).map(([t,o])=>({legacyKey:t,entry:ne(o)?{...o,modelName:o.modelName||`gemini-api://${t}`,label:o.label||t}:{modelName:typeof o=="string"?o:`gemini-api://${t}`,label:t}})):[]}function So(e,t){let o=new Map;for(let n of e.syncedAgyModelKeys){for(let s of[n,wo(n,t),`gemini-api://${n}`])o.set(s,n);if(n.startsWith("gemini-api://"))try{o.set(n,decodeURIComponent(new URL(n.slice(13)).pathname.slice(8)))}catch{}}return o}function _o(e,t,o){let n=se(e),s=vo(n,t),r=ye(n,t),a=Y(s),i=ae(a),l=`${s}.amp-pending-ownership.json`,c=Y(l),d=c===null?[]:JSON.parse(c)?.modelNames;if(!Array.isArray(d)||d.some(A=>typeof A!="string"||!/^gemini-api:\/\/http:\/\/127\.0\.0\.1(?::\d+)?\/models\/[^/?#]+$/.test(A)))throw new Error("Invalid AMP CLI pending ownership record.");let m=ne(i.customModelsConfig)?i.customModelsConfig:{},g=xo(m.customModels),u=So(n,r),p=new Set(d),f=g.filter(({legacyKey:A,entry:w})=>!u.has(A)&&!u.has(w?.modelName)&&!p.has(w?.modelName)).map(({entry:A})=>A),y=g.length-f.length,b=new Set(n.providers.filter(A=>A.enabled&&A.baseUrl).map(A=>A.id)),x=new Set(f.map(A=>A?.modelName)),_=[],v=[];if(!o)for(let A of n.customModels.filter(w=>w.enabled&&b.has(w.providerId))){let w=$n(A,{gatewayUrl:r});x.has(w.modelName)||(x.add(w.modelName),f.push(w),_.push(A.id),v.push(w.modelName))}let h=y>0||_.length>0||!o&&ne(m.customModels),S=At({...i,customModelsConfig:{...m,customModels:f}}),E=h&&he(s,a,S,!0);try{yo(v,n.syncedAgyModelKeys)||Te({syncedAgyModelKeys:v},t.configPath)}catch{if(E)try{if(Y(s)!==S)throw new Error("Settings changed concurrently.");a===null?V.unlinkSync(s):ce(s,a)}catch{let w={ok:!1,settingsPath:s,gatewayUrl:r,settingsChanged:!0};try{return ce(l,At({modelNames:[...new Set([...d,...v])]})),{...w,recoveryPath:l,error:"Could not save CLI ownership tracking or restore settings. Pending ownership was saved for recovery."}}catch{return{...w,error:"Could not save CLI ownership tracking, restore settings, or write a recovery record. The original backup was retained."}}}return{ok:!1,settingsPath:s,gatewayUrl:r,settingsChanged:!1,error:"Could not save CLI ownership tracking; CLI settings were left unchanged."}}if(c!==null)try{V.unlinkSync(l)}catch{return{ok:!1,settingsPath:s,gatewayUrl:r,settingsChanged:E,recoveryPath:l,error:"CLI ownership tracking was saved, but the pending ownership record could not be removed."}}return{ok:!0,settingsPath:s,gatewayUrl:r,settingsChanged:E,...o?{removedCount:y}:{syncedCount:_.length,syncedKeys:_}}}var Pt=(e,t={})=>_o(e,t,!1),Bn=(e,t={})=>_o(e,t,!0);function jn(e,t={}){let o=se(e),n=vo(o,t),s=ye(o,t),r=So(o,s),a=Y(n),i=[],l;try{let c=ae(a);i=xo(c.customModelsConfig?.customModels).map(({legacyKey:d,entry:m})=>r.get(d)??r.get(m?.modelName)).filter(Boolean)}catch(c){l=c.message}return{settingsPath:n,gatewayUrl:s,syncedCount:i.length,syncedKeys:i,envSnippet:`GOOGLE_GEMINI_BASE_URL=${s} GEMINI_API_KEY=${oe} agy models`,...l?{error:l}:{}}}function Ae(e,t,o,n){return{settingsPath:e,gatewayUrl:t,installed:n!==null||V.existsSync(H.dirname(e)),backupExists:V.existsSync(`${e}.bak-amp`),inSync:o[ge]===t&&o[Ee]===!0&&o[X]?.[ie]===t&&o[X]?.[te]===oe}}function Dn(e,t={}){let o=Mt(e,t),n=ye(e,t),s=Y(o);try{return Ae(o,n,ae(s),s)}catch(r){return{...Ae(o,n,{},s),error:r.message}}}function Gn(e,t={}){let o=Mt(e,t),n=ye(e,t),s=Y(o),r=ae(s),a=Ae(o,n,r,s);if(a.inSync)return{...a,ok:!0,settingsChanged:!1};let i=`${o}.install-amp`,l=Y(i),c=ko(l),d={cloud:r[ge],oneLs:r[Ee],base:r[X]?.[ie],key:r[X]?.[te]},m={cloud:n,oneLs:!0,base:n,key:oe},g=Object.fromEntries(Object.entries(d).map(([x,_])=>[x,c&&yo(_,c.applied[x])?c.original[x]:_]));c&&d.key===oe&&d.base!==c.applied.base&&!bo(d.base,c.original.base)&&delete g.key,c&&d.base===c.applied.base&&d.key!==oe&&(g.base=d.base),ne(r[X])?c&&(g.env=c.original.env):g.env=r[X];let u=!!(ne(r[X])&&(c?.envWasObject??!0)),p=J(s,ge,m.cloud);p=J(p,Ee,m.oneLs);let f=x=>J(J(x,ie,m.base),te,m.key);p=ne(r[X])?J(p,X,void 0,f):J(p,X,{[ie]:n,[te]:oe});let y=ae(p);ce(i,At({original:g,applied:m,envWasObject:u}));let b;try{b=he(o,s,p,!0)}catch(x){throw l===null?V.unlinkSync(i):ce(i,l),x}return{...Ae(o,n,y,p),ok:!0,settingsChanged:b}}function ko(e){if(e===null)return null;let t=ae(e);if(!ne(t.original)||!ne(t.applied)||t.applied.key!==oe||typeof t.envWasObject!="boolean")throw new Error("Invalid AMP IDE install snapshot.");return t}function Fn(e,t={}){let o=Mt(e,t),n=ye(e,t),s=Y(o),r=ae(s),a=`${o}.install-amp`,i=ko(Y(a)),l=r[X];if(!i){let x=Ae(o,n,r,s);if(!x.backupExists||s===null)return{...x,ok:!0,settingsChanged:!1};let _=w=>typeof w=="string"&&/^http:\/\/127\.0\.0\.1(?::\d+)?$/.test(w),v=ne(l)&&l[te]!==void 0&&l[te]!==oe,h=!v&&(l?.[ie]===n||l?.[te]===oe&&_(l?.[ie])),S=!v&&(r[ge]===n||h&&r[ge]===l[ie]),E=s;S&&(E=J(E,ge,void 0)),(h||S)&&r[Ee]===!0&&(E=J(E,Ee,void 0)),ne(l)&&(h||l[te]===oe)&&(E=J(E,X,void 0,w=>(h&&(w=J(w,ie,void 0)),l[te]===oe?J(w,te,void 0):w)));let A=he(o,s,E);return{...Ae(o,n,ae(E),E),ok:!0,settingsChanged:A}}let{original:c,applied:d,envWasObject:m}=i,g=s;r[ge]===d.cloud&&(g=J(g,ge,c.cloud)),r[Ee]===d.oneLs&&(g=J(g,Ee,c.oneLs));let u=ne(l)&&l[te]===d.key,p=ne(l)&&l[ie]===d.base,f=u&&!p&&!bo(l[ie],c.base)&&c.key!==void 0&&c.key!==oe;if(u||p&&l[te]===void 0&&c.key===void 0){let _=J(g,X,void 0,v=>(p&&(v=J(v,ie,c.base)),u&&(v=J(v,te,f?void 0:c.key)),v));g=!m&&!Object.keys(ae(_)[X]).length?J(g,X,c.env):_}let y=s!==null&&he(o,s,g),b;try{V.unlinkSync(a)}catch{b="IDE settings were restored, but the AMP install snapshot could not be removed."}return{...Ae(o,n,ae(g),g),ok:!b,settingsChanged:y,...b?{error:b}:{},...f?{credentialRestoreSkipped:f,warning:"The Gemini base URL changed while synced; the saved API key was not restored."}:{}}}function Lt(e,t){let o=n=>typeof n=="string"&&/^[a-z]:\\(?:[^<>:"/|?*%^!&'\x00-\x1f]+\\)*[^<>:"/|?*%^!&'\x00-\x1f]+$/i.test(n)&&H.win32.basename(n).toLowerCase()===t;for(let n of e)if(o(n))try{let s=V.realpathSync(n);if(o(s)&&V.statSync(s).isFile())return s}catch{}return null}function Kn(e){let t=e.desktopExecutablePaths??[process.env.LOCALAPPDATA&&H.win32.join(process.env.LOCALAPPDATA,"Programs","Antigravity","Antigravity.exe"),...[process.env.ProgramFiles,process.env["ProgramFiles(x86)"]].map(o=>o&&H.win32.join(o,"Antigravity","Antigravity.exe"))];return Lt(t,"antigravity.exe")}var Eo=e=>Lt([e.nodeExecutable??process.execPath],"node.exe");function Ao(e){let t=e.cliScriptPath??Rn(new URL("../../bin/cli.mjs",import.meta.url));return Lt([t],"cli.mjs")}function It(e,t){let o=(t.platform||process.platform)==="win32",n=H.resolve(t.launcherPath||H.join(t.geminiHome||ke(),o?"launch-antigravity-amp.cmd":"env-amp.sh")),s=o?/\.cmd$/i.test(n)?n.replace(/\.cmd$/i,".vbs"):`${n}.vbs`:"",r=ye(e,t),a=fe(`http://127.0.0.1:${e?.gatewayPort||18349}`).split(":").at(-1),i=`http://127.0.0.1:${a}/healthz`,l=`fetch('${i}',{redirect:'error',signal:AbortSignal.timeout(800)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))`,c={CLOUD_CODE_URL:r,GOOGLE_GEMINI_BASE_URL:r,AICODE_ENDPOINT_URL:r,GEMINI_API_KEY:oe},d="Generated by antigravity-multi-provider",m=o?Kn(t):null,g=o?Eo(t):null,u=o?Ao(t):null,p=g&&u?[`"${g}" -e "${l}" >nul 2>&1`,"if errorlevel 1 (",`  "${g}" -e "require('node:child_process').spawn(process.execPath,process.argv.slice(1),{windowsHide:true,detached:true,stdio:'ignore'}).unref()" "${u}" gateway --port ${a} >nul 2>&1`,`  "${g}" -e "(async()=>{for(let i=0;i<25;i++){try{const r=await fetch('${i}',{redirect:'error',signal:AbortSignal.timeout(400)});if(r.ok)process.exit(0)}catch{}await new Promise(r=>setTimeout(r,200))}process.exit(1)})()" >nul 2>&1`,")"]:[],f=o?m&&["@echo off",`REM ${d}`,"setlocal DisableDelayedExpansion",...Object.entries(c).map(([w,k])=>`set "${w}=${k}"`),`if not exist "${m}" (`,"  >&2 echo Antigravity executable not found. Run AMP sync again after installing it.","  exit /b 1",")",...p,`start "" "${m}"`]:[`# ${d}`,...Object.entries(c).map(([w,k])=>`export ${w}="${k}"`)],y=f?[...f,""].join(o?`\r
`:`
`):null,b=o&&m?[`' ${d}`,"Option Explicit","Dim sh, fs, env, exePath, nodePath, cliPath, cmdLine, i",'Set sh = CreateObject("WScript.Shell")','Set fs = CreateObject("Scripting.FileSystemObject")','Set env = sh.Environment("Process")',...Object.entries(c).map(([w,k])=>`env("${w}") = "${k}"`),`exePath = "${m}"`,"If Not fs.FileExists(exePath) Then WScript.Quit 1",...g&&u?[`nodePath = "${g}"`,`cliPath = "${u}"`,"If fs.FileExists(nodePath) And fs.FileExists(cliPath) Then",`  cmdLine = """" & nodePath & """ -e ""${l}"""`,"  If sh.Run(cmdLine, 0, True) <> 0 Then",`    sh.Run """" & nodePath & """ """ & cliPath & """ gateway --port ${a}", 0, False`,"    For i = 1 To 25","      WScript.Sleep 200","      If sh.Run(cmdLine, 0, True) = 0 Then Exit For","    Next","  End If","End If"]:[],'sh.Run """" & exePath & """", 1, False']:null,x=b?[...b,""].join(`\r
`):null,_=Y(n),v=s?Y(s):null,h=(w,k)=>w?.split(/\r?\n/).some(O=>O===`${k} ${d}`)===!0,S=h(_,o?"REM":"#"),E=s?h(v,"'"):!1;return{raw:_,text:y,rawVbs:v,vbsText:x,vbsFile:s,vbsInstalled:E,status:{installed:S,inSync:y!==null&&_===y&&(!x||v===x),envFile:n,launcherPath:n,...s?{silentLauncherPath:s}:{}}}}function Co(){let e="HKCU\\Environment";return{get(t){try{let n=Xe("reg.exe",["query",e,"/v",t],{encoding:"utf8",stdio:["ignore","pipe","ignore"],windowsHide:!0}).split(/\r?\n/).find(s=>new RegExp(`^\\s*${t}\\s+REG_(?:EXPAND_)?SZ\\s+`,"i").test(s));return n?n.replace(new RegExp(`^\\s*${t}\\s+REG_(?:EXPAND_)?SZ\\s+`,"i"),"").trim():null}catch{return null}},set(t,o){Xe("reg.exe",["add",e,"/v",t,"/t","REG_SZ","/d",o,"/f"],{stdio:"ignore",windowsHide:!0})},remove(t){try{Xe("reg.exe",["delete",e,"/v",t,"/f"],{stdio:"ignore",windowsHide:!0})}catch{}},broadcast(){try{Xe("powershell.exe",["-NoProfile","-NonInteractive","-Command",`Add-Type -Namespace Win32 -Name Native -MemberDefinition '[DllImport("user32.dll",SetLastError=true,CharSet=CharSet.Auto)] public static extern IntPtr SendMessageTimeout(IntPtr hWnd,uint Msg,UIntPtr wParam,string lParam,uint fuFlags,uint uTimeout,out UIntPtr lpdwResult);' -ErrorAction SilentlyContinue; $r=[UIntPtr]::Zero; [void][Win32.Native]::SendMessageTimeout([IntPtr]0xffff,0x1A,[UIntPtr]::Zero,'Environment',2,1000,[ref]$r)`],{stdio:"ignore",windowsHide:!0,timeout:4e3})}catch{}}}}function Tt(e){return e.startupDir?H.resolve(e.startupDir):process.env.APPDATA?H.win32.join(process.env.APPDATA,"Microsoft","Windows","Start Menu","Programs","Startup"):""}function Mo(e,t){return t?e.persistEnv!==void 0?!!e.persistEnv:e.envStore||e.startupDir?!0:!e.geminiHome&&!e.launcherPath&&!e.platform:!1}function Po(e){let t=Y(e);if(!t)return null;try{let o=JSON.parse(t);return o?.managedBy==="antigravity-multi-provider"?o:null}catch{return null}}var Hn=(e,t={})=>{let o=It(e,t),n=(t.platform||process.platform)==="win32",s=H.join(t.geminiHome||ke(),"amp-user-env.json"),r=Po(s),a=n?Tt(t):"",i=a?H.join(a,Ct):"",l=i?Y(i):null,c=!!(l&&l.includes("Generated by antigravity-multi-provider"));return{...o.status,persistentEnv:{enabled:!!r,gatewayUrl:r?.gatewayUrl||"",inSync:!!(r&&r.gatewayUrl===ye(e,t))},startupGateway:{installed:c,path:i||""}}};function qn(e,t={}){let{raw:o,text:n,rawVbs:s,vbsText:r,vbsFile:a,vbsInstalled:i,status:l}=It(e,t);if(o!==null&&!l.installed)throw new Error("Launcher path already contains a file not managed by AMP.");if(s!==null&&!i)throw new Error("Silent launcher path already contains a file not managed by AMP.");if(n===null)throw new Error("Antigravity executable not found at a safe absolute installation path.");let c=he(l.envFile,o,n),d=r!==null&&a?he(a,s,r):!1,m=(t.platform||process.platform)==="win32",g=ye(e,t),u=H.join(t.geminiHome||ke(),"amp-user-env.json"),p=!1,f=!1,y=!1,b=!1,x=m?Tt(t):"",_=x?H.join(x,Ct):"";if(Mo(t,m)){let v=t.envStore||Co();for(let w of Et)v.get(w)!==g&&(v.set(w,g),p=!0);let h=JSON.stringify({managedBy:"antigravity-multi-provider",gatewayUrl:g,vars:Et},null,2)+`
`;he(u,Y(u),h)&&(p=!0),p&&typeof v.broadcast=="function"&&v.broadcast(),y=!0;let S=!!t.useExternalRouter,E=_?Y(_):null,A=!!(E&&E.includes("Generated by antigravity-multi-provider"));if(S)A&&_&&(V.unlinkSync(_),f=!0),b=!1;else if(_){let w=Eo(t),k=Ao(t),O=fe(`http://127.0.0.1:${e?.gatewayPort||18349}`).split(":").at(-1);if(w&&k){let $=`fetch('${`http://127.0.0.1:${O}/healthz`}',{redirect:'error',signal:AbortSignal.timeout(800)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))`,q=["' Generated by antigravity-multi-provider","Option Explicit","Dim sh, fs, nodePath, cliPath, cmdLine",'Set sh = CreateObject("WScript.Shell")','Set fs = CreateObject("Scripting.FileSystemObject")',`nodePath = "${w}"`,`cliPath = "${k}"`,"If fs.FileExists(nodePath) And fs.FileExists(cliPath) Then",`  cmdLine = """" & nodePath & """ -e ""${$}"""`,"  If sh.Run(cmdLine, 0, True) <> 0 Then",`    sh.Run """" & nodePath & """ """ & cliPath & """ gateway --port ${O}", 0, False`,"  End If","End If",""].join(`\r
`);if(E!==null&&!A)throw new Error("Startup gateway path already contains a file not managed by AMP.");f=he(_,E,q),b=!0}}}return{...l,installed:!0,inSync:!0,ok:!0,persistentEnv:{enabled:y,gatewayUrl:y?g:"",inSync:y},startupGateway:{installed:b,path:_||""},settingsChanged:c||d||p||f}}function Wn(e,t={}){let{status:o,vbsFile:n,vbsInstalled:s}=It(e,t);o.installed&&V.unlinkSync(o.envFile),s&&n&&V.unlinkSync(n);let r=(t.platform||process.platform)==="win32",a=H.join(t.geminiHome||ke(),"amp-user-env.json"),i=Po(a),l=r?Tt(t):"",c=l?H.join(l,Ct):"",d=c?Y(c):null,m=!!(d&&d.includes("Generated by antigravity-multi-provider")),g=!1,u=!1;if(r&&i&&(Mo(t,r)||t.envStore)){let p=t.envStore||Co();for(let f of Et){let y=p.get(f);y&&y===i.gatewayUrl&&(p.remove(f),g=!0)}try{V.unlinkSync(a),g=!0}catch{}g&&typeof p.broadcast=="function"&&p.broadcast()}return r&&m&&c&&(V.unlinkSync(c),u=!0),{...o,installed:!1,inSync:!1,ok:!0,persistentEnv:{enabled:!1,gatewayUrl:"",inSync:!1},startupGateway:{installed:!1,path:c||""},settingsChanged:o.installed||s||g||u}}function Ot(e,t,o,n,s){let r={...t,settingsPath:void 0},a=(d,m)=>{try{return d(e,m)}catch(g){return{ok:!1,error:g.message,settingsChanged:!1}}},i=a(o,t),l=a(n,r),c=a(s,r);return{...i,ok:i.ok!==!1&&l.ok!==!1&&c.ok!==!1,cli:i,ide:l,desktop:c,settingsChanged:!!(i.settingsChanged||l.settingsChanged||c.settingsChanged)}}var Qe=(e,t={})=>Ot(e,t,Pt,Gn,qn),Ze=(e,t={})=>Ot(e,t,Bn,Fn,Wn),je=(e,t={})=>Ot(e,t,jn,Dn,Hn);import zn from"node:http";import Vn from"node:https";import be from"node:crypto";var Rt=class{#e=new Map;constructor({threshold:t=3,cooldownMs:o=3e4,now:n=Date.now}={}){this.threshold=t,this.cooldownMs=o,this.now=n}acquire(t){let o=this.#e.get(t)||{failures:0,openedAt:null,probe:!1,generation:0,lastStatus:503};if(o.openedAt!==null){if(o.probe||this.now()-o.openedAt<this.cooldownMs)return null;o.probe=!0}this.#e.set(t,o);let n=o.generation,s=!1;return r=>{s||n!==o.generation||(s=!0,r===429||r>=500&&r<600?(o.lastStatus=r,(++o.failures>=this.threshold||o.probe)&&(o.openedAt=this.now(),o.generation++)):(o.failures=0,o.probe&&o.generation++,o.openedAt=null),o.probe=!1)}}lastStatus(t){return this.#e.get(t)?.lastStatus||503}};function Lo(e){let t=e?.generateContentRequest||e?.generate_content_request||e?.request||e,o=t?.contents||t?.messages||t?.input||[];return[...et(t?.systemInstruction?.parts||t?.system_instruction?.parts),...et(t?.system),...Array.isArray(o)?o.flatMap(n=>{let s=n?.parts||n?.content;return typeof s=="string"?[{text:s}]:Array.isArray(s)?s:n?.type?[n]:[]}):[]]}function et(e){return Array.isArray(e)?e:[]}function Io(e){return Lo(e).some(t=>t&&(t.inlineData||t.inline_data||t.fileData||t.file_data||t.image_url||t.image||["image","image_url","input_image","video","video_url","input_video","file","input_file","document","input_audio","audio"].includes(t.type)))}function ot(e){let t=e?.generateContentRequest||e?.generate_content_request||e?.request||e;return Math.ceil(Buffer.byteLength(JSON.stringify({contents:t?.contents??t?.messages??t?.input??t?.prompt,system:t?.systemInstruction??t?.system_instruction??t?.system??t?.instructions,tools:t?.tools??t?.functionDeclarations??t?.function_declarations}))/4)}function Jn(e,t){let o=e?.generateContentRequest||e?.generate_content_request||e?.request||e,n=o?.contents||o?.messages||o?.input,s=c=>Array.isArray(c)?c.length>0:!!c;if([o?.tools,o?.functionDeclarations,o?.function_declarations,o?.functions].some(s)||Io(e)||ot(e)>4e3||Array.isArray(n)&&n.some(c=>s(c?.tool_calls)||c?.role==="tool")||Lo(e).some(c=>c?.functionCall||c?.functionResponse||c?.function_call||c?.function_response))return!1;let r=et(n).filter(c=>c?.role==="user").at(-1),a=r?r.parts??r.content:typeof n=="string"?n:n===void 0?o?.prompt:void 0,i=[t,e?.model,o?.model,e?.tier,e?.metadata?.tier,e?.metadata?.requestType];return e?.metadata?.utility===!0||i.some(c=>typeof c=="string"&&/\bflash[-_]lite\b/i.test(c))?!0:[...i,...typeof a=="string"?[a]:et(a).filter(c=>!c?.role&&!c?.thought).map(c=>c?.text)].some(c=>typeof c=="string"&&(/^\s*\/compact(?:\s|$)/i.test(c)||/^\s*(?:(?:please\s+)?(?:generate|create|write|provide|suggest)\s+(?:only\s+)?(?:a\s+)?(?:short\s+|brief\s+|concise\s+)?(?:conversation\s+|chat\s+|session\s+)?title\b|title[-_ ]generation\b|you are a title generator\b)/i.test(c)))}function To(e,{enabled:t=!0,skipCache:o=!1}={}){if(!t||o)return e;let n=structuredClone(e);typeof n.system=="string"&&n.system&&(n.system=[{type:"text",text:n.system}]);let s=n.messages||[],r=s.filter(c=>c.role==="user").slice(-2);for(let c of r)typeof c.content=="string"&&c.content&&(c.content=[{type:"text",text:c.content}]);let a=[n.system?.at?.(-1),n.tools?.at(-1),...r.map(c=>c.content?.at?.(-1))],l=4-[n,...Array.isArray(n.system)?n.system:[],...n.tools||[],...s.flatMap(c=>Array.isArray(c.content)?c.content:[])].filter(c=>c?.cache_control).length;for(let c of a)l>0&&c&&typeof c=="object"&&!c.cache_control&&(c.cache_control={type:"ephemeral"},l--);return n}var tt=class{constructor({circuitBreaker:t=new Rt}={}){this.circuitBreaker=t}route(t,o,n){let s=Re(t,o),r=t.routing?.backgroundModel&&Jn(n,o);return r&&(s=Re(t,t.routing.backgroundModel)),(s.modelMeta.supportsImages===!1||s.modelMeta.supportsImages!==!0&&!/(?:gemini|claude|gpt-4o|gpt-[56]|vision|[/-]vl\b)/i.test(s.modelId))&&t.routing?.multimodalModel&&Io(n)&&(s=Re(t,t.routing.multimodalModel)),{target:s,effort:r?"minimal":s.effort,skipCache:!!r}}};var rt="c2tpcF90aG91Z2h0X3NpZ25hdHVyZV92YWxpZGF0b3I=";function Oo(e){return typeof e=="string"&&/^(?:amp-|agy-openai-reasoning-v1:|agy-anthropic-sig-v1:|agy-raw-sig-v1:)/.test(e)}var nt=class{#e=new Map;#t=0;#o=0;constructor({maxEntries:t=500,ttlMs:o=18e5,now:n=Date.now}={}){this.maxEntries=Number.isSafeInteger(t)&&t>0?t:500,this.ttlMs=Number.isFinite(o)&&o>0?o:18e5,this.now=n}set(t,o){for(this.prune(),this.#e.delete(t),this.#e.set(t,{value:o,expires:this.now()+this.ttlMs});this.#e.size>this.maxEntries;)this.#e.delete(this.#e.keys().next().value);return this}get(t){let o=this.#e.get(t);if(this.#e.delete(t),!o||o.expires<=this.now()){this.#o++;return}return this.#e.set(t,o),this.#t++,o.value}delete(t){return this.#e.delete(t)}prune(){let t=this.#e.size,o=this.now();for(let[n,s]of this.#e)s.expires<=o&&this.#e.delete(n);return t-this.#e.size}stats(){return this.prune(),{size:this.#e.size,maxEntries:this.maxEntries,ttlMs:this.ttlMs,hits:this.#t,misses:this.#o}}};var Nt=new Map;function it(e,{method:t="GET",headers:o={},body:n=null,timeoutMs:s=45e3,signal:r,onEvent:a}={}){return new Promise((i,l)=>{let c;try{c=new URL(e)}catch(p){return l(new Error(`Invalid upstream URL "${e}": ${p.message}`))}let d=c.protocol==="https:"?Vn:zn,m=n==null?null:Buffer.isBuffer(n)?n:Buffer.from(typeof n=="string"?n:JSON.stringify(n),"utf8"),g={...o};m&&!g["Content-Length"]&&!g["content-length"]&&(g["Content-Length"]=String(m.length));let u=d.request(c,{method:t,headers:g,timeout:s,signal:r},p=>{if(a&&p.statusCode>=200&&p.statusCode<300&&/^text\/event-stream\b/i.test(p.headers["content-type"]||""))return Yn(p,a).then(b=>i({status:p.statusCode,headers:p.headers,data:b}),l);let f=[],y=0;p.on("error",l),p.on("data",b=>{if(y+=b.length,y>32*1024*1024)return p.destroy(new Error("Provider response exceeds limit"));f.push(b)}),p.on("end",()=>{let b=Buffer.concat(f).toString("utf8"),x=null;try{x=b?JSON.parse(b):null}catch{x=null}i({status:p.statusCode||200,headers:p.headers,data:x,rawText:b})})});u.on("error",l),u.on("timeout",()=>u.destroy(new Error(`Request timed out after ${s}ms`))),m&&m.length>0&&u.write(m),u.end()})}async function Yn(e,t){e.setEncoding("utf8");let o="",n=0,s=async r=>{let a=r.split(/\r?\n/).filter(l=>l.startsWith("data:")).map(l=>l.slice(5).trimStart()).join(`
`);if(!a||a==="[DONE]")return;let i=JSON.parse(a);if(!Ce(i))throw new Error("Invalid provider stream event.");if(i?.error||i?.type==="error")throw new Error("Provider returned a streaming error.");await t(i)};for await(let r of e){if(n+=Buffer.byteLength(r),n>32*1024*1024)throw new Error("Provider response exceeds limit");o+=r;let a;for(;a=/\r?\n\r?\n/.exec(o);)await s(o.slice(0,a.index)),o=o.slice(a.index+a[0].length)}return o.trim()&&await s(o),t.result()}function Ro(e,t,o,n){let s=new Map,r=new Map,a={},i={},l=!1,c=!1,d=new Set,m=async(u,p)=>{let f=l&&!d.has(u)?`
`:"";d.add(u),l=!0,await t({index:0,text:f+p,usage:i})},g=async u=>{let p=await o?.(e,u);if(e==="openai"){a.id=u.id||a.id,a.model=u.model||a.model,u.usage&&(i=u.usage);for(let[f,y]of F(u.choices).entries()){let b=y.index??f,x=s.get(b)||{index:b,message:{role:"assistant",content:"",reasoning_content:""},calls:new Map};s.set(b,x);let _=y.delta||y.message||{};typeof _.content=="string"&&_.content&&(x.message.content+=_.content,p||await t({index:b,text:_.content,usage:i})),x.message.reasoning_content+=_.reasoning_content||"";for(let v of F(_.tool_calls)){let h=v.index??0,S=x.calls.get(h)||De("","","");S.id||=v.id,S.function.name+=v.function?.name||"",S.function.arguments+=v.function?.arguments||"",x.calls.set(h,S),!p&&n&&S.id&&S.function.name&&await n({index:b,usage:i,id:S.id,...S.function})}x.finish_reason=y.finish_reason||x.finish_reason}return}if(u.type==="message_start")a=u.message||{},i={...a.usage};else if(u.type==="content_block_start"){let f=u.content_block;if(!f)return;r.set(u.index,{...f}),!p&&f.type==="text"&&f.text&&await m(u.index,f.text),!p&&f.type==="tool_use"&&await n?.({index:0,usage:i,id:f.id,name:f.name,arguments:""})}else if(u.type==="content_block_delta"){let f=r.get(u.index);if(!f)return;let y=u.delta;y?.type==="text_delta"&&y.text?(f.text=(f.text||"")+y.text,p||await m(u.index,y.text)):y?.type==="input_json_delta"?(f.partial=(f.partial||"")+y.partial_json,p||await n?.({index:0,usage:i,id:f.id,name:f.name,arguments:f.partial})):y?.type==="thinking_delta"&&(f.thinking=(f.thinking||"")+y.thinking)}else u.type==="message_delta"?(a.stop_reason=u.delta?.stop_reason,i={...i,...u.usage}):u.type==="message_stop"&&(c=!0)};return g.result=()=>{if(e==="anthropic"){if(!c||!a.stop_reason)throw Object.assign(new Error("Truncated Anthropic stream: missing message_stop or stop reason."),{code:"AMP_TRUNCATED_MESSAGES_STREAM"});return{...a,usage:i,content:[...r.values()].map(({partial:u,...p})=>u!==void 0?{...p,input:Ce(u)}:p)}}if(!s.size||[...s.values()].some(u=>!u.finish_reason))throw new Error("Incomplete OpenAI stream.");return{...a,object:"chat.completion",usage:i,choices:[...s.values()].map(({calls:u,...p})=>(u.size&&(p.message.tool_calls=[...u.values()]),p))}},g}var F=e=>Array.isArray(e)?e:[],Uo={type:"object",properties:{}};function Ce(e){try{let t=typeof e=="string"?JSON.parse(e):e;return t&&typeof t=="object"&&!Array.isArray(t)?t:null}catch{return null}}function lt(e,t,o){return{type:"function",function:{name:e,...t?{description:t}:{},parameters:o||Uo}}}function De(e,t,o){return{id:e,type:"function",function:{name:t,arguments:typeof o=="string"?o:JSON.stringify(o??{})}}}function at(e){return{type:"image_url",image_url:{url:e}}}function Xn(e){return e?.type==="url"&&e.url?at(e.url):e?.type==="base64"&&e.data?at(`data:${e.media_type};base64,${e.data}`):null}function No(e){return typeof e=="string"?e?[{type:"text",text:e}]:[]:F(e).flatMap(t=>{if(t?.type==="text"&&t.text)return[{type:"text",text:t.text}];if(t?.type==="image_url"){let o=t.image_url?.url||t.image_url,n=typeof o=="string"&&o.match(/^data:(image\/[^;,]+);base64,(.+)$/s);if(n)return[{type:"image",source:{type:"base64",media_type:n[1],data:n[2]}}];if(typeof o=="string"&&/^https?:\/\//i.test(o))return[{type:"image",source:{type:"url",url:o}}];throw new Error("Anthropic requires an inline image or HTTP(S) image URL.")}if(t?.type==="file"){if(t.file?.file_data&&/^data:application\/pdf;base64,/i.test(t.file.file_data))return[{type:"document",source:{type:"base64",media_type:"application/pdf",data:t.file.file_data.split(",")[1]}}];if(/^https?:\/\//i.test(t.file?.file_url||""))return[{type:"document",source:{type:"url",url:t.file.file_url}}];throw new Error("Anthropic requires an inline PDF or HTTP(S) document URL.")}if(t?.type==="video_url"||t?.type==="input_audio")throw new Error("This Anthropic adapter cannot translate video or audio.");return[]})}function $t(e){return e.every(t=>t.type==="text")?e.map(t=>t.text).join(`
`):e}function Me(e={}){e||={};let t=Number(e.cached_tokens??e.cache_read_input_tokens??e.prompt_tokens_details?.cached_tokens??e.input_tokens_details?.cached_tokens)||0,o=Number(e.prompt_tokens??(Number(e.input_tokens)||0)+(Number(e.cache_read_input_tokens)||0)+(Number(e.cache_creation_input_tokens)||0))||0,n=Number(e.completion_tokens??e.output_tokens)||0;return{...e,prompt_tokens:o,completion_tokens:n,cached_tokens:t,total_tokens:Number(e.total_tokens)||o+n}}function $o(e){let t=e.inlineData||e.inline_data,o=e.fileData||e.file_data;if(!t&&!o)return null;let n=(t||o).mimeType||(t||o).mime_type||"",s=t?`data:${n};base64,${t.data}`:o.fileUri||o.file_uri;if(!s)throw new Error("Media part is missing its data or URI.");return/^image\//i.test(n)?at(s):/^video\//i.test(n)?{type:"video_url",video_url:{url:s}}:t&&/^audio\/(?:mpeg|mp3|wav)$/i.test(n)?{type:"input_audio",input_audio:{data:t.data,format:/wav$/i.test(n)?"wav":"mp3"}}:{type:"file",file:t?{file_data:s,filename:n==="application/pdf"?"input.pdf":"input"}:{file_url:s}}}function st(e){return Array.isArray(e)?e.map(st):!e||typeof e!="object"?e:Object.fromEntries(Object.entries(e).map(([t,o])=>[t,t==="type"&&typeof o=="string"&&/^(?:OBJECT|ARRAY|STRING|NUMBER|INTEGER|BOOLEAN|NULL)$/.test(o)?o.toLowerCase():t==="properties"&&o&&typeof o=="object"?Object.fromEntries(Object.entries(o).map(([n,s])=>[n,st(s)])):st(o)]))}function Qn(e){let t=e.response,o=F(e.parts),n=[],s=[];for(let a of o){if(!a||typeof a!="object")continue;if(typeof a.text=="string"){n.push(a.text);continue}let i=$o(a);if(i){s.push(i);continue}try{n.push(JSON.stringify(a))}catch{n.push(String(a))}}let r;return t!=null?typeof t=="string"?r=[t,...n].filter(Boolean).join(`
`):typeof t=="object"&&!Array.isArray(t)&&Object.keys(t).length===0&&n.length>0?r=n.join(`
`):n.length>0?r=typeof t=="object"&&!Array.isArray(t)?JSON.stringify({...t,partsText:n.join(`
`)}):JSON.stringify({response:t,partsText:n.join(`
`)}):r=JSON.stringify(t):n.length>0?r=n.join(`
`):e.output!==void 0?r=typeof e.output=="string"?e.output:JSON.stringify(e.output):e.result!==void 0?r=typeof e.result=="string"?e.result:JSON.stringify(e.result):s.length>0?r="[Tool returned media attachment]":r="{}",{text:r||"{}",media:s}}function Bo(e,{replayCache:t,replayScope:o=""}={}){let n=[],s=e?.systemInstruction||e?.system_instruction,r=F(s?.parts).map(f=>f?.text).filter(f=>typeof f=="string").join(`
`);r&&n.push({role:"system",content:r});let a=[],i=null,l=()=>{if(!a.length)return;let f=i||n.at(-1),y=a.filter(b=>b.result);if(f){y.length?f.tool_calls=y.map(x=>x.chat):delete f.tool_calls;let b=a.filter(x=>!x.result).map(x=>`[Earlier tool call ${x.chat.function.name}]`).join(`
`);b&&(f.content=`${f.content||""}
${b}`.trimStart())}n.push(...y.map(b=>b.result)),a=[],i=null};for(let f of F(e?.contents)){let y=f.role==="model"?"assistant":"user",b=[],x=[],_=[],v=[];for(let h of F(f.parts)){if(!h||typeof h!="object")continue;let S=h.functionCall||h.function_call,E=h.functionResponse||h.function_response;if(S?.name&&y==="assistant"){let A=typeof S.id=="string"&&S.id.length<=100&&t?.get(`${o}:${S.id}`),w=A?.name===S.name?A.upstreamId:S.id||`call_${be.randomUUID().replace(/-/g,"")}`;x.push({chat:De(w,S.name,S.args),externalId:S.id})}else if(E&&typeof E=="object")v.push(E);else if(typeof h.text=="string"&&!h.thought)b.push({type:"text",text:h.text});else{let A=$o(h);A&&b.push(A)}}if(!(!b.length&&!x.length&&!v.length)){if(v.length){for(let h of v){let S=-1;h.id&&(S=a.findIndex(w=>!w.result&&(w.externalId===h.id||w.chat.id===h.id)&&(!h.name||w.chat.function.name===h.name))),S<0&&h.name&&(S=a.findIndex(w=>!w.result&&w.chat.function.name===h.name&&(!h.id||!w.externalId||h.id===w.externalId||h.id===w.chat.id))),S<0&&h.name&&(S=a.findIndex(w=>!w.result&&w.chat.function.name===h.name)),S<0&&!h.name&&(S=a.findIndex(w=>!w.result));let{text:E,media:A}=Qn(h);S>=0?a[S].result={role:"tool",tool_call_id:a[S].chat.id,content:E}:_.push({type:"text",text:`[Earlier tool result ${h.name||h.id||"tool"}] ${E}`}),b.push(...A)}if(b.length===0&&_.length===0&&x.length===0&&a.some(h=>!h.result))continue;l()}else l();if(b.length||x.length||_.length){let h={role:y,content:$t([...b,..._])||(x.length?null:""),...x.length?{tool_calls:x.map(S=>S.chat)}:{}};n.push(h),x.length&&(a=x,i=h)}}}l();let c=[...F(e?.tools).flatMap(f=>F(f?.functionDeclarations||f?.function_declarations)),...F(e?.functionDeclarations||e?.function_declarations)].filter(f=>f?.name).map(f=>lt(f.name,f.description,f.parametersJsonSchema||f.parameters_json_schema||st(f.parameters))),d=e?.toolConfig?.functionCallingConfig||e?.tool_config?.function_calling_config,m=String(d?.mode||"").toUpperCase(),g=F(d?.allowedFunctionNames||d?.allowed_function_names),u=m==="ANY"||m==="VALIDATED"?m==="ANY"?"required":"auto":m==="NONE"?"none":"auto",p=e?.generationConfig||e?.generation_config||{};return{messages:n,tools:(m==="ANY"||m==="VALIDATED")&&g.length?c.filter(f=>g.includes(f.function.name)):c,toolChoice:u,maxTokens:Number(p.maxOutputTokens??p.max_output_tokens)||4096,temperature:p.temperature,effort:String(p.thinkingConfig?.thinkingLevel||p.thinking_config?.thinking_level||"").toLowerCase()}}function jo(e,t,{replayCache:o,replayScope:n="",estimatedPromptTokens:s=0}={}){let r=Me(e?.usage),a=Number(s)>0?Math.round(Number(s)):0,i=r.prompt_tokens<=0||a>=4096&&r.prompt_tokens<Math.floor(a*.5)?a:r.prompt_tokens,l=r.completion_tokens,c=i===r.prompt_tokens?r.total_tokens:i+l;return{candidates:F(e?.choices).map((d,m)=>{let g=[],u=d.message||{};typeof u.content=="string"&&u.content&&g.push({text:u.content});for(let p of F(u.tool_calls)){let f=Ce(p?.function?.arguments);if(!p?.function?.name||!f)continue;let y=p.id;if(o&&typeof y=="string"&&y.length<=512){let b=`amp-${be.randomUUID()}`;o.set(`${n}:${b}`,{upstreamId:y,name:p.function.name}),y=b}g.push({functionCall:{...y?{id:y}:{},name:p.function.name,args:f},thoughtSignature:rt})}return g.length||g.push({text:""}),{index:d.index??m,content:{role:"model",parts:g},finishReason:d.finish_reason==="length"?"MAX_TOKENS":d.finish_reason==="content_filter"?"SAFETY":"STOP"}}),usageMetadata:{promptTokenCount:i,candidatesTokenCount:l,totalTokenCount:c,cachedContentTokenCount:r.cached_tokens},modelVersion:t}}function Ut(e,t={}){let o={Accept:"application/json",...t},n=String(e?.apiKey||"").trim();return n&&(o.Authorization=`Bearer ${n}`,o["x-api-key"]=n),o}function Zn(e){let t=String(e?.protocol||"auto").toLowerCase();if(t==="openai"||t==="anthropic")return t;let o=String(e?.baseUrl||"").toLowerCase();return Nt.has(o)?Nt.get(o):o.includes("api.anthropic.com")||o.endsWith("/anthropic")?"anthropic":"openai"}function Bt(e){return typeof e=="string"?e:Array.isArray(e)?e.map(t=>typeof t=="string"?t:typeof t?.text=="string"?t.text:"").filter(Boolean).join(`
`):""}function Do(e,t){let o=[];typeof e?.instructions=="string"&&e.instructions.trim()&&o.push({role:"system",content:e.instructions.trim()});let n=e?.input;if(typeof n=="string")o.push({role:"user",content:n});else if(Array.isArray(n)){for(let r of n)if(r){if(r.type==="function_call"&&r.name){let a=De(r.call_id||r.id||`call_${be.randomUUID()}`,r.name,r.arguments),i=o.at(-1);i?.role==="assistant"&&i.tool_calls?i.tool_calls.push(a):o.push({role:"assistant",content:null,tool_calls:[a]})}else if(r.type==="function_call_output"&&r.call_id)o.push({role:"tool",tool_call_id:r.call_id,content:typeof r.output=="string"?r.output:JSON.stringify(r.output??{})});else if(r.role){let a=Array.isArray(r.content)?$t(r.content.flatMap(i=>i?.type==="input_image"&&i.image_url?[at(i.image_url)]:typeof i?.text=="string"?[{type:"text",text:i.text}]:typeof i=="string"?[{type:"text",text:i}]:[])):Bt(r.content);o.push({role:r.role==="developer"?"system":r.role,content:a})}}}o.length===0&&o.push({role:"user",content:""});let s={model:t,messages:o,stream:!!e?.stream,tools:F(e?.tools).filter(r=>r?.type==="function"&&r.name).map(r=>lt(r.name,r.description,r.parameters)),tool_choice:e?.tool_choice?.type==="function"?{type:"function",function:{name:e.tool_choice.name}}:e?.tool_choice};if(Number(e?.max_output_tokens)>0&&(s.max_tokens=Number(e.max_output_tokens)),typeof e?.temperature=="number"&&(s.temperature=e.temperature),e?.reasoning?.effort){let r=String(e.reasoning.effort).toLowerCase();s.reasoning_effort=r}return s}function Go(e,t){let o=[];if(typeof e?.system=="string"&&e.system.trim())o.push({role:"system",content:e.system.trim()});else if(Array.isArray(e?.system)){let n=Bt(e.system).trim();n&&o.push({role:"system",content:n})}for(let n of F(e?.messages)){if(!n||!n.role)continue;let s=n.role==="assistant"?"assistant":"user";if(typeof n.content=="string"){o.push({role:s,content:n.content});continue}let r=[],a=[];for(let i of F(n.content)){if(i?.type==="text"&&r.push({type:"text",text:i.text}),i?.type==="image"){let l=Xn(i.source);l&&r.push(l)}if(i?.type==="tool_use"&&a.push(De(i.id,i.name,i.input)),i?.type==="tool_result"){let l=typeof i.content=="string"?i.content:JSON.stringify(i.content??"");o.push({role:"tool",tool_call_id:i.tool_use_id,content:l})}}(r.length||a.length)&&o.push({role:s,content:$t(r)||null,...a.length?{tool_calls:a}:{}})}return o.length===0&&o.push({role:"user",content:""}),{model:t,messages:o,max_tokens:Number(e?.max_tokens)>0?Number(e.max_tokens):4096,temperature:e?.temperature,reasoning_effort:e?.output_config?.effort||"",tools:F(e?.tools).filter(n=>n?.name).map(n=>lt(n.name,n.description,n.input_schema)),tool_choice:{auto:"auto",any:"required",none:"none",tool:{type:"function",function:{name:e?.tool_choice?.name}}}[e?.tool_choice?.type]}}function er(e,t,o){let n=[],s=[];for(let i of e?.messages||[]){if(!i||!i.role)continue;if(i.role==="system"||i.role==="developer"){let d=Bt(i.content).trim();d&&n.push(d);continue}let l=i.role==="assistant"?"assistant":"user",c=i.role==="tool"?[{type:"tool_result",tool_use_id:i.tool_call_id,content:typeof i.content=="string"?i.content:No(i.content)}]:No(i.content);for(let d of F(i.tool_calls)){let m=Ce(d?.function?.arguments);m&&d.id&&d.function.name&&c.push({type:"tool_use",id:d.id,name:d.function.name,input:m})}c.length&&(s.at(-1)?.role===l?s.at(-1).content.push(...c):s.push({role:l,content:c}))}for(let i=0;i<s.length;i++){let l=s[i];if(l.role==="assistant"){let c=new Set(F(s[i+1]?.content).filter(d=>d.type==="tool_result").map(d=>d.tool_use_id));l.content=l.content.map(d=>d.type==="tool_use"&&!c.has(d.id)?{type:"text",text:`[Earlier tool call ${d.name}]`}:d)}else{let c=new Set(F(s[i-1]?.content).filter(m=>m.type==="tool_use").map(m=>m.id)),d=l.content.filter(m=>m.type==="tool_result"&&c.has(m.tool_use_id));l.content=[...d,...l.content.filter(m=>!d.includes(m)).map(m=>m.type==="tool_result"?{type:"text",text:`[Earlier tool result] ${typeof m.content=="string"?m.content:JSON.stringify(m.content)}`}:m)]}}s.length===0&&s.push({role:"user",content:"Hello"});let r={model:t,max_tokens:Number(e?.max_tokens)>0?Number(e.max_tokens):4096,messages:s,stream:!!e?.stream};if(n.length>0&&(r.system=n.join(`

`)),typeof e?.temperature=="number"&&(r.temperature=e.temperature),e?.reasoning_effort){let i=String(e.reasoning_effort).toLowerCase();r.output_config={effort:{minimal:"low",xhigh:"max"}[i]||i}}let a=F(e?.tools).filter(i=>i?.function?.name);if(a.length){r.tools=a.map(({function:l})=>({name:l.name,...l.description?{description:l.description}:{},input_schema:l.parameters||Uo}));let i=e.tool_choice;typeof i=="string"&&["auto","required","none"].includes(i)?r.tool_choice={type:i==="required"?"any":i}:i?.function?.name&&(r.tool_choice={type:"tool",name:i.function.name})}return To(r,o)}function tr(e,t){let o=Array.isArray(e?.content)?e.content:[],n=[],s=[];for(let i of o)i&&(i.type==="text"&&typeof i.text=="string"&&i.text?n.push(i.text):i.type==="thinking"&&typeof i.thinking=="string"&&s.push(i.thinking));let r={role:"assistant",content:n.join(`
`)};s.length>0&&(r.reasoning_content=s.join(`
`));let a=o.filter(i=>i?.type==="tool_use"&&i.name&&Ce(i.input)).map(i=>De(i.id,i.name,i.input));return a.length&&(r.tool_calls=a,r.content||(r.content=null)),{id:e?.id?String(e.id).replace(/^msg_/,"chatcmpl-"):`chatcmpl-${be.randomBytes(8).toString("hex")}`,object:"chat.completion",created:Math.floor(Date.now()/1e3),model:t||e?.model||"external-model",choices:[{index:0,message:r,finish_reason:a.length?"tool_calls":e?.stop_reason==="max_tokens"?"length":"stop"}],usage:Me(e?.usage)}}function ct(e,t){let o=Array.isArray(e?.choices)?e.choices[0]:null,n=o?.message||{},s=[];n.reasoning_content&&s.push({type:"thinking",thinking:String(n.reasoning_content)}),n.content&&s.push({type:"text",text:n.content});for(let a of F(n.tool_calls)){let i=Ce(a?.function?.arguments);i&&a.function.name&&s.push({type:"tool_use",id:a.id,name:a.function.name,input:i})}let r=Me(e?.usage);return s.length||s.push({type:"text",text:""}),{id:`msg_${be.randomBytes(10).toString("hex")}`,type:"message",role:"assistant",model:t||e?.model||"external-model",content:s,stop_reason:s.some(a=>a.type==="tool_use")?"tool_use":o?.finish_reason==="length"?"max_tokens":"end_turn",stop_sequence:null,usage:{input_tokens:r.input_tokens??Math.max(0,r.prompt_tokens-r.cached_tokens),output_tokens:r.completion_tokens,cache_read_input_tokens:r.cached_tokens,...r.cache_creation_input_tokens!==void 0?{cache_creation_input_tokens:r.cache_creation_input_tokens}:{}}}}function dt(e,t){let o=`resp_${be.randomBytes(10).toString("hex")}`,n=`msg_${be.randomBytes(10).toString("hex")}`,r=(Array.isArray(e?.choices)?e.choices[0]:null)?.message||{},a=typeof r.content=="string"?r.content:"",{prompt_tokens:i,completion_tokens:l,cached_tokens:c,total_tokens:d}=Me(e?.usage),m=F(r.tool_calls).map(g=>({id:`fc_${be.randomUUID().replace(/-/g,"")}`,type:"function_call",status:"completed",call_id:g.id,name:g.function?.name,arguments:g.function?.arguments}));return{id:o,object:"response",created_at:Math.floor(Date.now()/1e3),status:"completed",model:t||e?.model||"external-model",output:[...a||!m.length?[{id:n,type:"message",status:"completed",role:"assistant",content:[{type:"output_text",text:a,annotations:[]}]}]:[],...m],output_text:a,usage:{input_tokens:i,output_tokens:l,total_tokens:d,input_tokens_details:{cached_tokens:c}}}}async function Fo(e,t=2e4){let o=Ut(e),n=$e(e.baseUrl,"/v1/models"),s=$e(e.baseUrl,"/v1beta/models"),[r,a]=await Promise.all([it(n,{method:"GET",headers:o,timeoutMs:t}).catch(i=>({status:0,data:null,error:i.message})),it(s,{method:"GET",headers:o,timeoutMs:8e3}).catch(()=>({status:0,data:null}))]);if((r.status<200||r.status>=300)&&(a.status<200||a.status>=300)){let i=r.data?.error?.message||r.error||r.rawText?.slice(0,200)||`HTTP ${r.status}`,l=e.apiKey?String(i).split(e.apiKey).join("[redacted]"):i;throw new Error(`Failed to fetch models from ${e.name||e.baseUrl}: ${l}`)}return{status:r.status||a.status||200,models:co(r.data,a.data,e)}}async function le(e,{model:t,providerId:o="",messages:n=null,prompt:s="",system:r="",effort:a="",maxTokens:i=4096,temperature:l=void 0,timeoutMs:c=9e4,tools:d=[],toolChoice:m,skipCache:g=!1,onDelta:u,onProviderEvent:p,onToolDelta:f,signal:y}={}){let{modelId:b,provider:x,effort:_}=Re(e,t,o),v=[];r&&v.push({role:"system",content:String(r)}),Array.isArray(n)&&n.length>0?v.push(...n):v.push({role:"user",content:String(s||"")});let h={model:b,messages:v,max_tokens:Number(i)>0?Number(i):4096};u&&(h.stream=!0),typeof l=="number"&&(h.temperature=l),(a||_)&&(h.reasoning_effort=String(a||_).toLowerCase()),d.length&&(h.tools=d,m&&(h.tool_choice=m));let S=Zn(x),E=Date.now(),A={max:"xhigh",xhigh:"high"},w=async(M=h.reasoning_effort,N=!0)=>{let L=$e(x.baseUrl,"/v1/chat/completions"),C={...h};M?C.reasoning_effort=M:delete C.reasoning_effort,u&&N&&(C.stream_options={include_usage:!0});let T=await it(L,{method:"POST",headers:Ut(x,{"Content-Type":"application/json",...u?{Accept:"text/event-stream, application/json"}:{}}),body:C,timeoutMs:c,signal:y,onEvent:u&&Ro("openai",u,p,f)}).catch(()=>({status:502,data:null,transportFailed:!0}));if(T.status===400){let W=String(T.data?.error?.message||T.rawText||"");if(C.stream_options&&/stream_options|include_usage/i.test(W))return w(M,!1);if(M){let Z=A[String(M).toLowerCase()]||"";return w(Z,N)}}return{res:T,protocolUsed:"openai"}},k=async()=>{let M=$e(x.baseUrl,"/v1/messages"),N=er(h,b,{enabled:e.routing?.promptCacheControl!==!1,skipCache:g});return{res:await it(M,{method:"POST",headers:Ut(x,{"Content-Type":"application/json","anthropic-version":"2023-06-01",...u?{Accept:"text/event-stream, application/json"}:{}}),body:N,timeoutMs:c,signal:y,onEvent:u&&Ro("anthropic",u,p,f)}).catch(C=>({status:502,data:null,transportFailed:!0,truncatedStream:C.code==="AMP_TRUNCATED_MESSAGES_STREAM"})),protocolUsed:"anthropic"}},O;S==="anthropic"?(O=await k(),(O.res.status===404||O.res.status===405||O.res.status===501)&&x.protocol==="auto"&&(O=await w())):(O=await w(),(O.res.status===404||O.res.status===405||O.res.status===501)&&x.protocol==="auto"&&(O=await k()));let K=Date.now()-E,{res:$,protocolUsed:q}=O,D=$.status>=200&&$.status<300,B=$.data,re=M=>!!(M&&typeof M=="object"&&!Array.isArray(M)),R=re(B)&&!B.error&&(q==="anthropic"?Array.isArray(B.content)&&B.content.length&&B.content.every(M=>re(M)&&typeof M.type=="string"&&(M.type!=="text"||typeof M.text=="string")&&(M.type!=="tool_use"||typeof M.id=="string"&&M.id.length>0&&typeof M.name=="string"&&M.name.length>0&&re(M.input))):Array.isArray(B.choices)&&B.choices.length&&B.choices.every(M=>{let N=re(M?.message)?M.message:null;if(!N)return!1;let L=N.tool_calls;return L!=null&&(!Array.isArray(L)||!L.every(C=>re(C)&&typeof C.function?.name=="string"&&C.function.name.length>0&&typeof C.function?.arguments=="string"))?!1:typeof N.content=="string"&&N.content.length>0||Array.isArray(L)&&L.length>0||typeof N.reasoning_content=="string"&&N.reasoning_content.length>0||typeof N.refusal=="string"&&N.refusal.length>0||(N.content===null||N.content==="")&&M.finish_reason==="content_filter"}));if(D&&R){x.protocol==="auto"&&Nt.set(x.baseUrl.toLowerCase(),q);let M=q==="anthropic"?tr($.data,b):{...$.data,usage:Me($.data.usage)},L=(Array.isArray(M.choices)?M.choices[0]:null)?.message||{},C=typeof L.content=="string"?L.content.trim():"",T=String(L.reasoning_content||L.reasoning||"").trim();return{ok:!0,status:$.status,model:b,providerId:x.id,providerName:x.name,protocol:q,latencyMs:K,text:C,thinking:T,chatCompletion:M,usage:{input_tokens:Number(M.usage?.prompt_tokens)||0,output_tokens:Number(M.usage?.completion_tokens)||0,cached_tokens:M.usage.cached_tokens,total_tokens:M.usage.total_tokens}}}let P=D?"Provider returned an invalid success response.":$.truncatedStream?"Truncated Anthropic stream: missing message_stop or stop reason.":$.transportFailed?"Provider request failed.":$.data?.error?.message||(typeof $.data?.error=="string"?$.data.error:"")||$.rawText?.slice(0,400)||`Upstream returned HTTP ${$.status}`,G=M=>e.providers.reduce((N,L)=>L?.apiKey?N.split(L.apiKey).join("[redacted]"):N,String(M));return{ok:!1,status:D?502:$.status||502,model:b,providerId:x.id,providerName:x.name,protocol:q,latencyMs:K,error:G(P),...$.truncatedStream?{truncatedStream:!0}:{}}}var jt=[{id:"ollama",name:"Ollama",port:11434},{id:"lm-studio",name:"LM Studio",port:1234},{id:"vllm",name:"vLLM",port:8e3},{id:"llama-cpp",name:"llama.cpp",port:8080},{id:"cliproxyapi",name:"CLIProxyAPI (CPA)",port:8317},{id:"litellm",name:"LiteLLM Proxy",port:4e3}].map(e=>({...e,baseUrl:`http://127.0.0.1:${e.port}/v1`,protocol:"openai"}));async function ut({timeoutMs:e=750,fetchImpl:t=globalThis.fetch}={}){return Promise.all(jt.map(async o=>{try{let n=await t(`${o.baseUrl}/models`,{signal:AbortSignal.timeout(e),redirect:"error",headers:{Accept:"application/json"}});if(n.status===401||n.status===403)return await n.body?.cancel(),{...o,detected:!0,requiresAuth:!0,status:n.status};if(n.ok){let s=await n.json();if(Array.isArray(s?.data)||Array.isArray(s?.models))return{...o,detected:!0,requiresAuth:!1,status:n.status}}else await n.body?.cancel();return{...o,detected:!1,status:n.status}}catch{return{...o,detected:!1,status:0}}}))}async function pt(e,t,{providerId:o="",timeoutMs:n=25e3}={}){let s="amp_echo",r="amp-tool-check",a=[lt(s,"Echo a supplied diagnostic string.",{type:"object",properties:{value:{type:"string"}},required:["value"],additionalProperties:!1})];try{let i=await le(e,{model:t,providerId:o,timeoutMs:n,maxTokens:256,skipCache:!0,tools:a,prompt:`Call ${s} with value "${r}". Do not answer with text.`}),l=F(i.chatCompletion?.choices?.[0]?.message?.tool_calls),c=i.ok&&l.some(d=>d?.type==="function"&&typeof d.id=="string"&&d.id&&d.function?.name===s&&Ce(d.function.arguments)?.value===r);return{ok:!!c,supported:!!c,model:i.model,providerId:i.providerId,protocol:i.protocol,status:i.status,latencyMs:i.latencyMs,...c?{}:{error:i.ok?"Model did not return the expected JSON tool call.":i.error}}}catch{return{ok:!1,supported:!1,error:"Tool probe could not reach a configured model."}}}import _r from"node:http";import or from"node:https";import{pipeline as nr}from"node:stream/promises";import{brotliDecompressSync as rr,gunzipSync as sr,inflateSync as ir}from"node:zlib";var Ko=["https://daily-cloudcode-pa.googleapis.com","https://cloudcode-pa.googleapis.com"],Ho=["https://aicode.googleapis.com"],Vo=32*1024*1024,ar=/:(generateContent|streamGenerateContent|countTokens)\/*$/,lr=new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0}),ee=e=>e&&typeof e=="object"&&!Array.isArray(e),qo=e=>Array.isArray(e)?e:[],Yo=["request","generateContentRequest","generate_content_request","body","payload"],Xo=[...Yo,"generationConfig","generation_config"],Qo=6,cr=["contents","systemInstruction","system_instruction","cachedContent","cached_content","generationConfig","generation_config","tools","toolConfig","tool_config"],dr=["text","functionCall","function_call","functionResponse","function_response","inlineData","inline_data","fileData","file_data","executableCode","executable_code","codeExecutionResult","code_execution_result"],Gt=e=>/^\/v1internal[:/]/.test(e),Zo=e=>/^\/(?:v1alpha[:/]|v1beta:|v1main[:/])/.test(e);function Wo(e,t){let o={maxOutputLength:Vo};switch(String(t||"").trim().toLowerCase()){case"gzip":return sr(e,o);case"br":return rr(e,o);case"deflate":return ir(e,o);case"":case"identity":return e;default:throw new Error("Unsupported content encoding")}}function*Ft(e,t=0){if(ee(e)){if(t>Qo)throw Object.assign(new Error("Generation envelope is too deeply nested"),{status:400});yield e;for(let o of Xo)yield*Ft(e[o],t+1)}}function ur(e,t){let o=!1;for(let n of Ft(e))for(let s of[n,n?.cachedContent,n?.cached_content])for(let r of[...qo(s?.contents),s?.systemInstruction,s?.system_instruction])for(let a of qo(r?.parts))if(!(!ee(a)||!dr.some(i=>Object.hasOwn(a,i))))for(let i of["thoughtSignature","thought_signature"])Oo(a[i])&&(Object.hasOwn(a,"functionCall")||Object.hasOwn(a,"function_call")?a[i]=rt:delete a[i],o=!0);if(o)return{body:Buffer.from(JSON.stringify(e)),modified:o,strippedEncoding:!!t}}function de(e,t,o,n){return Object.hasOwn(e,t)||(e[t]=o),n(e[t])?e[t]:void 0}function Kt(e){let t=se(e),o=new Set(t.providers.filter(n=>n.enabled&&n.baseUrl).map(n=>n.id));return t.customModels.filter(n=>n.enabled&&o.has(n.providerId))}var Dt={minimal:1,low:1,medium:2,high:3,xhigh:4,max:4},Jo={minimal:0,low:1,medium:2,high:3,xhigh:4,max:5};function pr(e,t){let o=Kt(t);if(!ee(e)||!o.length)return e;let n=de(e,"models",{},ee);if(!n)return e;let s=new Set(Object.values(n).map(d=>d?.model)),r=new Set(o.map(d=>`byom/${d.alias}`)),a=334,i=[];function l(d,m,g,u,p=d){if(Object.hasOwn(n,d))return d==="gemini-pro-orchestrator"&&ee(n[d])&&(n[d].modelUrl=`gemini-api://http://127.0.0.1:${t?.gatewayPort||18349}/models/${p}`),!1;for(;a<=365&&s.has(`MODEL_PLACEHOLDER_M${a}`);)a++;if(a>365)return!1;let f=m.reasoningType!=="none",y=m.supportsImages!==!1||!!t?.routing?.multimodalModel;return n[d]={model:`MODEL_PLACEHOLDER_M${a++}`,displayName:g,modelUrl:`gemini-api://http://127.0.0.1:${t?.gatewayPort||18349}/models/${p}`,maxTokens:m.autoCompactLimit>0?Math.min(m.contextWindow,m.autoCompactLimit):m.contextWindow,maxOutputTokens:m.maxOutputTokens,recommended:d!=="gemini-pro-orchestrator",supportsThinking:f,supportsThoughtCirculation:f,supportsImages:y,supportedMimeTypes:{"text/plain":!0,...y?{"image/png":!0,"image/jpeg":!0,"image/webp":!0,"image/gif":!0}:{}},apiProvider:"API_PROVIDER_GOOGLE_GEMINI",modelProvider:"MODEL_PROVIDER_GOOGLE",toolFormatterType:"TOOL_FORMATTER_TYPE_NONE",quotaInfo:{remainingFraction:1},...f?{thinkingLevel:Dt[u]||Dt.high}:{}},i.push(d),!0}for(let d of o){let m=`byom/${d.alias}`,g=d.reasoningType!=="none"?[...new Set(d.effortLevels.length?d.effortLevels:[d.defaultEffort])].filter(u=>Object.hasOwn(Dt,u)).sort((u,p)=>Jo[u]-Jo[p]):[];if(g.length>1&&!Object.hasOwn(n,m)){let u=[],p=!1;for(let f of g){let y=`${m}-${f}`,b=f==="xhigh"?"Extra High":f[0].toUpperCase()+f.slice(1),x=Object.hasOwn(n,y);!r.has(y)&&(l(y,d,`${d.name} (${b})`,f)||x)&&(p=!0,u.push({thinkingSuffix:f,thinkingDisplayName:b}))}if(u.length){let f=de(e,"groupedModels",{},ee);if(f&&!Object.hasOwn(f,m)){let y=u.find(b=>b.thinkingSuffix===d.defaultEffort)?.thinkingSuffix||u[0].thinkingSuffix;f[m]={displayName:d.name,defaultThinkingSuffix:y,supportedThinkingLevels:u}}}else p||l(m,d,d.name,d.defaultEffort)}else l(m,d,d.name,d.defaultEffort)}let c=o.find(d=>d.roles.includes("orchestrator"));if(t?.routing?.unlockOrchestrator&&c&&l("gemini-pro-orchestrator",c,"Orchestrator",c.defaultEffort,`byom/${c.alias}`),i.length){let d=de(e,"agentModelSorts",[],Array.isArray);if(!d)return e;let m=d.find(f=>ee(f)&&/^recommended$/i.test(f.displayName));m||d.push(m={displayName:"Recommended"});let g=de(m,"groups",[],Array.isArray);if(!g)return e;let u=g.find(ee);u||g.push(u={displayName:"Models"});let p=de(u,"modelIds",[],Array.isArray);p&&(u.modelIds=[...new Set([...p,...i])])}return e}function en(e,t,o){let n="orchestrator-model-roles",s=e.find(l=>l?.name===n),r={};if(s&&Object.hasOwn(s,"stringValue")){if(typeof s.stringValue!="string")return;try{r=JSON.parse(s.stringValue)}catch{return e}if(!ee(r))return e}else if(s&&Object.keys(s).some(l=>/Value$/.test(l)))return;let a=JSON.stringify(r);for(let l of["orchestrator","executor"]){let c=de(r,`${l}s`,[],Array.isArray);if(!c)continue;let d=o.filter(m=>m.roles.includes(l)).map(m=>`byom/${m.alias}`);r[`${l}s`]=[...new Set(t?.routing?.unlockOrchestrator?[...d,...c]:[...c,...d])]}let i=JSON.stringify(r);s?a!==i&&(s.stringValue=i):e.push({name:n,stringValue:i})}function fr(e,t){let o=Kt(t).filter(n=>n.roles.length);if(ee(e)&&o.length){let n=de(e,"flags",[],Array.isArray);n&&en(n,t,o)}return e}function mr(e,t){let o=Kt(t).filter(n=>n.roles.length);if(ee(e)&&o.length){let n=de(e,"experimentConfig",{},ee),s=n&&de(n,"experimentFlags",[],Array.isArray);s&&en(s,t,o)}return e}function ft(e,t=[]){let o=new Set(["host","connection","keep-alive","transfer-encoding","te","trailer","upgrade","proxy-authorization","proxy-authenticate",...String(e.connection||"").toLowerCase().split(/\s*,\s*/),...t]);return Object.fromEntries(Object.entries(e).filter(([n,s])=>s!==void 0&&!o.has(n)))}async function mt(e,t=Vo){let o=[],n=0;for await(let s of e.iterator({destroyOnReturn:!1})){if(n+=s.length,n>t)throw e.resume(),Object.assign(new Error("Payload too large"),{status:413});o.push(s)}return Buffer.concat(o)}function gr(e,t,o){return new Promise((n,s)=>{let r=or.request(e,t,n);r.on("error",s),r.setTimeout(9e4,()=>r.destroy(new Error("Upstream timed out"))),r.end(o)})}function Pe(e,t,o){e.writeHead(t,{"Content-Type":"application/json; charset=utf-8"}),e.end(JSON.stringify(o))}function zo(e){let t=typeof e=="string"?_t(e):"";if(!t||!/^[\w.@-]+(?:\/[\w.@-]+)*$/.test(t)||/^(?:models|byom)$/i.test(t)||/^models\//i.test(t))throw Object.assign(new Error("Invalid generation model"),{status:422});return t}function hr(e){let t=/"(?:\\[\s\S]|[^"\\])*"|[{}\[\],]/g,o=[],n=!0;for(let s;s=t.exec(e);){let[r]=s;if(r==="{"||r==="[")o.push(n&&r==="{"&&o.length<=Qo?new Set:null),n=!1;else if(r==="}"||r==="]")o.pop(),n=!1;else if(r===",")n=!1;else if(o.at(-1)){let a=t.lastIndex;for(;/\s/.test(e[a]||"");)a++;if(e[a]!==":")continue;let i=JSON.parse(r);if(n=Xo.includes(i),i!=="model"&&!n)continue;let l=o.at(-1);if(l.has(i))throw Object.assign(new Error("Duplicate generation routing field"),{status:422});l.add(i)}}}function yr(e,t){if(!ee(t))throw Object.assign(new Error("Expected a JSON request object"),{status:400});let o=[];for(let a of Ft(t))Object.hasOwn(a,"model")&&o.push(zo(a.model));if(o.some(a=>a!==o[0]))throw Object.assign(new Error("Conflicting generation models in request body"),{status:400});let n=t;for(;;){let a=Yo.filter(l=>Object.hasOwn(n,l));if(!a.length)break;let i=n[a[0]];if(a.length>1||!ee(i)||cr.some(l=>Object.hasOwn(n,l)))throw Object.assign(new Error("Ambiguous generation envelope"),{status:422});n=i}let s=e.match(/^\/v1(?:internal|alpha|beta|main)\/models\/(.+):[^/:]+$/)?.[1];if(!s&&!/^\/v1(?:internal|alpha|beta|main):[^/:]+$/.test(e))throw Object.assign(new Error("Invalid generation path"),{status:422});let r=[...s?[zo(s)]:[],...o];if(!r[0]||r.some(a=>a!==r[0]))throw Object.assign(new Error("Missing or conflicting generation model"),{status:422});return{input:n,model:r[0]}}function br(e){let t=o=>{let n=String(o).trim().replace(/^bearer\s+/i,"");return/^amp-local$/i.test(n)||ro(n)};for(let o of Object.keys(e))(o.startsWith("x-amp-")||String(e[o]).split(",").some(t))&&delete e[o];if(e.cookie){let o=e.cookie.split(";").map(n=>n.trim()).filter(n=>{let s=n.indexOf("="),r=n.slice(0,s).trim().toLowerCase(),a=n.slice(s+1).trim().replace(/^"|"$/g,"");try{a=decodeURIComponent(a)}catch{}return s>0&&r!==qe&&!/^amp[-_]/.test(r)&&!t(a)});o.length?e.cookie=o.join("; "):delete e.cookie}}function vr(e){let t=e.search.slice(1).split("&").filter(o=>{let n=new URLSearchParams(o).keys().next().value||"";return!/^(?:token$|(?:x[-_])?amp[-_])/i.test(n)}).join("&");return t?`?${t}`:""}async function tn(e,t,{cfg:o,cloudCodeUpstreams:n=Ko,aiCodeUpstreams:s=Ho,handleByom:r,transport:a=gr}={}){let i=new URL(e.url,"http://127.0.0.1"),l=i.pathname,c;try{c=decodeURIComponent(l)}catch{return Pe(t,400,{error:{message:"Invalid request path"}})}let d=c.match(ar)?.[1],m={"/v1internal:fetchAvailableModels":pr,"/v1internal:listExperiments":fr,"/v1alpha:fetchConfig":mr}[l],g=new AbortController,u=()=>g.abort();t.once("close",u);let p;try{let f=await mt(e),y=ft(e.headers,["content-length"]);if(br(y),d){if(e.method!=="POST")return Pe(t,400,{error:{message:"Generation requires POST"}});let h,S;try{S=lr.decode(Wo(f,e.headers["content-encoding"])),h=JSON.parse(S)}catch(k){return Pe(t,k.code==="ERR_BUFFER_TOO_LARGE"?413:400,{error:{message:"Invalid generation body"}})}hr(S);let{input:E,model:A}=yr(c,h);if(/^byom\//i.test(A))return typeof r!="function"?Pe(t,503,{error:{message:"BYOM handler unavailable"}}):await r(E,A,d);e.headers["content-encoding"]&&(y["content-encoding"]=e.headers["content-encoding"]);let w=ur(h,y["content-encoding"]);if(w){f=w.body,w.strippedEncoding&&delete y["content-encoding"];for(let k of["content-md5","digest","content-digest"])delete y[k]}}m&&(y["accept-encoding"]="identity"),(f.length||e.headers["content-length"]!==void 0)&&(y["content-length"]=f.length);let b=Gt(l),x=b?n:s,_=m&&["GET","POST"].includes(e.method),v=Array.isArray(x)?x:[x];for(let h of _?v:v.slice(0,1)){let S=new URL(h);if(!(b?Ko:Ho).includes(S.origin)||S.username||S.password||S.pathname!=="/"||S.search||S.hash)return Pe(t,502,{error:{message:"CloudCode upstream origin is not allowed"}});S.pathname=l,S.search=vr(i);try{let E=await a(S,{method:e.method,headers:y,signal:g.signal},f);if(p?.destroy(),p=E,!_||!([401,403,404].includes(E.statusCode)||E.statusCode>=500))break}catch{if(g.signal.aborted)return}}if(!p)return Pe(t,502,{error:{message:"CloudCode upstream unavailable"}});if(m&&p.statusCode===200){let h=await mt(p),S;try{let E=JSON.parse(Wo(h,p.headers["content-encoding"]).toString("utf8")),A=JSON.stringify(E);m(E,{...o,gatewayPort:t.socket?.localPort||o?.gatewayPort});let w=JSON.stringify(E);w!==A&&(S=Buffer.from(w))}catch{}return S?(t.writeHead(200,{...ft(p.headers,["content-encoding","content-length","content-md5","digest","content-digest","etag"]),"content-type":"application/json; charset=utf-8","content-length":S.length}),t.end(S)):(t.writeHead(200,ft(p.headers)),t.end(h))}t.writeHead(p.statusCode,ft(p.headers)),await nr(p,t)}catch(f){if(!t.headersSent&&!t.destroyed){let y=[400,413,422].includes(f.status)?f.status:502;Pe(t,y,{error:{message:y===502?"CloudCode proxy request failed":f.message}})}else t.writableEnded||t.destroy()}finally{t.off("close",u),p&&!p.complete&&p.destroy(),t.destroyed&&!t.writableEnded&&g.abort()}}import{randomUUID as on}from"node:crypto";import{once as wr}from"node:events";function nn(e,t,o,n){let s=on().replace(/-/g,""),r={chat:`chatcmpl-${s}`,responses:`resp_${s}`,messages:`msg_${s}`}[t],a=`msg_${s}`,i=Math.floor(Date.now()/1e3),l={id:r,object:"chat.completion.chunk",created:i,model:o},c={id:r,object:"response",created_at:i,model:o},d={id:a,type:"message",status:"in_progress",role:"assistant",content:[]},m={type:"output_text",text:"",annotations:[]},g=new Set,u=new Map,p=0,f,y="",b=!1,x,_=!1,v=!1,h=!1,S,E=0,A,w=async(R,P)=>{if(e.destroyed||n.aborted)throw new Error("Client disconnected.");e.headersSent||e.writeHead(200,{"Content-Type":"text/event-stream; charset=utf-8","Cache-Control":"no-cache, no-transform"});let G=R==="[DONE]"?R:JSON.stringify(R);e.write(`${P?`event: ${P}
`:""}data: ${G}

`)||await wr(e,"drain",{signal:n})},k=(R,P)=>w({type:R,...t==="responses"?{sequence_number:E++}:{},...P},R),O=(R,P,G=null)=>w({...l,choices:[{index:R,delta:P,finish_reason:G}]});async function K(R){if(!_){if(_=!0,t==="responses"){let P={...c,status:"in_progress",output:[],usage:null};await k("response.created",{response:P}),await k("response.in_progress",{response:P})}else if(t==="messages"){let P=Me(R);await k("message_start",{message:{id:r,type:"message",role:"assistant",model:o,content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:P.input_tokens??Math.max(0,P.prompt_tokens-P.cached_tokens),output_tokens:0,cache_read_input_tokens:P.cached_tokens,...P.cache_creation_input_tokens!==void 0?{cache_creation_input_tokens:P.cache_creation_input_tokens}:{}}}})}}}async function $({index:R,text:P,usage:G}){if(t==="chat"){g.has(R)||await O(R,{role:"assistant"}),g.add(R),P&&await O(R,{content:P});return}S??=R,R===S&&(await K(G),!(t==="messages"&&x)&&(v||(v=!0,f=p++,t==="messages"?await k("content_block_start",{index:f,content_block:{type:"text",text:""}}):(await k("response.output_item.added",{output_index:f,item:d}),await k("response.content_part.added",{item_id:a,output_index:f,content_index:0,part:m}))),P&&(y+=P,t==="messages"?await k("content_block_delta",{index:f,delta:{type:"text_delta",text:P}}):await k("response.output_text.delta",{item_id:a,output_index:f,content_index:0,delta:P,logprobs:[]}))))}async function q({index:R,usage:P,id:G,name:M,arguments:N}){if(t==="chat"||!G||!M||(S??=R,R!==S||t==="messages"&&x&&x.callId!==G))return;await K(P);let L=u.get(G);L||(L={callId:G,id:`fc_${on().replace(/-/g,"")}`,index:p++,length:0},u.set(G,L),t==="messages"?(v&&!b&&(await k("content_block_stop",{index:f}),b=!0),x=L,await k("content_block_start",{index:L.index,content_block:{type:"tool_use",id:G,name:M,input:{}}})):await k("response.output_item.added",{output_index:L.index,item:{id:L.id,type:"function_call",status:"in_progress",call_id:G,name:M,arguments:""}}));let C=N.slice(L.length);C&&(L.length=N.length,t==="messages"?await k("content_block_delta",{index:L.index,delta:{type:"input_json_delta",partial_json:C}}):await k("response.function_call_arguments.delta",{item_id:L.id,output_index:L.index,delta:C}))}async function D(R){if(h)return t==="chat"&&await w("[DONE]"),t==="messages"&&await w(A,"message_stop"),e.end();if(t==="chat"){for(let[P,G]of R.choices.entries()){let M=G.index??P,{content:N,tool_calls:L,reasoning_content:C,refusal:T}=G.message;g.has(M)||await $({index:M,text:N}),C&&await O(M,{reasoning_content:C}),T&&await O(M,{refusal:T}),L?.length&&await O(M,{tool_calls:L.map((W,Z)=>({index:Z,...W}))}),await O(M,{},G.finish_reason||"stop")}await w({...l,choices:[],usage:R.usage}),await w("[DONE]")}else{let P=R.choices,G=P.find((N,L)=>(N.index??L)===S)||P[0],M={...R,choices:[G]};if(await K(R.usage),t==="messages"){let N=ct(M,o),L=N.content;v&&!b&&await k("content_block_stop",{index:f}),x&&await k("content_block_stop",{index:x.index});let C=L.flatMap(T=>{if(T.type==="tool_use"&&u.has(T.id))return[];if(T.type!=="text"||!v)return[T];let W=T.text.slice(y.length);return W?[{...T,text:W}]:[]});for(let T of C){let W=p++,[Z,we,Zt]=T.type==="tool_use"?["input","input_json_delta",JSON.stringify(T.input)]:T.type==="thinking"?["thinking","thinking_delta",T.thinking]:["text","text_delta",T.text];await k("content_block_start",{index:W,content_block:{...T,[Z]:T.type==="tool_use"?{}:""}}),Zt&&await k("content_block_delta",{index:W,delta:{type:we,[T.type==="tool_use"?"partial_json":Z]:Zt}}),await k("content_block_stop",{index:W})}await k("message_delta",{delta:{stop_reason:N.stop_reason,stop_sequence:null},usage:N.usage}),await k("message_stop",{})}else{let N={...dt(M,o),...c},L=[];for(let C of N.output){let T;if(C.type==="message"){C.id=a;let W=C.content[0];v||await $({index:G.index??0,text:W.text}),T=f;let Z={item_id:a,output_index:T,content_index:0};await k("response.output_text.done",{...Z,text:W.text,logprobs:[]}),await k("response.content_part.done",{...Z,part:W})}else{let W=u.get(C.call_id);T=W?.index??p++,W?C.id=W.id:await k("response.output_item.added",{output_index:T,item:{...C,arguments:"",status:"in_progress"}});let Z={item_id:C.id,output_index:T},we=C.arguments?.slice(W?.length||0);we&&await k("response.function_call_arguments.delta",{...Z,delta:we}),await k("response.function_call_arguments.done",{...Z,arguments:C.arguments,name:C.name})}await k("response.output_item.done",{output_index:T,item:C}),L[T]=C}N.output=L.filter(Boolean),await k("response.completed",{response:N})}}e.end()}async function B(R,P){return t==="chat"&&R==="openai"&&(Array.isArray(P?.choices)||P?.usage)?(h=!0,await w(P)):t==="messages"&&R==="anthropic"&&/^(?:message_(?:start|delta|stop)|content_block_(?:start|delta|stop)|ping)$/.test(P?.type)&&(h=!0,P.type==="message_stop"?A=P:await w(P,P.type)),h}async function re(R){await k("error",{error:{type:"api_error",message:R}}),e.end()}return{delta:$,finish:D,providerEvent:B,toolDelta:q,failTruncatedMessages:re}}import Ht from"node:fs";import{createHmac as xr,randomBytes as Sr}from"node:crypto";var rn=(e,t)=>`${e||ze()}.gateway-${t}.runtime`,sn=()=>Sr(32).toString("hex"),an=e=>typeof e=="string"&&/^[a-f0-9]{64}$/.test(e),ln=(e,t)=>xr("sha256",e).update(`amp-gateway:${t}`).digest("hex");function cn(e){let t=Ht.lstatSync(e);return!t.isFile()||t.size!==64||process.getuid&&(t.uid!==process.getuid()||t.mode&63)?"":Ht.readFileSync(e,"utf8")}function dn(e){let t=sn(),o;return{sign:n=>an(n)?ln(t,n):null,publish(n){try{let s=rn(e,n);ce(s,t),o=s}catch{}},remove(){try{o&&cn(o)===t&&Ht.unlinkSync(o)}catch{}}}}async function qt(e,t){try{let o=cn(rn(e,t));if(!an(o))return!1;let n=sn(),s=await fetch(`http://127.0.0.1:${t}/healthz/ownership?challenge=${n}`,{signal:AbortSignal.timeout(1e3),redirect:"error"}),r=s.headers.get("x-amp-gateway-proof");return await s.body?.cancel(),s.ok&&wt(r,ln(o,n))}catch{return!1}}var Ge=[],gt=50;function ue(e){Ge.unshift({time:new Date().toISOString(),model:e.model||"unknown",provider:e.provider||"unknown",protocol:e.protocol||"auto",surface:e.surface||"gateway",status:e.status||200,latencyMs:Number(e.latencyMs)||0,tokens:Number(e.tokens??e.usage?.total_tokens)||0,cachedTokens:Number(e.cachedTokens??e.usage?.cached_tokens)||0,cacheHit:!!(e.cacheHit??(e.cachedTokens??e.usage?.cached_tokens)>0)}),Ge.length>gt&&(Ge.length=gt)}function kr(){return[...Ge]}function Er(e=Ge){return e.reduce((t,o)=>({requests:t.requests+1,tokens:t.tokens+o.tokens,cachedTokens:t.cachedTokens+o.cachedTokens,cacheHits:t.cacheHits+Number(o.cacheHit)}),{requests:0,tokens:0,cachedTokens:0,cacheHits:0})}async function ve(e){let t=kr();if(e?.shared&&/^http:\/\/127\.0\.0\.1:\d+$/.test(e.url||""))try{let o=await fetch(`${e.url}/usage`,{redirect:"error",signal:AbortSignal.timeout(600)});if(o.ok){let n=await o.json();n.service==="antigravity-multi-provider-gateway"&&Array.isArray(n.logs)&&(t=[...t,...n.logs.slice(0,gt)].sort((s,r)=>r.time.localeCompare(s.time)).slice(0,gt))}else await o.body?.cancel()}catch{}return{logs:t,usage:Er(t)}}async function un(e){let t=(await mt(e)).toString("utf8");try{let o=t.trim()?JSON.parse(t):{};if(!o||typeof o!="object"||Array.isArray(o))throw new Error;return o}catch{throw new Error("Malformed JSON payload")}}function Q(e,t,o){e.writeHead(t,{"Content-Type":"application/json; charset=utf-8"}),e.end(JSON.stringify(o))}function pn(e){return e===400?"INVALID_ARGUMENT":e===401?"UNAUTHENTICATED":e===403?"PERMISSION_DENIED":e===404?"NOT_FOUND":e===429?"RESOURCE_EXHAUSTED":e===503?"UNAVAILABLE":e===504?"DEADLINE_EXCEEDED":e>=500?"INTERNAL":"INVALID_ARGUMENT"}function Ar(e,t,o={}){return e!==429?[]:[{"@type":"type.googleapis.com/google.rpc.ErrorInfo",reason:/quota|insufficient|balance|credit|billing|exhaust/i.test(String(t||""))?"QUOTA_EXHAUSTED":"RATE_LIMIT_EXCEEDED",domain:"cloudcode-pa.googleapis.com",metadata:{...o.model?{model:String(o.model)}:{},...o.provider?{provider:String(o.provider)}:{}}}]}async function fn({host:e="127.0.0.1",port:t,configPath:o,cloudCodeUpstreams:n,aiCodeUpstreams:s,cloudCodeTransport:r,smartRouter:a=new tt,replayCache:i=new nt}={}){if(e!=="127.0.0.1")throw new Error("Gateway must bind to 127.0.0.1.");let l=I(o),c=Number(t!==void 0?t:l.gatewayPort||18349),d=Date.now(),m=dn(o);async function g(y,b,x,_,v,h,S=!1,E=!0){let A=(C,T,W=pn(C),Z={})=>{let we=Ar(C,T,Z);return Q(v,C,{error:{code:C,message:T,status:W,...we.length?{details:we}:{}}})},w,k,O;try{if(w=a.route(y,x,b),_==="countTokens"){let C=ot(b);return Q(v,200,{totalTokens:C})}O=JSON.stringify([w.target.provider.id,w.target.provider.baseUrl,w.target.modelId]),k=Bo(b,{replayCache:i,replayScope:O})}catch(C){return A(400,C.message,"INVALID_ARGUMENT")}let K=w.target.provider,$=`${K.id}::${w.target.modelId.toLowerCase()}`,q=a.circuitBreaker.acquire($);if(!q){let C=a.circuitBreaker.lastStatus?.($)===429?429:503;return ue({model:w.target.modelId,provider:K.name,surface:h,status:C}),C===429?A(429,`Model quota exhausted or rate-limited (${w.target.modelId} on ${K.name}). Switch models or wait for quota reset.`,"RESOURCE_EXHAUSTED",{model:w.target.modelId,provider:K.name}):A(503,`Model ${w.target.modelId} on ${K.name} is cooling down after repeated errors.`,"UNAVAILABLE",{model:w.target.modelId,provider:K.name})}let D,B=Date.now(),re=_==="streamGenerateContent",R=new AbortController,P=()=>R.abort();v.once("close",P);let G=new Set,M=C=>{if(v.destroyed)return;let T=JSON.stringify(S?{response:C}:C);v.headersSent?E||v.write(","):(v.writeHead(200,{"Content-Type":E?"text/event-stream; charset=utf-8":"application/json; charset=utf-8","Cache-Control":"no-cache, no-transform"}),E||v.write("[")),v.write(E?`data: ${T}

`:T)};try{D=await le(y,{...k,model:w.target.modelId,providerId:K.id,effort:w.effort||k.effort,skipCache:w.skipCache,signal:R.signal,onDelta:re?({index:C,text:T})=>{G.add(C),M({candidates:[{index:C,content:{role:"model",parts:[{text:T}]}}],modelVersion:w.target.modelId})}:void 0})}catch{D={status:502,latencyMs:Date.now()-B,error:"Provider request failed."}}finally{v.off("close",P),q(R.signal.aborted?499:D?.status||502)}if(ue({model:w.target.modelId,provider:K.name,protocol:D.protocol,surface:h,status:D.status,latencyMs:D.latencyMs,usage:D.usage}),v.destroyed)return;if(!D.ok){if(v.headersSent)return v.destroy();let C=D.status||502;return A(C,D.error,pn(C),{model:w.target.modelId,provider:K.name})}let N=ot(b),L=jo(D.chatCompletion,D.model,{replayCache:i,replayScope:O,estimatedPromptTokens:N});if(!re)return Q(v,200,S?{response:L}:L);for(let C of L.candidates)G.has(C.index)&&(C.content.parts=C.content.parts.filter(T=>T.functionCall));M(L),v.end(E?"":"]")}async function u(y,b){let x=p.address()?.port||c;if(!new Set([`127.0.0.1:${x}`,`localhost:${x}`,...x===80?["127.0.0.1","localhost"]:[]]).has(y.headers.host)||y.headers.origin&&y.headers.origin!==`http://${y.headers.host}`)return Q(b,403,{error:{message:"Invalid gateway host or origin."}});let v;try{v=new URL(y.url||"/",`http://${e}`)}catch{return Q(b,400,{error:{message:"Invalid request URL."}})}let h=v.pathname;if(y.method==="GET"&&h==="/healthz/ownership"){let A=m.sign(v.searchParams.get("challenge"));return A?(b.writeHead(204,{"X-AMP-Gateway-Proof":A,"Cache-Control":"no-store"}),b.end()):Q(b,400,{error:"Invalid challenge"})}if(y.method==="GET"&&(h==="/health"||h==="/healthz")){let A=I(o);return Q(b,200,{ok:!0,service:"antigravity-multi-provider-gateway",version:"2.2.3",host:e,port:p.address()?.port||c,uptimeSec:Math.round((Date.now()-d)/1e3),rssMb:Math.round(process.memoryUsage().rss/(1024*1024)*10)/10,providersCount:A.providers.filter(w=>w.enabled!==!1).length,enabledModelsCount:A.customModels.filter(w=>w.enabled!==!1).length})}if(y.method==="GET"&&h==="/usage")return Q(b,200,{service:"antigravity-multi-provider-gateway",...await ve()});if(Gt(h)||Zo(h)){let A=I(o);return tn(y,b,{cfg:A,cloudCodeUpstreams:n,aiCodeUpstreams:s,transport:r,handleByom:(w,k,O)=>g(A,w,k,O,b,`gateway:${h}`,!0,!0)})}if(y.method==="GET"&&h==="/v1/models"){let w=I(o).customModels.filter(k=>k.enabled!==!1).map(k=>({id:k.id,object:"model",created:Math.floor(d/1e3),owned_by:k.providerName||"multi-provider",context_window:k.contextWindow,auto_compact_token_limit:k.autoCompactLimit}));return Q(b,200,{object:"list",data:w})}let S={"/v1/chat/completions":"chat","/v1/responses":"responses","/v1/messages":"messages"}[h];if(y.method==="POST"&&S){let A=(O,K)=>Q(b,O,{...S==="messages"?{type:"error"}:{},error:{...S==="messages"?{type:O<500?"invalid_request_error":"api_error"}:{},message:K}}),w=new AbortController,k=()=>w.abort();b.once("close",k);try{let O=await un(y);if(S!=="responses"&&!Array.isArray(O.messages))return A(400,"`messages` must be an array.");let K=I(o),$=O.model||K.defaultModel,q=S==="responses"?Do(O,$):S==="messages"?Go(O,$):O,D=O.stream===!0?nn(b,S,$,w.signal):null,B=await le(K,{model:$,messages:q.messages,maxTokens:q.max_tokens||q.max_completion_tokens||4096,temperature:q.temperature,effort:q.reasoning_effort,tools:Array.isArray(q.tools)?q.tools:[],toolChoice:q.tool_choice,signal:w.signal,onDelta:D?.delta,onProviderEvent:D?.providerEvent,onToolDelta:D?.toolDelta});if(ue({model:B.model,provider:B.providerName,protocol:B.protocol,surface:`gateway:${h}`,status:B.status,latencyMs:B.latencyMs,usage:B.usage}),b.destroyed)return;if(!B.ok)return b.headersSent&&S==="messages"&&B.truncatedStream?await D.failTruncatedMessages(B.error):b.headersSent?b.destroy():A(B.status||502,B.error);if(D)return await D.finish(B.chatCompletion);let re=S==="responses"?dt(B.chatCompletion,B.model):S==="messages"?ct(B.chatCompletion,B.model):B.chatCompletion;return Q(b,200,re)}catch(O){return b.destroyed?void 0:b.headersSent?b.destroy():A(O.status||400,O.message)}finally{b.off("close",k)}}if(y.method==="GET"&&h==="/v1beta/models"){let w=I(o).customModels.filter(k=>k.enabled!==!1).map(k=>({name:`models/${k.id}`,displayName:k.name||k.id,inputTokenLimit:k.contextWindow||131072,outputTokenLimit:k.maxOutputTokens||8192,supportedGenerationMethods:["generateContent","streamGenerateContent","countTokens"]}));return Q(b,200,{models:w})}let E=h.match(/^\/(?:v1beta\/)?models\/(.+):(generateContent|streamGenerateContent|countTokens)$/);if(y.method==="POST"&&E)try{let A=await un(y),w=decodeURIComponent(E[1]),k=E[2];return await g(I(o),A,w,k,b,`gateway:/v1beta/models/${k}`,!1,v.searchParams.get("alt")!=="json")}catch(A){let w=A.status||400;return b.headersSent?b.destroy():Q(b,w,{error:{code:w,message:A.message,status:"INVALID_ARGUMENT"}})}return Q(b,404,{error:{message:`Route not found: ${y.method} ${h}`}})}let p=_r.createServer((y,b)=>{u(y,b).catch(()=>{b.destroyed||b.writableEnded||(b.headersSent?b.destroy():Q(b,500,{error:{message:"Gateway request failed."}}))})});await new Promise((y,b)=>{p.once("error",b),p.listen(c,e,()=>{p.removeListener("error",b),m.publish(p.address().port),y()})});let f=p.address().port;return{server:p,host:e,port:f,url:`http://${e}:${f}`,close:()=>new Promise(y=>{m.remove(),p.close(()=>y()),p.closeIdleConnections?.()})}}import zt from"node:fs";var mn="2.2.3",Wt=null,Jt=null;function gn(e){return e.find(t=>zt.existsSync(t))||null}function Cr(){if(Wt===null){let e=gn([new URL("./mcp-app-sdk.min.js",import.meta.url),new URL("../dist/mcp-app-sdk.min.js",import.meta.url)]);Wt=e?zt.readFileSync(e,"utf8"):""}return Wt}function Mr(){if(Jt===null){let e=gn([new URL("../../assets/logo.svg",import.meta.url),new URL("../assets/logo.svg",import.meta.url)]);Jt=e?"data:image/svg+xml;base64,"+zt.readFileSync(e).toString("base64"):""}return Jt}function ht({mode:e="standalone",initialTab:t="providers",csrfToken:o="",cspNonce:n="",gatewayPort:s=18349}={}){let r=e==="sidecar",a=e==="mcp-app",i=["providers","catalog","integration","usage"].includes(t)?t:"providers",l=String(o||"").replace(/[^a-zA-Z0-9_-]/g,""),c=String(n||"").replace(/[^a-zA-Z0-9_-]/g,""),d=Number(s)||18349,m=r?'<script src="/preload.js"></script>':a?`<script>${Cr()}</script>`:"",g=a?Mr():"/favicon.svg";return`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Multi-Provider Studio \u2014 Antigravity</title>
  ${a?"":'<link rel="icon" type="image/svg+xml" href="/favicon.svg" />'}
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
              <span class="pill mono compact version-pill" id="appVersionPill" title="Plugin version">v${mn}</span>
            </div>
            <div class="brand-sub">${a?"Antigravity Native MCP App":r?"Antigravity Aux-Pane Sidecar":"Antigravity Plugin &amp; Universal Gateway"}</div>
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
    const IS_MCP_APP = ${a?"true":"false"};
    const INITIAL_TAB = "${i}";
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
        const app = new sdk.App({ name: "Multi-Provider Studio", version: "${mn}" }, {});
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
      ...${JSON.stringify(jt)},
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
</html>`}function Ne(e,t=8*1024*1024){return new Promise((o,n)=>{let s=[],r=0;e.on("data",a=>{if(r+=a.length,r>t)return e.destroy(new Error("Payload too large")),n(new Error("Payload too large"));s.push(a)}),e.on("end",()=>{let a=Buffer.concat(s).toString("utf8").trim();if(!a)return o({});try{o(JSON.parse(a))}catch{n(new Error("Malformed JSON request body"))}}),e.on("error",n)})}function hn(e){let t=[new URL(`../../assets/${e}`,import.meta.url),new URL(`../assets/${e}`,import.meta.url)].find(o=>Yt.existsSync(o));return t?Lr(t):""}function j(e,t,o,n={}){let s=Buffer.from(JSON.stringify(o),"utf8");e.writeHead(t,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Length":String(s.length),...n}),e.end(s)}function yn(e){try{let t=new URL(e);return t.protocol!=="http:"&&t.protocol!=="https:"?!1:(process.platform==="win32"?Vt("rundll32.exe",["url.dll,FileProtocolHandler",t.toString()],{windowsHide:!0},()=>{}):process.platform==="darwin"?Vt("open",[t.toString()],()=>{}):Vt("xdg-open",[t.toString()],()=>{}),!0)}catch{return!1}}async function Xt(e,{configPath:t=void 0,getGatewayInfo:o=()=>({running:!1,url:""})}={}){if(Array.isArray(e?.providers))for(let r of e.providers){if(!r||!String(r.baseUrl||"").trim()){let a=new Error("Each provider must have a non-empty Base URL");throw a.statusCode=400,a}try{let a=new URL(String(r.baseUrl).trim());if(a.protocol!=="http:"&&a.protocol!=="https:"){let i=new Error("Provider Base URL must use http:// or https://");throw i.statusCode=400,i}}catch(a){if(a.statusCode)throw a;let i=new Error(`Invalid Base URL: ${r.baseUrl}`);throw i.statusCode=400,i}}let n=Te(e,t),s=!1;if((!t||n.agyCliSettingsPath)&&Array.isArray(n.syncedAgyModelKeys)&&n.syncedAgyModelKeys.length>0)try{let r=await o(),i=(await me(n)).url||r?.url;i&&(Pt(n,{configPath:t,gatewayUrl:i}),s=!0)}catch{}return{saved:n,autoSyncedCli:s}}async function Ue(e,t="",o=void 0){let n=(e.providers||[]).filter(d=>d&&d.baseUrl&&(t?d.id===t:d.enabled!==!1));if(n.length===0)throw new Error("No enabled providers with a valid Base URL to fetch from.");let s=(e.cachedCatalogModels||[]).filter(d=>!n.some(m=>m.id===d.providerId)),r=0,a=new Map,i=[];for(let d of n)try{let{models:m}=await Fo(d);r+=m.length,s=s.concat(m);for(let g of m)a.set(`${d.id}::${g.id.toLowerCase()}`,g)}catch(m){i.push(m.message)}if(r===0&&i.length>0)throw new Error(i.join("; "));let l=(e.customModels||[]).map(d=>{let m=a.get(`${d.providerId}::${d.id.toLowerCase()}`);if(!m)return d;let g=Number(d.contextWindow)||0,u=Number(d.autoCompactLimit)||0,p=u===Math.round(g*.9),f=m.contextWindow||g;return{...d,contextWindow:f,autoCompactLimit:p?Math.round(f*.9):u,maxOutputTokens:m.maxOutputTokens||d.maxOutputTokens}});return{saved:Te({...e,customModels:l,cachedCatalogModels:s},o),fetchedCount:r,warnings:i}}async function bn({host:e="127.0.0.1",port:t=void 0,sessionToken:o=oo(),configPath:n=void 0,mcpDispatcher:s=null,getGatewayInfo:r=()=>({running:!1,url:""}),requireGatewayForSync:a=!1}={}){if(e!=="127.0.0.1")throw new Error("Studio must bind to 127.0.0.1.");let i=Date.now(),l=I(n),c=Number(t!==void 0?t:l.studioPort||18340),d=async()=>{let p=I(n),f=await r(),y=await me(p);return{ok:!0,config:Oe(p),gatewayRunning:!!f?.running,gatewayUrl:f?.url||`http://127.0.0.1:${p.gatewayPort||18349}`,externalRouter:y,agySync:je(p,{gatewayUrl:y.url||f?.url}),...await ve(f)}},m=Pr.createServer(async(p,f)=>{let y=m.address()?.port||c;if(![`127.0.0.1:${y}`,`localhost:${y}`,...y===80?["127.0.0.1","localhost"]:[]].includes(p.headers.host))return j(f,403,{ok:!1,error:"Invalid Studio host."});try{let b=p.url||"/",x=b.split("?")[0];if(x==="/health"&&p.method==="GET"){let _=I(n);return j(f,200,{ok:!0,service:"antigravity-multi-provider-studio",version:"2.2.3",uptimeSec:Math.round((Date.now()-i)/1e3),rssMb:Math.round(process.memoryUsage().rss/(1024*1024)*10)/10,providersConfigured:_.providers.length,enabledModels:_.customModels.filter(v=>v.enabled!==!1).length})}if(x==="/favicon.svg"&&p.method==="GET"){let _=hn("logo.svg");if(_){let v=Yt.readFileSync(_);return f.writeHead(200,{"Content-Type":"image/svg+xml; charset=utf-8","Cache-Control":"public, max-age=86400","Content-Length":String(v.length)}),f.end(v)}}if((x==="/favicon.ico"||x==="/favicon.png")&&p.method==="GET"){let _=hn("icon.png");if(_){let v=Yt.readFileSync(_);return f.writeHead(200,{"Content-Type":"image/png","Cache-Control":"public, max-age=86400","Content-Length":String(v.length)}),f.end(v)}return f.writeHead(204),f.end()}if((x==="/"||x==="/studio")&&p.method==="GET"){let _=We(p,o,{port:y,allowQueryToken:!0});if(!_.ok)return j(f,_.status,{ok:!1,error:_.reason});let v=I(n),S=new URL(b,"http://127.0.0.1").searchParams.get("preview")==="sidecar",E=vt(),A=ht({mode:S?"sidecar":"standalone",csrfToken:o,cspNonce:E,gatewayPort:v.gatewayPort||18349}),w=Buffer.from(A,"utf8"),k={"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Frame-Options":"DENY","X-Content-Type-Options":"nosniff","Content-Security-Policy":`default-src 'self'; style-src 'unsafe-inline'; script-src 'self' 'nonce-${E}'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'`,"Content-Length":String(w.length)};return _.usedQueryToken&&(k["Set-Cookie"]=io(o)),f.writeHead(200,k),f.end(w)}if(x==="/preload.js"&&p.method==="GET")return f.writeHead(200,{"Content-Type":"application/javascript; charset=utf-8"}),f.end(`// Standalone preview shim
`);if(x==="/mcp"){let _=We(p,o,{port:y,allowQueryToken:!1});if(!_.ok)return j(f,_.status,{jsonrpc:"2.0",id:null,error:{code:-32001,message:_.reason}});if(!s)return j(f,503,{jsonrpc:"2.0",id:null,error:{code:-32603,message:"MCP dispatcher not attached"}});if(p.method==="POST"){let v=await Ne(p),h=await s.handleMessage(v);return h===null?(f.writeHead(202),f.end()):j(f,200,h)}return j(f,405,{ok:!1,error:"Method not allowed"})}if(x.startsWith("/api/")){let _=We(p,o,{port:y,allowQueryToken:!1});if(!_.ok)return j(f,_.status,{ok:!1,error:_.reason});if(x==="/api/state"&&p.method==="GET")return j(f,200,await d());if(x==="/api/usage"&&p.method==="GET")return j(f,200,{ok:!0,...await ve(await r())});if(x==="/api/detect-local"&&["GET","POST"].includes(p.method))return j(f,200,{ok:!0,servers:await ut()});if(x==="/api/test-tools"&&p.method==="POST"){let v=await Ne(p);if(!String(v?.model||"").trim())return j(f,400,{ok:!1,error:"`model` is required"});let h=await pt(I(n),String(v.model),{providerId:String(v.providerId||"")});return j(f,h.ok?200:422,h)}if(x==="/api/save"&&p.method==="POST"){let v=await Ne(p);try{let{autoSyncedCli:h}=await Xt(v,{configPath:n,getGatewayInfo:r});return j(f,200,{...await d(),autoSyncedCli:h})}catch(h){if(h?.statusCode===400)return j(f,400,{ok:!1,error:h.message});throw h}}if(x==="/api/fetch-models"&&p.method==="POST"){let v=await Ne(p),h=I(n),S=await Ue(h,String(v?.providerId||""),n);return j(f,200,{...await d(),fetchedCount:S.fetchedCount,warnings:S.warnings})}if(x==="/api/test-model"&&p.method==="POST"){let v=await Ne(p),h=String(v?.model||"").trim();if(!h)return j(f,400,{ok:!1,error:"`model` is required"});let S=I(n),E=await le(S,{model:h,providerId:String(v?.providerId||""),prompt:"Reply in one short sentence confirming you are online.",maxTokens:96,timeoutMs:25e3});return ue({model:E.model,provider:E.providerName,protocol:E.protocol,surface:"studio-test",status:E.status,latencyMs:E.latencyMs,usage:E.usage}),E.ok?j(f,200,{ok:!0,model:E.model,providerName:E.providerName,latencyMs:E.latencyMs,reply:E.text||"(200 OK)"}):j(f,502,{ok:!1,error:E.error,latencyMs:E.latencyMs})}if(x==="/api/sync-agy"&&p.method==="POST"){let v=I(n),h=await r();if(h?.ownershipConflict||a&&(!h?.running||!h?.url))return j(f,503,{ok:!1,error:"Cannot sync without a verified AMP gateway."});let S=await me(v),E={...Qe(v,{configPath:n,gatewayUrl:S.url||h?.url,useExternalRouter:!!S.url}),routedVia:S.detected?"external-router":"standalone"};return j(f,200,{...await d(),syncResult:E})}if(x==="/api/unsync-agy"&&p.method==="POST"){let v=I(n),h=await r(),S=Ze(v,{configPath:n,gatewayUrl:h?.url||void 0});return j(f,200,{...await d(),unsyncResult:S})}if(x==="/api/export-config"&&p.method==="POST"){let v=I(n);return j(f,200,{ok:!0,bundle:Ve(v,{redact:!0})})}if(x==="/api/import-config"&&p.method==="POST"){let v=await Ne(p),h=v?.bundle||v,S=v?.replace===!0,E=Ye(h,n,{replace:S}),A=0,w=[];if(v?.fetchModels===!0)try{let k=await Ue(E.saved,"",n);A=k.fetchedCount,w=k.warnings}catch(k){w=[k.message]}return j(f,200,{...await d(),importedProviders:E.importedProviders,importedModels:E.importedModels,fetchedCount:A,warnings:w})}return j(f,404,{ok:!1,error:`Unknown API route: ${x}`})}return j(f,404,{ok:!1,error:"Not found"})}catch(b){return j(f,400,{ok:!1,error:b.message||String(b)})}});await new Promise((p,f)=>{m.once("error",f),m.listen(c,e,()=>{m.removeListener("error",f),p()})}),m.once("close",no(o));let g=m.address().port,u=`http://${e}:${g}`;return{server:m,host:e,port:g,sessionToken:o,baseUrl:u,authenticatedUrl:`${u}/?token=${o}`,close:()=>new Promise(p=>m.close(()=>p()))}}var Ir={name:"antigravity-multi-provider",version:"2.2.3"},Tr=[{uri:"ui://multi-provider/providers.html",name:"LLM Providers",description:"Configure external LLM providers (CPA, LiteLLM, OpenRouter, Gemini, Anthropic, DeepSeek, Ollama) and import/export portable configs.",mimeType:"text/html;profile=mcp-app",_meta:{ui:{prefersBorder:!1}}},{uri:"ui://multi-provider/catalog.html",name:"Model Catalog",description:"Browse, enable, test, and configure external LLM models, context windows, and 90% auto-compact limits.",mimeType:"text/html;profile=mcp-app",_meta:{ui:{prefersBorder:!1}}}],vn=[{name:"amp_list_models",description:"List configured external LLM providers and enabled/cached models with context windows, 90% auto-compact limits, and reasoning capabilities.",inputSchema:{type:"object",properties:{include_cached_catalog:{type:"boolean",description:"Include discovered catalog models in addition to enabled custom models (default: false)."},provider_id:{type:"string",description:"Optional provider ID filter."}}}},{name:"amp_chat",description:"Send a prompt or multi-turn conversation to an external LLM model configured in antigravity-multi-provider (CLIProxyAPI/CPA, OpenRouter, Anthropic, Gemini, DeepSeek, Groq, Ollama).",inputSchema:{type:"object",properties:{model:{type:"string",description:"Target model ID (omit to use defaultModel or first enabled model)."},prompt:{type:"string",description:"User prompt when `messages` is omitted."},messages:{type:"array",description:"Optional multi-turn messages array ([{ role: 'user'|'assistant', content: '...' }]).",items:{type:"object",properties:{role:{type:"string",enum:["user","assistant"]},content:{type:"string"}},required:["role","content"]}},system:{type:"string",description:"Optional system instruction."},effort:{type:"string",enum:["low","medium","high","xhigh"],description:"Optional reasoning effort level."},max_tokens:{type:"integer",description:"Maximum output tokens (default: 4096)."},temperature:{type:"number",description:"Optional sampling temperature (0.0 to 2.0)."},provider_id:{type:"string",description:"Optional provider ID override."}}}},{name:"amp_compare_models",description:"Query 2 to 5 external models in parallel on the same prompt or review task and return side-by-side outputs, token usage, and latency.",inputSchema:{type:"object",properties:{models:{type:"array",items:{type:"string"},minItems:2,maxItems:5,description:"List of 2 to 5 external model IDs to query concurrently."},prompt:{type:"string",description:"Shared prompt or architectural question."},system:{type:"string",description:"Optional shared system instruction."},effort:{type:"string",enum:["low","medium","high","xhigh"]},max_tokens:{type:"integer"}},required:["models","prompt"]}},{name:"amp_fetch_catalog",description:"Fetch /v1/models and /v1beta/models from configured LLM providers and refresh context window and 90% auto-compact metadata.",inputSchema:{type:"object",properties:{provider_id:{type:"string",description:"Optional provider ID to fetch (fetches all enabled providers when omitted)."}}}},{name:"amp_configure_provider",description:"Add or update an external LLM provider or enable models in the catalog. API keys are stored locally with 0600 permissions and redacted in all responses.",inputSchema:{type:"object",properties:{provider_id:{type:"string",description:"Unique slug for the provider (e.g. 'cliproxyapi', 'openrouter', 'ollama')."},name:{type:"string",description:"Display name for the provider."},base_url:{type:"string",description:"Provider Base URL (http:// or https://)."},api_key:{type:"string",description:"Optional API key (omit to keep stored key)."},protocol:{type:"string",enum:["auto","openai","anthropic"],description:"Wire protocol (default: 'auto')."},enable_models:{type:"array",items:{type:"string"},description:"Optional list of model IDs to enable."},default_model:{type:"string",description:"Optional default model ID."}}}},{name:"amp_open_studio",description:"Return the Antigravity Aux-Pane Sidecar URI (`sidecar://antigravity-multi-provider/studio/`), ensure the standalone Studio server (127.0.0.1:18340) is running, and optionally open it in the browser.",inputSchema:{type:"object",properties:{open_browser:{type:"boolean",description:"Open standalone Studio URL in default OS browser (default: false inside Antigravity Desktop; true for CLI)."}}}},{name:"amp_gateway_status",description:"Ensure the local Universal Multi-Provider Gateway (127.0.0.1:18349 serving /v1/chat/completions, /v1/responses, and /v1/messages) is running and return its status.",inputSchema:{type:"object",properties:{ensure_running:{type:"boolean",description:"Start the local gateway if not already running (default: true)."}}}},{name:"amp_providers_panel",title:"LLM Providers",description:"Open the native LLM Providers configuration panel inside Antigravity (Sidebar Plugins).",inputSchema:{type:"object",properties:{}},_meta:{ui:{resourceUri:"ui://multi-provider/providers.html",visibility:["model","app"]},"com.google.antigravity/ui":{entrypoints:[{type:"global",title:"LLM Providers"}]}}},{name:"amp_catalog_panel",title:"Model Catalog",description:"Open the native Model Catalog configuration panel inside Antigravity (Sidebar Plugins).",inputSchema:{type:"object",properties:{}},_meta:{ui:{resourceUri:"ui://multi-provider/catalog.html",visibility:["model","app"]},"com.google.antigravity/ui":{entrypoints:[{type:"global",title:"Model Catalog"}]}}},{name:"amp_ui_rpc",title:"Studio UI Backend RPC",description:"Internal app-only backend RPC for the Multi-Provider MCP App UI.",inputSchema:{type:"object",properties:{route:{type:"string"},method:{type:"string"},body:{type:"object",additionalProperties:!0}},required:["route"]},_meta:{ui:{visibility:["app"]}}}];function U(e,t=!1,o=void 0){return{content:[{type:"text",text:typeof e=="string"?e:JSON.stringify(e,null,2)}],...o!==void 0?{structuredContent:o}:{},...t?{isError:!0}:{}}}var yt=class{constructor({configPath:t=void 0,ensureStudio:o=async()=>null,ensureGateway:n=async()=>null,getGatewayStatus:s=()=>({running:!1,url:""})}={}){this.configPath=t,this.ensureStudio=o,this.ensureGateway=n,this.getGatewayStatus=s}async buildUiState(t){let o=await this.getGatewayStatus(),n=await me(t);return{ok:!0,config:Oe(t),gatewayRunning:!!o?.running,gatewayUrl:o?.url||`http://127.0.0.1:${t.gatewayPort||18349}`,externalRouter:n,agySync:je(t,{gatewayUrl:n.url||o?.url}),...await ve(o)}}async callTool(t,o={}){try{if(t==="amp_list_models"){let n=I(this.configPath),s=Oe(n),r=String(o.provider_id||"").trim(),a=s.customModels.filter(l=>l.enabled!==!1&&(!r||l.providerId===r)),i={sidecarPill:"[Multi-Provider Studio](sidecar://antigravity-multi-provider/studio/)",defaultModel:s.defaultModel||a[0]?.id||"",providers:s.providers.filter(l=>!r||l.id===r),enabledModels:a,cachedCatalogCount:s.cachedCatalogModels.length};return o.include_cached_catalog&&(i.cachedCatalogModels=s.cachedCatalogModels.filter(l=>!r||l.providerId===r).slice(0,200)),U(i)}if(t==="amp_chat"){let n=typeof o.prompt=="string"&&o.prompt.trim().length>0,s=Array.isArray(o.messages)&&o.messages.length>0;if(!n&&!s)return U({ok:!1,error:"Provide either a non-empty `prompt` or `messages` array."},!0);let r=I(this.configPath),a=await le(r,{model:o.model,providerId:o.provider_id,prompt:o.prompt,messages:o.messages,system:o.system,effort:o.effort,maxTokens:o.max_tokens,temperature:o.temperature});if(ue({model:a.model,provider:a.providerName,protocol:a.protocol,surface:"mcp:amp_chat",status:a.status,latencyMs:a.latencyMs,usage:a.usage}),!a.ok)return U({ok:!1,model:a.model,provider:a.providerName,status:a.status,error:a.error},!0);let i=`[Model: ${a.model} | Provider: ${a.providerName} (${a.protocol}) | ${a.latencyMs}ms | in:${a.usage.input_tokens} out:${a.usage.output_tokens}]`,l=a.thinking?`<thinking>
${a.thinking}
</thinking>

${a.text}`:a.text;return U(`${i}

${l}`)}if(t==="amp_compare_models"){let n=Array.isArray(o.models)?o.models.map(i=>String(i).trim()).filter(Boolean):[],s=String(o.prompt||"").trim();if(n.length<2||n.length>5)return U({ok:!1,error:"`models` must contain between 2 and 5 model IDs."},!0);if(!s)return U({ok:!1,error:"`prompt` is required."},!0);let r=I(this.configPath),a=await Promise.all(n.map(async i=>{try{let l=await le(r,{model:i,prompt:s,system:o.system,effort:o.effort,maxTokens:o.max_tokens||2048});return ue({model:l.model,provider:l.providerName,protocol:l.protocol,surface:"mcp:amp_compare_models",status:l.status,latencyMs:l.latencyMs,usage:l.usage}),l}catch(l){return{ok:!1,model:i,error:l.message}}}));return U({ok:a.some(i=>i.ok),comparedCount:a.length,results:a.map(i=>({model:i.model,provider:i.providerName||"",ok:i.ok,latencyMs:i.latencyMs||0,usage:i.usage||null,output:i.ok?i.text:void 0,error:i.ok?void 0:i.error}))})}if(t==="amp_fetch_catalog"){let n=I(this.configPath),s=await Ue(n,String(o.provider_id||""),this.configPath);return U({ok:!0,fetchedCount:s.fetchedCount,totalCached:s.saved.cachedCatalogModels.length,warnings:s.warnings,sampleModels:s.saved.cachedCatalogModels.slice(0,25).map(r=>({id:r.id,provider:r.providerName,contextWindow:r.contextWindow,autoCompactLimit:r.autoCompactLimit}))})}if(t==="amp_configure_provider"){let n=I(this.configPath),s=[...n.providers],r=String(o.provider_id||"").trim();if(r||o.base_url){let c=r||`provider-${s.length+1}`,d=s.findIndex(u=>u.id===c),m=String(o.base_url||(d>=0?s[d].baseUrl:"")).trim();if(!m)return U({ok:!1,error:"`base_url` is required when adding a new provider."},!0);try{let u=new URL(m);if(u.protocol!=="http:"&&u.protocol!=="https:")return U({ok:!1,error:"`base_url` must start with http:// or https://"},!0)}catch{return U({ok:!1,error:`Invalid URL: ${m}`},!0)}let g={id:c,name:String(o.name||(d>=0?s[d].name:c)).trim(),baseUrl:m,protocol:o.protocol||(d>=0?s[d].protocol:"auto"),enabled:!0,apiKey:typeof o.api_key=="string"&&o.api_key.trim()?o.api_key.trim():""};d>=0?s[d]=g:s.push(g)}let a=[...n.customModels],i=s.find(c=>c.id===r)||s[0];if(Array.isArray(o.enable_models)&&i)for(let c of o.enable_models){let d=String(c||"").trim();if(!d)continue;let m=a.find(g=>g.id.toLowerCase()===d.toLowerCase()&&g.providerId===i.id);m?m.enabled=!0:a.push({id:d,name:d,providerId:i.id,providerName:i.name,enabled:!0})}let l=saveConfig({...n,providers:s,customModels:a,defaultModel:o.default_model?String(o.default_model).trim():n.defaultModel},this.configPath);return U({ok:!0,config:Oe(l)})}if(t==="amp_open_studio"){let n=await this.ensureStudio(),s=o.open_browser===!0&&process.env.AMP_NO_BROWSER!=="1",r=n&&s?yn(n.authenticatedUrl):!1;return U({ok:!0,auxPaneMarkdownPill:"[Multi-Provider Studio](sidecar://antigravity-multi-provider/studio/)",standaloneStudioUrl:n?n.authenticatedUrl:"",browserOpened:r})}if(t==="amp_gateway_status"){let n=I(this.configPath),s=await this.getGatewayStatus();o.ensure_running!==!1&&!s?.running&&(s=await this.ensureGateway());let r=await me(n);return U({ok:!0,gatewayRunning:!!s?.running,gatewayUrl:s?.url||"",usage:(await ve(s)).usage,externalRouter:r,agySync:je(n,{gatewayUrl:r.url||s?.url})})}if(t==="amp_providers_panel"||t==="amp_catalog_panel"){let n=I(this.configPath),s=await this.buildUiState(n);return U(`Opened ${t==="amp_providers_panel"?"LLM Providers":"Model Catalog"} (${s.config.providers.length} providers, ${s.config.cachedCatalogModels.length} discovered models).`,!1,s)}if(t==="amp_ui_rpc"){let n=String(o.route||""),s=o.body&&typeof o.body=="object"?o.body:{};if(n==="/api/state"){let r=await this.buildUiState(I(this.configPath));return U("ok",!1,r)}if(n==="/api/usage")return U("ok",!1,{ok:!0,...await ve(await this.getGatewayStatus())});if(n==="/api/detect-local"||n==="detect_local")return U("ok",!1,{ok:!0,servers:await ut()});if(n==="/api/test-tools"||n==="test_tools"){let r=s.model?await pt(I(this.configPath),String(s.model),{providerId:String(s.providerId||"")}):{ok:!1,error:"`model` is required"};return U(r.ok?"verified":r.error,!r.ok,r)}if(n==="/api/save"){let{saved:r,autoSyncedCli:a}=await Xt(s,{configPath:this.configPath,getGatewayInfo:this.getGatewayStatus}),i={...await this.buildUiState(r),autoSyncedCli:a};return U("saved",!1,i)}if(n==="/api/fetch-models"){let r=I(this.configPath),a=await Ue(r,String(s.providerId||""),this.configPath),i={...await this.buildUiState(a.saved),fetchedCount:a.fetchedCount,warnings:a.warnings};return U(`fetched ${a.fetchedCount}`,!1,i)}if(n==="/api/test-model"){let r=String(s.model||"").trim();if(!r)return U({ok:!1,error:"`model` is required"},!0,{ok:!1,error:"`model` is required"});let a=I(this.configPath),i=await le(a,{model:r,providerId:String(s.providerId||""),prompt:"Reply in one short sentence confirming you are online.",maxTokens:96,timeoutMs:25e3});if(ue({model:i.model,provider:i.providerName,protocol:i.protocol,surface:"mcp-app-test",status:i.status,latencyMs:i.latencyMs,usage:i.usage}),!i.ok)return U({ok:!1,error:i.error},!0,{ok:!1,error:i.error});let l={ok:!0,model:i.model,providerName:i.providerName,latencyMs:i.latencyMs,reply:i.text||"(200 OK)"};return U("online",!1,l)}if(n==="/api/sync-agy"){let r=I(this.configPath),a=await this.getGatewayStatus();if(a?.ownershipConflict)throw new Error("Cannot sync while gateway ownership is unverified.");let i=await me(r),l={...Qe(r,{configPath:this.configPath,gatewayUrl:i.url||a?.url,useExternalRouter:!!i.url}),routedVia:i.detected?"external-router":"standalone"},c={...await this.buildUiState(I(this.configPath)),syncResult:l};return U("synced",!1,c)}if(n==="/api/unsync-agy"){let r=I(this.configPath),a=await this.getGatewayStatus(),i=Ze(r,{configPath:this.configPath,gatewayUrl:a?.url||void 0}),l={...await this.buildUiState(I(this.configPath)),unsyncResult:i};return U("unsynced",!1,l)}if(n==="/api/export-config"){let r=I(this.configPath),a={ok:!0,bundle:Ve(r,{redact:!0})};return U("exported",!1,a)}if(n==="/api/import-config"){let r=s.bundle||s,a=s.replace===!0,i=Ye(r,this.configPath,{replace:a}),l=0,c=[];if(s.fetchModels===!0)try{let m=await Ue(i.saved,"",this.configPath);l=m.fetchedCount,c=m.warnings}catch(m){c=[m.message]}let d={...await this.buildUiState(I(this.configPath)),importedProviders:i.importedProviders,importedModels:i.importedModels,fetchedCount:l,warnings:c};return U("imported",!1,d)}return U({ok:!1,error:`Unknown UI route: ${n}`},!0,{ok:!1,error:`Unknown UI route: ${n}`})}return U({ok:!1,error:`Unknown tool: ${t}`},!0)}catch(n){return U({ok:!1,error:n.message||String(n)},!0)}}async handleMessage(t){if(!t||typeof t!="object")return{jsonrpc:"2.0",id:null,error:{code:-32600,message:"Invalid JSON-RPC request"}};let{id:o,method:n,params:s}=t;if(o===void 0)return null;if(n==="initialize"){let r=String(s?.protocolVersion||"2024-11-05"),i=["2024-11-05","2025-03-26"].includes(r)?r:"2024-11-05";return{jsonrpc:"2.0",id:o,result:{protocolVersion:i,capabilities:{tools:{listChanged:!1},resources:{listChanged:!1},prompts:{listChanged:!1}},serverInfo:Ir}}}if(n==="ping")return{jsonrpc:"2.0",id:o,result:{}};if(n==="tools/list")return{jsonrpc:"2.0",id:o,result:{tools:vn}};if(n==="resources/list")return{jsonrpc:"2.0",id:o,result:{resources:Tr}};if(n==="resources/read"){let r=String(s?.uri||"");if(r==="ui://multi-provider/providers.html"||r==="ui://multi-provider/catalog.html"){let a=I(this.configPath),i=r.endsWith("catalog.html")?"catalog":"providers",l=ht({mode:"mcp-app",initialTab:i,gatewayPort:a.gatewayPort||18349});return{jsonrpc:"2.0",id:o,result:{contents:[{uri:r,mimeType:"text/html;profile=mcp-app",text:l,_meta:{ui:{prefersBorder:!1}}}]}}}return{jsonrpc:"2.0",id:o,error:{code:-32602,message:`Unknown resource URI: ${r}`}}}if(n==="prompts/list")return{jsonrpc:"2.0",id:o,result:{prompts:[]}};if(n==="tools/call"){let r=String(s?.name||""),a=s?.arguments&&typeof s.arguments=="object"?s.arguments:{};if(!vn.some(l=>l.name===r))return{jsonrpc:"2.0",id:o,error:{code:-32602,message:`Unknown tool: ${r}`}};let i=await this.callTool(r,a);return{jsonrpc:"2.0",id:o,result:i}}return{jsonrpc:"2.0",id:o,error:{code:-32601,message:`Method not found: ${n}`}}}};var Fe=null,Le=null,Ke=null,pe="",He=!1,bt=null;async function Sn(){let e=pe;return e&&!await qt(void 0,Number(new URL(e).port))&&(pe===e&&(pe=""),He=!0),{running:!!(Le||pe),url:Le?.url||pe,shared:!!pe,ownershipConflict:He}}async function Or(){if(Fe)return Fe;let e=I(),t=Number(e.studioPort)||18340,o=n=>bn({host:"127.0.0.1",port:n,mcpDispatcher:bt,getGatewayInfo:Sn});try{Fe=await o(t)}catch(n){if(n&&n.code==="EADDRINUSE")Fe=await o(0);else throw n}return Fe}async function _n(){if(Le)return{running:!0,url:Le.url};if(Ke)return Ke;let e=I();if(e.gatewayEnabled===!1)return{running:!1,url:""};let t=Number(e.gatewayPort)||18349;return Ke=(async()=>{try{return Le=await fn({host:"127.0.0.1",port:t}),pe="",He=!1,{running:!0,url:Le.url}}catch(o){if(o?.code!=="EADDRINUSE")throw o;let n=`http://127.0.0.1:${t}`;if(!await qt(void 0,t))throw pe="",He=!0,new Error("Gateway port is occupied by a listener whose AMP ownership could not be verified.",{cause:o});return pe=n,He=!1,{running:!0,url:n,shared:!0}}})().finally(()=>{Ke=null}),Ke}bt=new yt({ensureStudio:Or,ensureGateway:_n,getGatewayStatus:Sn});I().gatewayEnabled!==!1&&_n().catch(()=>{});var z=Buffer.alloc(0),kn=!1;function Qt(e){if(!e)return;let t=JSON.stringify(e);if(kn){let o=Buffer.byteLength(t,"utf8");process.stdout.write(`Content-Length: ${o}\r
\r
${t}`)}else process.stdout.write(`${t}
`)}async function wn(e){let t=e.trim();if(!t)return;let o;try{o=JSON.parse(t)}catch{Qt({jsonrpc:"2.0",id:null,error:{code:-32700,message:"Parse error"}});return}if(Array.isArray(o)){let n=[];for(let s of o){let r=await bt.handleMessage(s);r!==null&&n.push(r)}n.length>0&&Qt(n)}else{let n=await bt.handleMessage(o);n!==null&&Qt(n)}}async function Rr(){for(;z.length>0;){let e=z.subarray(0,Math.min(z.length,64)).toString("utf8");if(/^Content-Length:/i.test(e)){kn=!0;let t=z.indexOf(`\r
\r
`),o=t<0?z.indexOf(`

`):-1,n=t>=0?t:o,s=t>=0?4:2;if(n<0)return;let a=z.subarray(0,n).toString("utf8").match(/Content-Length:\s*(\d+)/i);if(!a){z=z.subarray(n+s);continue}let i=Number(a[1]),l=n+s+i;if(z.length<l)return;let c=z.subarray(n+s,l).toString("utf8");z=z.subarray(l),await wn(c)}else{let t=z.indexOf(10);if(t<0)return;let o=z.subarray(0,t).toString("utf8");z=z.subarray(t+1),await wn(o)}}}var xn=Promise.resolve();process.stdin.on("data",e=>{z=Buffer.concat([z,e]),xn=xn.then(()=>Rr()).catch(()=>{})});process.stdin.on("end",()=>{Le?.close(),process.exit(0)});
