#!/usr/bin/env node
var X=(e,t,o)=>()=>{if(o)throw o[0];try{return e&&(t=e(e=0)),t}catch(n){throw o=[n],n}};import Ao from"node:crypto";function Ut(){return Ao.randomBytes(32).toString("hex")}function Po(e){return Ge.set(e,(Ge.get(e)||0)+1),()=>{let t=Ge.get(e)-1;t>0?Ge.set(e,t):Ge.delete(e)}}function Mo(e){return e.startsWith(Eo)||Ge.has(e)}function Lo(e){let t=String(e||"").trim();if(!t)return"";if(t.length<=8)return"\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";let o=t.slice(0,Math.min(4,t.indexOf("-")>0?t.indexOf("-")+1:3)),n=t.slice(-4);return`${o}\u2022\u2022\u2022\u2022${n}`}function jt(e,t){if(typeof e!="string"||typeof t!="string")return!1;let o=Buffer.from(e,"utf8"),n=Buffer.from(t,"utf8");return o.length===0||o.length!==n.length?!1:Ao.timingSafeEqual(o,n)}function nr(e){let t={};if(!e||typeof e!="string")return t;for(let o of e.split(";")){let n=o.indexOf("=");if(n<=0)continue;let r=o.slice(0,n).trim(),s=o.slice(n+1).trim();if(r)try{t[r]=decodeURIComponent(s)}catch{t[r]=s}}return t}function Io(e){return`${pt}=${encodeURIComponent(e)}; HttpOnly; SameSite=Strict; Path=/`}function ft(e,t,o={}){let n=o.port?String(o.port):null,r=String(e.headers?.host||"").trim().toLowerCase();if(r){let u=n?new Set([`127.0.0.1:${n}`,`localhost:${n}`,`[::1]:${n}`]):null;if(!(u?u.has(r):/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(r)))return{ok:!1,status:403,reason:"Invalid Host header (loopback required)"}}let s=String(e.headers?.origin||"").trim().toLowerCase();if(s){let u=!1;try{let p=new URL(s);u=p.protocol==="http:"&&(p.hostname==="127.0.0.1"||p.hostname==="localhost"||p.hostname==="[::1]")&&(!n||p.port===n)}catch{u=!1}if(!u)return{ok:!1,status:403,reason:"Cross-origin request forbidden"}}let a=String(e.headers?.["x-amp-token"]||"").trim(),i=String(e.headers?.authorization||"").trim(),l=i.toLowerCase().startsWith("bearer ")?i.slice(7).trim():"",c=nr(e.headers?.cookie||""),d=String(c[pt]||"").trim(),m="";if(o.allowQueryToken)try{let u=new URL(e.url||"/","http://127.0.0.1");m=String(u.searchParams.get("token")||"").trim()}catch{m=""}let g=a||l||d||m;return!g||!jt(g,t)?{ok:!1,status:401,reason:"Missing or invalid Studio authentication token"}:{ok:!0,status:200,usedQueryToken:!!(!a&&!l&&!d&&m)}}var pt,Eo,Ge,Co,tt=X(()=>{pt="amp_agy_session",Eo="amp-studio-",Ge=new Map;Co=()=>Eo+Ut()});function de(e){let t=typeof e=="string"&&/^http:\/\/127\.0\.0\.1:([0-9]{1,5})$/.exec(e),o=t?Number(t[1]):0;if(!o||o>65535||t[0]!==e)throw new Error("Expected a loopback HTTP URL in the form http://127.0.0.1:<port> with no path, credentials, query, or fragment.");return`http://127.0.0.1:${o}`}async function ue(e={},{probeUrl:t,fetchImpl:o=fetch,timeoutMs:n=500}={}){let r=e?.routing;if(r?.autoDetectExternalRouter===!1&&!r.externalRouterUrl&&!t)return{detected:!1,url:"",reason:"disabled"};let s;try{s=de(t||r?.externalRouterUrl||rr)}catch{return{detected:!1,url:"",reason:"invalid_url"}}try{let a=await o(`${s}/__router/api/health`,{redirect:"error",signal:AbortSignal.timeout(n)});if(!a.ok)return await a.body?.cancel(),{detected:!1,url:"",reason:"http_error"};let i=await a.json().catch(()=>null);return i?.ok!==!0||typeof i.service!="string"||!i.service.length?{detected:!1,url:"",reason:"invalid_health"}:{detected:!0,url:s,service:i.service,version:typeof i.version=="string"?i.version:"",byomEnabled:(i.byomEnabled??i.antigravityByomEnabled)===!0,nativeSplitEnabled:(i.nativeSplitEnabled??i.antigravityNativeSplitEnabled)===!0}}catch{return{detected:!1,url:"",reason:"unreachable"}}}async function To(e={},t={}){if(t.standalone!==!0&&!t.gatewayUrl){let o=await ue(e,t);if(o.detected)return{url:o.url,routedVia:"external-router",router:o}}return{url:de(t.gatewayUrl||`http://127.0.0.1:${e?.gatewayPort||18349}`),routedVia:"standalone"}}var rr,Ce=X(()=>{rr="http://127.0.0.1:18317"});function mt(e){let t=new Set,o=[];for(let n of Array.isArray(e)?e:[]){let r=String(n||"").toLowerCase().trim();!r||t.has(r)||(t.add(r),o.push(r))}return o.sort((n,r)=>{let s=Oo.indexOf(n),a=Oo.indexOf(r);return s>=0&&a>=0?s-a:s>=0?-1:a>=0?1:0})}function Dt(e){return String(e||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}function $o(e){let t=e.match(/^(.+)-(minimal|low|medium|high|xhigh|max)$/i);return t?{id:t[1],effort:t[2].toLowerCase()}:{id:e,effort:""}}function ot(e,t){let o=String(e||"").trim().replace(/\/+$/,"");if(!o)throw new Error("Provider baseUrl is empty");let n="/"+String(t||"").trim().replace(/^\/+/,"");return/\/(v1|openai)$/i.test(o)&&n.startsWith("/v1/")?o+n.slice(3):/\/v1beta$/i.test(o)&&n.startsWith("/v1beta/")?o+n.slice(7):/\/v1$/i.test(o)&&n.startsWith("/v1beta/")?o.replace(/\/v1$/i,"")+n:o+n}function Pe(e){let t=typeof e=="string"?{id:e}:e||{};if(t.reasoning===!1||t.supports_reasoning===!1||t.reasoning_type==="none"||t.reasoningType==="none")return{reasoningType:"none",effortLevels:[],defaultEffort:"medium"};let o=t.effortLevels||t.effort_levels||t.reasoning_efforts||t.supported_effort_levels||t.capabilities?.effort_levels;if(Array.isArray(o)&&o.length>0){let n=mt(o);if(n.length>0)return{reasoningType:"effort",effortLevels:n,defaultEffort:t.defaultEffort||t.default_effort||(n.includes("high")?"high":n[0])}}return{reasoningType:"effort",effortLevels:[...sr],defaultEffort:t.defaultEffort||"high"}}function Me(e){let t=typeof e=="string"?{id:e}:e||{},o=String(t.id||"").trim().toLowerCase(),n=Number(t.inputTokenLimit||t.contextWindow||t.context_window||t.context_length||t.max_context_length||t.max_input_tokens||t.top_provider?.context_length||t.runtime?.max_input_tokens||0),r=Number(t.autoCompactLimit||t.auto_compact_token_limit||t.runtime?.auto_compact_token_limit||0),s=Number(t.outputTokenLimit||t.maxOutputTokens||t.max_completion_tokens||t.max_output_tokens||t.top_provider?.max_completion_tokens||0),a=n>0?n:0;a<=0&&(o.includes("gemini-")||o.includes("1m")||o.includes("qwen3")&&o.includes("max")?a=1048576:o.includes("claude-opus")||o.includes("claude-sonnet")?a=2e5:o.includes("gpt-5")||o.includes("gpt-6")||o.includes("o3")||o.includes("o4")?a=272e3:o.includes("swe-2")||o.includes("kimi")||o.includes("minimax")?a=262144:o.includes("deepseek")||o.includes("llama")||o.includes("mistral")||o.includes("qwen")?a=131072:a=2e5);let i=r>0?Math.min(a,r):Math.round(a*.9),l=s>0?s:64e3;return{contextWindow:a,autoCompactLimit:i,maxOutputTokens:l}}function Ro(e,t,o){let n=new Map,r=Array.isArray(t?.models)?t.models:[];for(let l of r){if(!l||!l.name)continue;let c=String(l.name).replace(/^models\//i,"").trim();c&&(n.set(c,l),n.set(c.toLowerCase(),l))}let s=[];Array.isArray(e?.data)?s=e.data:Array.isArray(e?.models)?s=e.models.map(l=>({...l,id:l.id||String(l.name||"").replace(/^models\//i,"")})):Array.isArray(e)&&(s=e);let a=new Set,i=[];for(let l of s){if(!l)continue;let c=String(l.id||l.name||"").replace(/^models\//i,"").trim();if(!c||a.has(c.toLowerCase()))continue;a.add(c.toLowerCase());let d=n.get(c)||n.get(c.toLowerCase())||null,m={...l,id:c,inputTokenLimit:d?.inputTokenLimit||l.inputTokenLimit,outputTokenLimit:d?.outputTokenLimit||l.outputTokenLimit},g=Me(m),u=Pe(m);i.push({id:c,name:String(l.display_name||d?.displayName||c).trim(),ownedBy:String(l.owned_by||(c.includes("/")?c.split("/")[0]:o.name||o.id)),providerId:o.id,providerName:o.name||o.id,contextWindow:g.contextWindow,autoCompactLimit:g.autoCompactLimit,maxOutputTokens:g.maxOutputTokens,reasoningType:u.reasoningType,effortLevels:u.effortLevels,defaultEffort:u.defaultEffort})}if(r.length>0)for(let l of r){let c=String(l?.name||"").replace(/^models\//i,"").trim();if(!c||a.has(c.toLowerCase()))continue;a.add(c.toLowerCase());let d=Me({...l,id:c}),m=Pe({...l,id:c});i.push({id:c,name:String(l.displayName||c).trim(),ownedBy:o.name||o.id,providerId:o.id,providerName:o.name||o.id,contextWindow:d.contextWindow,autoCompactLimit:d.autoCompactLimit,maxOutputTokens:d.maxOutputTokens,reasoningType:m.reasoningType,effortLevels:m.effortLevels,defaultEffort:m.defaultEffort})}return i}var sr,Oo,Bt,Gt=X(()=>{sr=["low","medium","high","xhigh"],Oo=["minimal","low","medium","high","xhigh","max"],Bt=["orchestrator","executor"]});import Le from"node:fs";import ir from"node:os";import nt from"node:path";import{randomUUID as ar}from"node:crypto";function Ie(){return process.env.GEMINI_HOME&&String(process.env.GEMINI_HOME).trim()?nt.resolve(String(process.env.GEMINI_HOME).trim()):nt.join(ir.homedir(),".gemini")}function Fe(){return process.env.AMP_CONFIG_PATH&&String(process.env.AMP_CONFIG_PATH).trim()?nt.resolve(String(process.env.AMP_CONFIG_PATH).trim()):nt.join(Ie(),"antigravity-multi-provider.json")}function lr(){let e=String(process.env.AMP_PROVIDER_BASE_URL||"").trim(),t=String(process.env.AMP_PROVIDER_API_KEY||"").trim(),o=String(process.env.AMP_PROVIDER_NAME||"Primary Gateway").trim(),n=String(process.env.AMP_PROVIDER_PROTOCOL||"auto").trim().toLowerCase(),r=String(process.env.AMP_DEFAULT_MODEL||"").trim(),s=Number(process.env.AMP_STUDIO_PORT)||18340,a=Number(process.env.AMP_GATEWAY_PORT)||18349,i=[];e&&i.push({id:"default-provider",name:o||"Primary Gateway",baseUrl:e.replace(/\/+$/,""),apiKey:t,protocol:["auto","openai","anthropic"].includes(n)?n:"auto",enabled:!0});let l=[];if(r&&i.length>0){let c=Me(r),d=Pe(r);l.push({id:r,name:r,providerId:i[0].id,providerName:i[0].name,contextWindow:c.contextWindow,autoCompactLimit:c.autoCompactLimit,maxOutputTokens:c.maxOutputTokens,reasoningType:d.reasoningType,effortLevels:d.effortLevels,defaultEffort:d.defaultEffort,enabled:!0})}return{version:1,studioPort:s,gatewayPort:a,gatewayEnabled:!0,defaultModel:r||"",providers:i,customModels:l,cachedCatalogModels:[]}}function No(e,t=0){let o=String(e?.id||`provider-${t+1}`).trim()||`provider-${t+1}`,n=String(e?.name||o).trim(),r=String(e?.baseUrl||"").trim().replace(/\/+$/,""),s=String(e?.protocol||"auto").trim().toLowerCase();return{id:o,name:n,baseUrl:r,apiKey:typeof e?.apiKey=="string"?e.apiKey.trim():"",protocol:["auto","openai","anthropic"].includes(s)?s:"auto",enabled:e?.enabled!==!1}}function Uo(e,t){let o=String(e?.id||"").trim();if(!o)return null;let n=Me(e),r=Pe(e),s=String(e?.providerId||"").trim(),a=t.get(s)||Array.from(t.values())[0]||null;return{id:o,name:String(e?.name||o).trim(),alias:Dt(e?.alias)||Dt(o)||"model",roles:Array.isArray(e?.roles)?Bt.filter(i=>e.roles.includes(i)):[...Bt],...typeof(e?.supportsImages??e?.multimodal)=="boolean"?{supportsImages:e.supportsImages??e.multimodal}:{},providerId:a?a.id:s||"default-provider",providerName:a?a.name:String(e?.providerName||"Provider"),contextWindow:Number(e?.contextWindow)>0?Number(e.contextWindow):n.contextWindow,autoCompactLimit:Number(e?.autoCompactLimit)>0?Number(e.autoCompactLimit):n.autoCompactLimit,maxOutputTokens:Number(e?.maxOutputTokens)>0?Number(e.maxOutputTokens):n.maxOutputTokens,reasoningType:e?.reasoningType||r.reasoningType,effortLevels:Array.isArray(e?.effortLevels)?mt(e.effortLevels):r.effortLevels,defaultEffort:String(e?.defaultEffort||r.defaultEffort),enabled:e?.enabled!==!1}}function pe(e){let t=lr(),o=e&&typeof e=="object"?e:{},n=Array.isArray(o.providers)?o.providers:t.providers,r=[],s=new Set;for(let u=0;u<n.length;u++){let p=No(n[u],u);!p.baseUrl&&!p.name||(s.has(p.id)&&(p.id=`${p.id}-${u+1}`),s.add(p.id),r.push(p))}let a=new Map(r.map(u=>[u.id,u])),i=Array.isArray(o.customModels)?o.customModels:t.customModels,l=[],c=new Set;for(let u of i){let p=Uo(u,a);if(!p)continue;let f=`${p.providerId}::${p.id.toLowerCase()}`;c.has(f)||(c.add(f),l.push(p))}let d=new Set,m=new Set(l.map(u=>u.alias));for(let u of l){let p=u.alias;for(let f=2;d.has(u.alias);f++){let y=`${p}-${f}`;m.has(y)||(u.alias=y)}d.add(u.alias)}let g=Array.isArray(o.cachedCatalogModels)?o.cachedCatalogModels.filter(u=>u&&u.id).map(u=>{let p=Me(u),f=Pe(u);return{id:String(u.id).trim(),name:String(u.name||u.id).trim(),ownedBy:String(u.ownedBy||u.owned_by||u.providerName||""),providerId:String(u.providerId||""),providerName:String(u.providerName||""),contextWindow:Number(u.contextWindow)>0?Number(u.contextWindow):p.contextWindow,autoCompactLimit:Number(u.autoCompactLimit)>0?Number(u.autoCompactLimit):p.autoCompactLimit,maxOutputTokens:Number(u.maxOutputTokens)>0?Number(u.maxOutputTokens):p.maxOutputTokens,reasoningType:u.reasoningType||f.reasoningType,effortLevels:Array.isArray(u.effortLevels)?mt(u.effortLevels):f.effortLevels,defaultEffort:u.defaultEffort||f.defaultEffort}}):[];return{version:1,studioPort:Number(o.studioPort)>0?Number(o.studioPort):t.studioPort,gatewayPort:Number(o.gatewayPort)>0?Number(o.gatewayPort):t.gatewayPort,gatewayEnabled:o.gatewayEnabled!==!1,defaultModel:String(o.defaultModel??t.defaultModel??"").trim(),providers:r,customModels:l,cachedCatalogModels:g,routing:{backgroundModel:String(o.routing?.backgroundModel||"").trim(),multimodalModel:String(o.routing?.multimodalModel||"").trim(),promptCacheControl:o.routing?.promptCacheControl!==!1,unlockOrchestrator:o.routing?.unlockOrchestrator===!0,externalRouterUrl:o.routing?.externalRouterUrl==null||o.routing.externalRouterUrl===""?"":de(o.routing.externalRouterUrl),autoDetectExternalRouter:o.routing?.autoDetectExternalRouter!==!1},ideSettingsPath:String(o.ideSettingsPath||"").trim(),agyCliSettingsPath:String(o.agyCliSettingsPath||"").trim(),syncedAgyModelKeys:Array.isArray(o.syncedAgyModelKeys)?o.syncedAgyModelKeys.map(u=>String(u||"").trim()).filter(Boolean):[]}}function re(e,t){let o=nt.dirname(e);Le.mkdirSync(o,{recursive:!0,mode:448});let n=`${e}.${ar()}.tmp`;try{Le.writeFileSync(n,t,{mode:384,flag:"wx"}),Le.renameSync(n,e)}finally{Le.existsSync(n)&&Le.unlinkSync(n)}}function jo(e,t){re(e,JSON.stringify(t,null,2)+`
`)}function Bo(e,t){if(!e?.apiKey)return"";try{let o=new URL(t);if(["http:","https:"].includes(o.protocol)&&o.origin===new URL(e.baseUrl).origin)return e.apiKey}catch{}return""}function M(e){let t=e||Fe();try{if(Le.existsSync(t)){let n=JSON.parse(Le.readFileSync(t,"utf8"));if(n?.routing?.externalRouterUrl!=null&&n.routing.externalRouterUrl!=="")try{de(n.routing.externalRouterUrl)}catch{n.routing={...n.routing,externalRouterUrl:"",autoDetectExternalRouter:!1}}return pe(n)}}catch{}let o=pe({});try{jo(t,o)}catch{}return o}function Ke(e,t){let o=t||Fe(),n=M(o),r=new Map(n.providers.map(i=>[i.id,i])),s={...n,...e||{},routing:{...n.routing,...e?.routing}};Array.isArray(e?.providers)&&(s.providers=e.providers.map((i,l)=>{let c=String(i?.id||`provider-${l+1}`).trim(),d=Bo(r.get(c),i?.baseUrl),m=typeof i?.apiKey=="string"?i.apiKey.trim():"",g=m.includes("\u2022\u2022\u2022\u2022"),u=d;return i?.clearApiKey===!0?u="":m&&!g&&(u=m),{...i,id:c,apiKey:u}}));let a=pe(s);return jo(o,a),a}function be(e){let t=pe(e);return{...t,providers:t.providers.map(o=>{let n=!!(o.apiKey&&o.apiKey.length>0);return{id:o.id,name:o.name,baseUrl:o.baseUrl,protocol:o.protocol,enabled:o.enabled,hasApiKey:n,apiKeyMasked:n?Lo(o.apiKey):""}})}}function He(e,{redact:t=!1}={}){let o=pe(e);return{format:"antigravity-multi-provider-bundle",version:1,exportedAt:new Date().toISOString(),redacted:!!t,defaultModel:o.defaultModel,routing:o.routing,providers:o.providers.map(n=>({id:n.id,name:n.name,baseUrl:n.baseUrl,apiKey:t?"":n.apiKey||"",protocol:n.protocol,enabled:n.enabled!==!1})),customModels:o.customModels.map(n=>({id:n.id,name:n.name,alias:n.alias,roles:n.roles,...n.supportsImages!==void 0?{supportsImages:n.supportsImages}:{},providerId:n.providerId,providerName:n.providerName,contextWindow:n.contextWindow,autoCompactLimit:n.autoCompactLimit,maxOutputTokens:n.maxOutputTokens,reasoningType:n.reasoningType,effortLevels:n.effortLevels,defaultEffort:n.defaultEffort,enabled:n.enabled!==!1}))}}function qe(e,t,{replace:o=!1}={}){if(!e||typeof e!="object")throw new Error("Invalid config bundle: expected JSON object");let n=Array.isArray(e.providers)?e.providers:[],r=Array.isArray(e.customModels)?e.customModels:[];if(n.length===0&&r.length===0)throw new Error("Config bundle contains no providers or customModels");for(let g of n){let u=String(g?.baseUrl||"").trim();if(!u)throw new Error(`Provider '${g?.name||g?.id||"unknown"}' is missing baseUrl`);let p;try{p=new URL(u)}catch{throw new Error(`Invalid provider baseUrl: ${u}`)}if(p.protocol!=="http:"&&p.protocol!=="https:")throw new Error(`Provider baseUrl must use http:// or https://: ${u}`)}let s=M(t),a=new Map(s.providers.map(g=>[g.id,g])),i=new Map(o?[]:a);for(let g=0;g<n.length;g++){let u=No(n[g],g),p=n[g]?.clearApiKey===!0?"":u.apiKey&&!u.apiKey.includes("\u2022\u2022\u2022\u2022")?u.apiKey:Bo(a.get(u.id),u.baseUrl);i.set(u.id,{...u,apiKey:p,clearApiKey:!p})}let l=Array.from(i.values()),c=g=>`${String(g.providerId||"").toLowerCase()}::${String(g.id||"").toLowerCase()}`,d=new Map(o?[]:s.customModels.map(g=>[c(g),g]));for(let g of r){let u=Uo(g,i);u&&d.set(c(u),u)}return{saved:Ke({providers:l,customModels:Array.from(d.values()),routing:e.routing,defaultModel:String(e.defaultModel||s.defaultModel||"").trim()},t),importedProviders:n.length,importedModels:r.length}}function Ft(e){return String(e||"").trim().replace(/^gemini-api:\/\//i,"").replace(/^https?:\/{1,2}(?:127\.0\.0\.1|localhost)(?::\d+)?\//i,"").replace(/^(?:v1(?:beta|alpha|internal)\/)?models\//i,"")}function We(e,t,o=""){let n=pe(e),r=n.providers.filter(_=>_.enabled!==!1&&_.baseUrl);if(r.length===0)throw new Error("No enabled LLM providers configured. Open Multi-Provider Studio or call amp_configure_provider first.");let s=Ft(t||n.defaultModel);if(s||(s=n.customModels.find(b=>b.enabled&&r.some(h=>h.id===b.providerId))?.id||n.cachedCatalogModels.find(b=>r.some(h=>h.id===b.providerId))?.id||""),!s)throw new Error("No target model specified and no default model configured.");let a=/^byom\//i.test(s);a&&(s=s.slice(5));let i=_=>r.some(b=>b.id===_.providerId)&&(!o||_.providerId===o),l=_=>!o||_.providerId===o,c=n.customModels.filter(l),d=n.cachedCatalogModels.filter(l),m=_=>_.find(b=>b.enabled!==!1&&i(b))||_[0],g=_=>{let b=_.toLowerCase();return a?c.find(h=>h.alias===b)||m(c.filter(h=>h.id.toLowerCase()===b)):m(c.filter(h=>h.id.toLowerCase()===b))||c.find(h=>h.alias===b)||m(d.filter(h=>h.id.toLowerCase()===b))},u=$o(s),p=g(s),f=p||u.effort&&g(u.id);if(a&&!f||f&&(f.enabled===!1||!i(f))||o&&!r.some(_=>_.id===o))throw new Error("Requested model or provider is not enabled.");let y=o||f?.providerId||"",v=r.find(_=>_.id===y)||r[0],x=f||{id:s,name:s,providerId:v.id,providerName:v.name,...Me(s),...Pe(s)};return{modelId:f?.id||s,provider:v,modelMeta:x,effort:!p&&f?u.effort:""}}var ce=X(()=>{tt();Ce();Gt()});import{isDeepStrictEqual as cr}from"node:util";function Kt(e){let t=(e||"").replace(/^\uFEFF/,"").match(Do)?.filter(n=>!Go(n))||[];if(!t.length)return{};let o=JSON.parse(t.filter((n,r)=>n!==","||!["}","]"].includes(t[r+1])).join(" "));if(!o||typeof o!="object"||Array.isArray(o))throw new Error("Settings must contain a JSON object.");return o}function dr(e){let t=[...e.matchAll(Do)].filter(([r])=>!Go(r)),o=[],n=1;for(;t[n]?.[0]!=="}";){let r=t[n++];n++;let s=t[n++];if(s[0]==="{"||s[0]==="["){let l=1;for(;l;){let[c]=t[n++];(c==="{"||c==="[")&&l++,(c==="}"||c==="]")&&l--}}let a=t[n-1].index+t[n-1][0].length,i=t[n]?.[0]===","?t[n++].index:null;o.push({name:JSON.parse(r[0]),start:r.index,value:s.index,end:a,comma:i})}return{entries:o,open:t[0].index}}function V(e,t,o,n){let r=Kt(e),s=/^[\s\uFEFF]*$/.test(e||"")?`{}
`:e,a=/^\s*(?:\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|\s)*$/.test(s)?`${s}
{}
`:s,{entries:i,open:l}=dr(a),c=i.filter(y=>y.name===t);if(c.length>1)throw new Error("Duplicate AMP-owned setting.");if(!n&&cr(r[t],o))return e;let d=c[0];if(d){if(o!==void 0||n){let x=a.slice(d.value,d.end);return a.slice(0,d.value)+(n?n(x):JSON.stringify(o))+a.slice(d.end)}let y=d.comma??i[i.indexOf(d)-1]?.comma;return[[d.start,d.end],...y==null?[]:[[y,y+1]]].sort((x,_)=>_[0]-x[0]).reduce((x,[_,b])=>x.slice(0,_)+x.slice(b),a)}if(o===void 0&&!n)return e;let m=i[0],g=m?a.lastIndexOf(`
`,m.start-1)+1:-1,u=m&&/^[ \t]*$/.test(a.slice(g,m.start))?a.slice(g,m.start):"  ",p=a.includes(`\r
`)?`\r
`:`
`,f=`${p}${u}${JSON.stringify(t)}: ${n?n("{}"):JSON.stringify(o)}${m?",":p}`;return a.slice(0,l+1)+f+a.slice(l+1)}var Do,Go,Fo=X(()=>{Do=/"(?:\\[\s\S]|[^"\\])*"|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|[{}[\]:,]|[^\s{}[\]:,"/]+|\S/g,Go=e=>e.startsWith("//")||e.startsWith("/*")});import{execFileSync as gt}from"node:child_process";import Q from"node:fs";import ur from"node:os";import H from"node:path";import{fileURLToPath as pr}from"node:url";import{isDeepStrictEqual as Ko}from"node:util";function Z(e){try{return Q.readFileSync(e,"utf8")}catch(t){if(t.code==="ENOENT")return null;throw t}}function me(e){try{return Kt(e)}catch{throw new Error("Settings contain invalid JSON or JSONC and were left unchanged.")}}function xe(e,t,o,n=!1){if(t===o)return!1;if(n){Q.mkdirSync(H.dirname(e),{recursive:!0,mode:448});try{Q.writeFileSync(`${e}.bak-amp`,t??`{}
`,{flag:"wx",mode:384})}catch(r){if(r.code!=="EEXIST")throw r}}return re(e,o),!0}function Se(e,t){return de(t.gatewayUrl||t.externalRouterUrl||`http://127.0.0.1:${e?.gatewayPort||18349}`)}function fr(e="",t=Ie()){let o=e||process.env.AMP_AGY_CLI_SETTINGS_PATH||process.env.AGY_CLI_SETTINGS_PATH;return o?H.resolve(o):H.join(t,"antigravity-cli","settings.json")}function mr(e="",t=process.platform){let o=e||process.env.AMP_IDE_SETTINGS_PATH;if(o)return H.resolve(o);let n=ur.homedir(),r=t==="win32"?process.env.APPDATA||H.join(n,"AppData","Roaming"):t==="darwin"?H.join(n,"Library","Application Support"):process.env.XDG_CONFIG_HOME||H.join(n,".config");return H.join(r,"Antigravity IDE","User","settings.json")}function Wo(e,t){return`gemini-api://${t}/models/${encodeURIComponent(e)}`}function gr(e,{gatewayUrl:t="http://127.0.0.1:18349"}={}){let o=String(e.name||e.id).trim(),n=String(e.providerName||"").trim();return{modelName:Wo(e.id,t),label:n&&!o.toLowerCase().includes(n.toLowerCase())?`${o} (${n})`:o}}function Jo(e){return Array.isArray(e)?e.map(t=>({entry:t})):ae(e)?Object.entries(e).map(([t,o])=>({legacyKey:t,entry:ae(o)?{...o,modelName:o.modelName||`gemini-api://${t}`,label:o.label||t}:{modelName:typeof o=="string"?o:`gemini-api://${t}`,label:t}})):[]}function zo(e,t){let o=new Map;for(let n of e.syncedAgyModelKeys){for(let r of[n,Wo(n,t),`gemini-api://${n}`])o.set(r,n);if(n.startsWith("gemini-api://"))try{o.set(n,decodeURIComponent(new URL(n.slice(13)).pathname.slice(8)))}catch{}}return o}function Vo(e,t,o){let n=pe(e),r=qo(n,t),s=Se(n,t),a=Z(r),i=me(a),l=`${r}.amp-pending-ownership.json`,c=Z(l),d=c===null?[]:JSON.parse(c)?.modelNames;if(!Array.isArray(d)||d.some(E=>typeof E!="string"||!/^gemini-api:\/\/http:\/\/127\.0\.0\.1(?::\d+)?\/models\/[^/?#]+$/.test(E)))throw new Error("Invalid AMP CLI pending ownership record.");let m=ae(i.customModelsConfig)?i.customModelsConfig:{},g=Jo(m.customModels),u=zo(n,s),p=new Set(d),f=g.filter(({legacyKey:E,entry:w})=>!u.has(E)&&!u.has(w?.modelName)&&!p.has(w?.modelName)).map(({entry:E})=>E),y=g.length-f.length,v=new Set(n.providers.filter(E=>E.enabled&&E.baseUrl).map(E=>E.id)),x=new Set(f.map(E=>E?.modelName)),_=[],b=[];if(!o)for(let E of n.customModels.filter(w=>w.enabled&&v.has(w.providerId))){let w=gr(E,{gatewayUrl:s});x.has(w.modelName)||(x.add(w.modelName),f.push(w),_.push(E.id),b.push(w.modelName))}let h=y>0||_.length>0||!o&&ae(m.customModels),S=qt({...i,customModelsConfig:{...m,customModels:f}}),A=h&&xe(r,a,S,!0);try{Ko(b,n.syncedAgyModelKeys)||Ke({syncedAgyModelKeys:b},t.configPath)}catch{if(A)try{if(Z(r)!==S)throw new Error("Settings changed concurrently.");a===null?Q.unlinkSync(r):re(r,a)}catch{let w={ok:!1,settingsPath:r,gatewayUrl:s,settingsChanged:!0};try{return re(l,qt({modelNames:[...new Set([...d,...b])]})),{...w,recoveryPath:l,error:"Could not save CLI ownership tracking or restore settings. Pending ownership was saved for recovery."}}catch{return{...w,error:"Could not save CLI ownership tracking, restore settings, or write a recovery record. The original backup was retained."}}}return{ok:!1,settingsPath:r,gatewayUrl:s,settingsChanged:!1,error:"Could not save CLI ownership tracking; CLI settings were left unchanged."}}if(c!==null)try{Q.unlinkSync(l)}catch{return{ok:!1,settingsPath:r,gatewayUrl:s,settingsChanged:A,recoveryPath:l,error:"CLI ownership tracking was saved, but the pending ownership record could not be removed."}}return{ok:!0,settingsPath:r,gatewayUrl:s,settingsChanged:A,...o?{removedCount:y}:{syncedCount:_.length,syncedKeys:_}}}function hr(e,t={}){let o=pe(e),n=qo(o,t),r=Se(o,t),s=zo(o,r),a=Z(n),i=[],l;try{let c=me(a);i=Jo(c.customModelsConfig?.customModels).map(({legacyKey:d,entry:m})=>s.get(d)??s.get(m?.modelName)).filter(Boolean)}catch(c){l=c.message}return{settingsPath:n,gatewayUrl:r,syncedCount:i.length,syncedKeys:i,envSnippet:`GOOGLE_GEMINI_BASE_URL=${r} GEMINI_API_KEY=${ie} agy models`,...l?{error:l}:{}}}function Oe(e,t,o,n){return{settingsPath:e,gatewayUrl:t,installed:n!==null||Q.existsSync(H.dirname(e)),backupExists:Q.existsSync(`${e}.bak-amp`),inSync:o[we]===t&&o[Te]===!0&&o[ee]?.[fe]===t&&o[ee]?.[se]===ie}}function yr(e,t={}){let o=Jt(e,t),n=Se(e,t),r=Z(o);try{return Oe(o,n,me(r),r)}catch(s){return{...Oe(o,n,{},r),error:s.message}}}function vr(e,t={}){let o=Jt(e,t),n=Se(e,t),r=Z(o),s=me(r),a=Oe(o,n,s,r);if(a.inSync)return{...a,ok:!0,settingsChanged:!1};let i=`${o}.install-amp`,l=Z(i),c=Yo(l),d={cloud:s[we],oneLs:s[Te],base:s[ee]?.[fe],key:s[ee]?.[se]},m={cloud:n,oneLs:!0,base:n,key:ie},g=Object.fromEntries(Object.entries(d).map(([x,_])=>[x,c&&Ko(_,c.applied[x])?c.original[x]:_]));c&&d.key===ie&&d.base!==c.applied.base&&!Ho(d.base,c.original.base)&&delete g.key,c&&d.base===c.applied.base&&d.key!==ie&&(g.base=d.base),ae(s[ee])?c&&(g.env=c.original.env):g.env=s[ee];let u=!!(ae(s[ee])&&(c?.envWasObject??!0)),p=V(r,we,m.cloud);p=V(p,Te,m.oneLs);let f=x=>V(V(x,fe,m.base),se,m.key);p=ae(s[ee])?V(p,ee,void 0,f):V(p,ee,{[fe]:n,[se]:ie});let y=me(p);re(i,qt({original:g,applied:m,envWasObject:u}));let v;try{v=xe(o,r,p,!0)}catch(x){throw l===null?Q.unlinkSync(i):re(i,l),x}return{...Oe(o,n,y,p),ok:!0,settingsChanged:v}}function Yo(e){if(e===null)return null;let t=me(e);if(!ae(t.original)||!ae(t.applied)||t.applied.key!==ie||typeof t.envWasObject!="boolean")throw new Error("Invalid AMP IDE install snapshot.");return t}function br(e,t={}){let o=Jt(e,t),n=Se(e,t),r=Z(o),s=me(r),a=`${o}.install-amp`,i=Yo(Z(a)),l=s[ee];if(!i){let x=Oe(o,n,s,r);if(!x.backupExists||r===null)return{...x,ok:!0,settingsChanged:!1};let _=w=>typeof w=="string"&&/^http:\/\/127\.0\.0\.1(?::\d+)?$/.test(w),b=ae(l)&&l[se]!==void 0&&l[se]!==ie,h=!b&&(l?.[fe]===n||l?.[se]===ie&&_(l?.[fe])),S=!b&&(s[we]===n||h&&s[we]===l[fe]),A=r;S&&(A=V(A,we,void 0)),(h||S)&&s[Te]===!0&&(A=V(A,Te,void 0)),ae(l)&&(h||l[se]===ie)&&(A=V(A,ee,void 0,w=>(h&&(w=V(w,fe,void 0)),l[se]===ie?V(w,se,void 0):w)));let E=xe(o,r,A);return{...Oe(o,n,me(A),A),ok:!0,settingsChanged:E}}let{original:c,applied:d,envWasObject:m}=i,g=r;s[we]===d.cloud&&(g=V(g,we,c.cloud)),s[Te]===d.oneLs&&(g=V(g,Te,c.oneLs));let u=ae(l)&&l[se]===d.key,p=ae(l)&&l[fe]===d.base,f=u&&!p&&!Ho(l[fe],c.base)&&c.key!==void 0&&c.key!==ie;if(u||p&&l[se]===void 0&&c.key===void 0){let _=V(g,ee,void 0,b=>(p&&(b=V(b,fe,c.base)),u&&(b=V(b,se,f?void 0:c.key)),b));g=!m&&!Object.keys(me(_)[ee]).length?V(g,ee,c.env):_}let y=r!==null&&xe(o,r,g),v;try{Q.unlinkSync(a)}catch{v="IDE settings were restored, but the AMP install snapshot could not be removed."}return{...Oe(o,n,me(g),g),ok:!v,settingsChanged:y,...v?{error:v}:{},...f?{credentialRestoreSkipped:f,warning:"The Gemini base URL changed while synced; the saved API key was not restored."}:{}}}function Vt(e,t){let o=n=>typeof n=="string"&&/^[a-z]:\\(?:[^<>:"/|?*%^!&'\x00-\x1f]+\\)*[^<>:"/|?*%^!&'\x00-\x1f]+$/i.test(n)&&H.win32.basename(n).toLowerCase()===t;for(let n of e)if(o(n))try{let r=Q.realpathSync(n);if(o(r)&&Q.statSync(r).isFile())return r}catch{}return null}function wr(e){let t=e.desktopExecutablePaths??[process.env.LOCALAPPDATA&&H.win32.join(process.env.LOCALAPPDATA,"Programs","Antigravity","Antigravity.exe"),...[process.env.ProgramFiles,process.env["ProgramFiles(x86)"]].map(o=>o&&H.win32.join(o,"Antigravity","Antigravity.exe"))];return Vt(t,"antigravity.exe")}function Qo(e){let t=e.cliScriptPath??pr(new URL("../../bin/cli.mjs",import.meta.url));return Vt([t],"cli.mjs")}function Yt(e,t){let o=(t.platform||process.platform)==="win32",n=H.resolve(t.launcherPath||H.join(t.geminiHome||Ie(),o?"launch-antigravity-amp.cmd":"env-amp.sh")),r=o?/\.cmd$/i.test(n)?n.replace(/\.cmd$/i,".vbs"):`${n}.vbs`:"",s=Se(e,t),a=de(`http://127.0.0.1:${e?.gatewayPort||18349}`).split(":").at(-1),i=`http://127.0.0.1:${a}/healthz`,l=`fetch('${i}',{redirect:'error',signal:AbortSignal.timeout(800)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))`,c={CLOUD_CODE_URL:s,GOOGLE_GEMINI_BASE_URL:s,AICODE_ENDPOINT_URL:s,GEMINI_API_KEY:ie},d="Generated by antigravity-multi-provider",m=o?wr(t):null,g=o?Xo(t):null,u=o?Qo(t):null,p=g&&u?[`"${g}" -e "${l}" >nul 2>&1`,"if errorlevel 1 (",`  "${g}" -e "require('node:child_process').spawn(process.execPath,process.argv.slice(1),{windowsHide:true,detached:true,stdio:'ignore'}).unref()" "${u}" gateway --port ${a} >nul 2>&1`,`  "${g}" -e "(async()=>{for(let i=0;i<25;i++){try{const r=await fetch('${i}',{redirect:'error',signal:AbortSignal.timeout(400)});if(r.ok)process.exit(0)}catch{}await new Promise(r=>setTimeout(r,200))}process.exit(1)})()" >nul 2>&1`,")"]:[],f=o?m&&["@echo off",`REM ${d}`,"setlocal DisableDelayedExpansion",...Object.entries(c).map(([w,k])=>`set "${w}=${k}"`),`if not exist "${m}" (`,"  >&2 echo Antigravity executable not found. Run AMP sync again after installing it.","  exit /b 1",")",...p,`start "" "${m}"`]:[`# ${d}`,...Object.entries(c).map(([w,k])=>`export ${w}="${k}"`)],y=f?[...f,""].join(o?`\r
`:`
`):null,v=o&&m?[`' ${d}`,"Option Explicit","Dim sh, fs, env, exePath, nodePath, cliPath, cmdLine, i",'Set sh = CreateObject("WScript.Shell")','Set fs = CreateObject("Scripting.FileSystemObject")','Set env = sh.Environment("Process")',...Object.entries(c).map(([w,k])=>`env("${w}") = "${k}"`),`exePath = "${m}"`,"If Not fs.FileExists(exePath) Then WScript.Quit 1",...g&&u?[`nodePath = "${g}"`,`cliPath = "${u}"`,"If fs.FileExists(nodePath) And fs.FileExists(cliPath) Then",`  cmdLine = """" & nodePath & """ -e ""${l}"""`,"  If sh.Run(cmdLine, 0, True) <> 0 Then",`    sh.Run """" & nodePath & """ """ & cliPath & """ gateway --port ${a}", 0, False`,"    For i = 1 To 25","      WScript.Sleep 200","      If sh.Run(cmdLine, 0, True) = 0 Then Exit For","    Next","  End If","End If"]:[],'sh.Run """" & exePath & """", 1, False']:null,x=v?[...v,""].join(`\r
`):null,_=Z(n),b=r?Z(r):null,h=(w,k)=>w?.split(/\r?\n/).some(O=>O===`${k} ${d}`)===!0,S=h(_,o?"REM":"#"),A=r?h(b,"'"):!1;return{raw:_,text:y,rawVbs:b,vbsText:x,vbsFile:r,vbsInstalled:A,status:{installed:S,inSync:y!==null&&_===y&&(!x||b===x),envFile:n,launcherPath:n,...r?{silentLauncherPath:r}:{}}}}function Zo(){let e="HKCU\\Environment";return{get(t){try{let n=gt("reg.exe",["query",e,"/v",t],{encoding:"utf8",stdio:["ignore","pipe","ignore"],windowsHide:!0}).split(/\r?\n/).find(r=>new RegExp(`^\\s*${t}\\s+REG_(?:EXPAND_)?SZ\\s+`,"i").test(r));return n?n.replace(new RegExp(`^\\s*${t}\\s+REG_(?:EXPAND_)?SZ\\s+`,"i"),"").trim():null}catch{return null}},set(t,o){gt("reg.exe",["add",e,"/v",t,"/t","REG_SZ","/d",o,"/f"],{stdio:"ignore",windowsHide:!0})},remove(t){try{gt("reg.exe",["delete",e,"/v",t,"/f"],{stdio:"ignore",windowsHide:!0})}catch{}},broadcast(){try{gt("powershell.exe",["-NoProfile","-NonInteractive","-Command",`Add-Type -Namespace Win32 -Name Native -MemberDefinition '[DllImport("user32.dll",SetLastError=true,CharSet=CharSet.Auto)] public static extern IntPtr SendMessageTimeout(IntPtr hWnd,uint Msg,UIntPtr wParam,string lParam,uint fuFlags,uint uTimeout,out UIntPtr lpdwResult);' -ErrorAction SilentlyContinue; $r=[UIntPtr]::Zero; [void][Win32.Native]::SendMessageTimeout([IntPtr]0xffff,0x1A,[UIntPtr]::Zero,'Environment',2,1000,[ref]$r)`],{stdio:"ignore",windowsHide:!0,timeout:4e3})}catch{}}}}function Xt(e){return e.startupDir?H.resolve(e.startupDir):process.env.APPDATA?H.win32.join(process.env.APPDATA,"Microsoft","Windows","Start Menu","Programs","Startup"):""}function en(e,t){return t?e.persistEnv!==void 0?!!e.persistEnv:e.envStore||e.startupDir?!0:!e.geminiHome&&!e.launcherPath&&!e.platform:!1}function tn(e){let t=Z(e);if(!t)return null;try{let o=JSON.parse(t);return o?.managedBy==="antigravity-multi-provider"?o:null}catch{return null}}function Sr(e,t={}){let{raw:o,text:n,rawVbs:r,vbsText:s,vbsFile:a,vbsInstalled:i,status:l}=Yt(e,t);if(o!==null&&!l.installed)throw new Error("Launcher path already contains a file not managed by AMP.");if(r!==null&&!i)throw new Error("Silent launcher path already contains a file not managed by AMP.");if(n===null)throw new Error("Antigravity executable not found at a safe absolute installation path.");let c=xe(l.envFile,o,n),d=s!==null&&a?xe(a,r,s):!1,m=(t.platform||process.platform)==="win32",g=Se(e,t),u=H.join(t.geminiHome||Ie(),"amp-user-env.json"),p=!1,f=!1,y=!1,v=!1,x=m?Xt(t):"",_=x?H.join(x,Wt):"";if(en(t,m)){let b=t.envStore||Zo();for(let w of Ht)b.get(w)!==g&&(b.set(w,g),p=!0);let h=JSON.stringify({managedBy:"antigravity-multi-provider",gatewayUrl:g,vars:Ht},null,2)+`
`;xe(u,Z(u),h)&&(p=!0),p&&typeof b.broadcast=="function"&&b.broadcast(),y=!0;let S=!!t.useExternalRouter,A=_?Z(_):null,E=!!(A&&A.includes("Generated by antigravity-multi-provider"));if(S)E&&_&&(Q.unlinkSync(_),f=!0),v=!1;else if(_){let w=Xo(t),k=Qo(t),O=de(`http://127.0.0.1:${e?.gatewayPort||18349}`).split(":").at(-1);if(w&&k){let U=`fetch('${`http://127.0.0.1:${O}/healthz`}',{redirect:'error',signal:AbortSignal.timeout(800)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))`,W=["' Generated by antigravity-multi-provider","Option Explicit","Dim sh, fs, nodePath, cliPath, cmdLine",'Set sh = CreateObject("WScript.Shell")','Set fs = CreateObject("Scripting.FileSystemObject")',`nodePath = "${w}"`,`cliPath = "${k}"`,"If fs.FileExists(nodePath) And fs.FileExists(cliPath) Then",`  cmdLine = """" & nodePath & """ -e ""${U}"""`,"  If sh.Run(cmdLine, 0, True) <> 0 Then",`    sh.Run """" & nodePath & """ """ & cliPath & """ gateway --port ${O}", 0, False`,"  End If","End If",""].join(`\r
`);if(A!==null&&!E)throw new Error("Startup gateway path already contains a file not managed by AMP.");f=xe(_,A,W),v=!0}}}return{...l,installed:!0,inSync:!0,ok:!0,persistentEnv:{enabled:y,gatewayUrl:y?g:"",inSync:y},startupGateway:{installed:v,path:_||""},settingsChanged:c||d||p||f}}function _r(e,t={}){let{status:o,vbsFile:n,vbsInstalled:r}=Yt(e,t);o.installed&&Q.unlinkSync(o.envFile),r&&n&&Q.unlinkSync(n);let s=(t.platform||process.platform)==="win32",a=H.join(t.geminiHome||Ie(),"amp-user-env.json"),i=tn(a),l=s?Xt(t):"",c=l?H.join(l,Wt):"",d=c?Z(c):null,m=!!(d&&d.includes("Generated by antigravity-multi-provider")),g=!1,u=!1;if(s&&i&&(en(t,s)||t.envStore)){let p=t.envStore||Zo();for(let f of Ht){let y=p.get(f);y&&y===i.gatewayUrl&&(p.remove(f),g=!0)}try{Q.unlinkSync(a),g=!0}catch{}g&&typeof p.broadcast=="function"&&p.broadcast()}return s&&m&&c&&(Q.unlinkSync(c),u=!0),{...o,installed:!1,inSync:!1,ok:!0,persistentEnv:{enabled:!1,gatewayUrl:"",inSync:!1},startupGateway:{installed:!1,path:c||""},settingsChanged:o.installed||r||g||u}}function Qt(e,t,o,n,r){let s={...t,settingsPath:void 0},a=(d,m)=>{try{return d(e,m)}catch(g){return{ok:!1,error:g.message,settingsChanged:!1}}},i=a(o,t),l=a(n,s),c=a(r,s);return{...i,ok:i.ok!==!1&&l.ok!==!1&&c.ok!==!1,cli:i,ide:l,desktop:c,settingsChanged:!!(i.settingsChanged||l.settingsChanged||c.settingsChanged)}}var we,ee,Te,fe,se,ie,Ht,Wt,ae,Ho,qt,qo,Jt,rt,zt,Xo,xr,Je,ze,$e,ht=X(()=>{ce();Fo();Ce();we="jetski.cloudCodeUrl",ee="codeiumDev.languageServerEnv",Te="codeiumDev.disableOneLS",fe="GOOGLE_GEMINI_BASE_URL",se="GEMINI_API_KEY",ie="amp-local",Ht=["CLOUD_CODE_URL","GOOGLE_GEMINI_BASE_URL","AICODE_ENDPOINT_URL"],Wt="antigravity-multi-provider-gateway.vbs",ae=e=>e&&typeof e=="object"&&!Array.isArray(e),Ho=(e,t)=>typeof t=="string"&&t.trim()!==""&&e===t;qt=e=>JSON.stringify(e,null,2)+`
`;qo=(e,t)=>fr(t.cliSettingsPath||t.settingsPath||e?.agyCliSettingsPath,t.geminiHome);Jt=(e,t)=>mr(t.ideSettingsPath||t.settingsPath||e?.ideSettingsPath,t.platform);rt=(e,t={})=>Vo(e,t,!1),zt=(e,t={})=>Vo(e,t,!0);Xo=e=>Vt([e.nodeExecutable??process.execPath],"node.exe");xr=(e,t={})=>{let o=Yt(e,t),n=(t.platform||process.platform)==="win32",r=H.join(t.geminiHome||Ie(),"amp-user-env.json"),s=tn(r),a=n?Xt(t):"",i=a?H.join(a,Wt):"",l=i?Z(i):null,c=!!(l&&l.includes("Generated by antigravity-multi-provider"));return{...o.status,persistentEnv:{enabled:!!s,gatewayUrl:s?.gatewayUrl||"",inSync:!!(s&&s.gatewayUrl===Se(e,t))},startupGateway:{installed:c,path:i||""}}};Je=(e,t={})=>Qt(e,t,rt,vr,Sr),ze=(e,t={})=>Qt(e,t,zt,br,_r),$e=(e,t={})=>Qt(e,t,hr,yr,xr)});function on(e){let t=e?.generateContentRequest||e?.generate_content_request||e?.request||e,o=t?.contents||t?.messages||t?.input||[];return[...yt(t?.systemInstruction?.parts||t?.system_instruction?.parts),...yt(t?.system),...Array.isArray(o)?o.flatMap(n=>{let r=n?.parts||n?.content;return typeof r=="string"?[{text:r}]:Array.isArray(r)?r:n?.type?[n]:[]}):[]]}function yt(e){return Array.isArray(e)?e:[]}function nn(e){return on(e).some(t=>t&&(t.inlineData||t.inline_data||t.fileData||t.file_data||t.image_url||t.image||["image","image_url","input_image","video","video_url","input_video","file","input_file","document","input_audio","audio"].includes(t.type)))}function bt(e){let t=e?.generateContentRequest||e?.generate_content_request||e?.request||e;return Math.ceil(Buffer.byteLength(JSON.stringify({contents:t?.contents??t?.messages??t?.input??t?.prompt,system:t?.systemInstruction??t?.system_instruction??t?.system??t?.instructions,tools:t?.tools??t?.functionDeclarations??t?.function_declarations}))/4)}function kr(e,t){let o=e?.generateContentRequest||e?.generate_content_request||e?.request||e,n=o?.contents||o?.messages||o?.input,r=c=>Array.isArray(c)?c.length>0:!!c;if([o?.tools,o?.functionDeclarations,o?.function_declarations,o?.functions].some(r)||nn(e)||bt(e)>4e3||Array.isArray(n)&&n.some(c=>r(c?.tool_calls)||c?.role==="tool")||on(e).some(c=>c?.functionCall||c?.functionResponse||c?.function_call||c?.function_response))return!1;let s=yt(n).filter(c=>c?.role==="user").at(-1),a=s?s.parts??s.content:typeof n=="string"?n:n===void 0?o?.prompt:void 0,i=[t,e?.model,o?.model,e?.tier,e?.metadata?.tier,e?.metadata?.requestType];return e?.metadata?.utility===!0||i.some(c=>typeof c=="string"&&/\bflash[-_]lite\b/i.test(c))?!0:[...i,...typeof a=="string"?[a]:yt(a).filter(c=>!c?.role&&!c?.thought).map(c=>c?.text)].some(c=>typeof c=="string"&&(/^\s*\/compact(?:\s|$)/i.test(c)||/^\s*(?:(?:please\s+)?(?:generate|create|write|provide|suggest)\s+(?:only\s+)?(?:a\s+)?(?:short\s+|brief\s+|concise\s+)?(?:conversation\s+|chat\s+|session\s+)?title\b|title[-_ ]generation\b|you are a title generator\b)/i.test(c)))}function rn(e,{enabled:t=!0,skipCache:o=!1}={}){if(!t||o)return e;let n=structuredClone(e);typeof n.system=="string"&&n.system&&(n.system=[{type:"text",text:n.system}]);let r=n.messages||[],s=r.filter(c=>c.role==="user").slice(-2);for(let c of s)typeof c.content=="string"&&c.content&&(c.content=[{type:"text",text:c.content}]);let a=[n.system?.at?.(-1),n.tools?.at(-1),...s.map(c=>c.content?.at?.(-1))],l=4-[n,...Array.isArray(n.system)?n.system:[],...n.tools||[],...r.flatMap(c=>Array.isArray(c.content)?c.content:[])].filter(c=>c?.cache_control).length;for(let c of a)l>0&&c&&typeof c=="object"&&!c.cache_control&&(c.cache_control={type:"ephemeral"},l--);return n}var Zt,vt,eo=X(()=>{ce();Zt=class{#e=new Map;constructor({threshold:t=3,cooldownMs:o=3e4,now:n=Date.now}={}){this.threshold=t,this.cooldownMs=o,this.now=n}acquire(t){let o=this.#e.get(t)||{failures:0,openedAt:null,probe:!1,generation:0,lastStatus:503};if(o.openedAt!==null){if(o.probe||this.now()-o.openedAt<this.cooldownMs)return null;o.probe=!0}this.#e.set(t,o);let n=o.generation,r=!1;return s=>{r||n!==o.generation||(r=!0,s===429||s>=500&&s<600?(o.lastStatus=s,(++o.failures>=this.threshold||o.probe)&&(o.openedAt=this.now(),o.generation++)):(o.failures=0,o.probe&&o.generation++,o.openedAt=null),o.probe=!1)}}lastStatus(t){return this.#e.get(t)?.lastStatus||503}};vt=class{constructor({circuitBreaker:t=new Zt}={}){this.circuitBreaker=t}route(t,o,n){let r=We(t,o),s=t.routing?.backgroundModel&&kr(n,o);return s&&(r=We(t,t.routing.backgroundModel)),(r.modelMeta.supportsImages===!1||r.modelMeta.supportsImages!==!0&&!/(?:gemini|claude|gpt-4o|gpt-[56]|vision|[/-]vl\b)/i.test(r.modelId))&&t.routing?.multimodalModel&&nn(n)&&(r=We(t,t.routing.multimodalModel)),{target:r,effort:s?"minimal":r.effort,skipCache:!!s}}}});function sn(e){return typeof e=="string"&&/^(?:amp-|agy-openai-reasoning-v1:|agy-anthropic-sig-v1:|agy-raw-sig-v1:)/.test(e)}var xt,wt,St=X(()=>{xt="c2tpcF90aG91Z2h0X3NpZ25hdHVyZV92YWxpZGF0b3I=";wt=class{#e=new Map;#t=0;#o=0;constructor({maxEntries:t=500,ttlMs:o=18e5,now:n=Date.now}={}){this.maxEntries=Number.isSafeInteger(t)&&t>0?t:500,this.ttlMs=Number.isFinite(o)&&o>0?o:18e5,this.now=n}set(t,o){for(this.prune(),this.#e.delete(t),this.#e.set(t,{value:o,expires:this.now()+this.ttlMs});this.#e.size>this.maxEntries;)this.#e.delete(this.#e.keys().next().value);return this}get(t){let o=this.#e.get(t);if(this.#e.delete(t),!o||o.expires<=this.now()){this.#o++;return}return this.#e.set(t,o),this.#t++,o.value}delete(t){return this.#e.delete(t)}prune(){let t=this.#e.size,o=this.now();for(let[n,r]of this.#e)r.expires<=o&&this.#e.delete(n);return t-this.#e.size}stats(){return this.prune(),{size:this.#e.size,maxEntries:this.maxEntries,ttlMs:this.ttlMs,hits:this.#t,misses:this.#o}}}});import Ar from"node:http";import Er from"node:https";import _e from"node:crypto";function kt(e,{method:t="GET",headers:o={},body:n=null,timeoutMs:r=45e3,signal:s,onEvent:a}={}){return new Promise((i,l)=>{let c;try{c=new URL(e)}catch(p){return l(new Error(`Invalid upstream URL "${e}": ${p.message}`))}let d=c.protocol==="https:"?Er:Ar,m=n==null?null:Buffer.isBuffer(n)?n:Buffer.from(typeof n=="string"?n:JSON.stringify(n),"utf8"),g={...o};m&&!g["Content-Length"]&&!g["content-length"]&&(g["Content-Length"]=String(m.length));let u=d.request(c,{method:t,headers:g,timeout:r,signal:s},p=>{if(a&&p.statusCode>=200&&p.statusCode<300&&/^text\/event-stream\b/i.test(p.headers["content-type"]||""))return Cr(p,a).then(v=>i({status:p.statusCode,headers:p.headers,data:v}),l);let f=[],y=0;p.on("error",l),p.on("data",v=>{if(y+=v.length,y>32*1024*1024)return p.destroy(new Error("Provider response exceeds limit"));f.push(v)}),p.on("end",()=>{let v=Buffer.concat(f).toString("utf8"),x=null;try{x=v?JSON.parse(v):null}catch{x=null}i({status:p.statusCode||200,headers:p.headers,data:x,rawText:v})})});u.on("error",l),u.on("timeout",()=>u.destroy(new Error(`Request timed out after ${r}ms`))),m&&m.length>0&&u.write(m),u.end()})}async function Cr(e,t){e.setEncoding("utf8");let o="",n=0,r=async s=>{let a=s.split(/\r?\n/).filter(l=>l.startsWith("data:")).map(l=>l.slice(5).trimStart()).join(`
`);if(!a||a==="[DONE]")return;let i=JSON.parse(a);if(!Re(i))throw new Error("Invalid provider stream event.");if(i?.error||i?.type==="error")throw new Error("Provider returned a streaming error.");await t(i)};for await(let s of e){if(n+=Buffer.byteLength(s),n>32*1024*1024)throw new Error("Provider response exceeds limit");o+=s;let a;for(;a=/\r?\n\r?\n/.exec(o);)await r(o.slice(0,a.index)),o=o.slice(a.index+a[0].length)}return o.trim()&&await r(o),t.result()}function an(e,t,o,n){let r=new Map,s=new Map,a={},i={},l=!1,c=!1,d=new Set,m=async(u,p)=>{let f=l&&!d.has(u)?`
`:"";d.add(u),l=!0,await t({index:0,text:f+p,usage:i})},g=async u=>{let p=await o?.(e,u);if(e==="openai"){a.id=u.id||a.id,a.model=u.model||a.model,u.usage&&(i=u.usage);for(let[f,y]of F(u.choices).entries()){let v=y.index??f,x=r.get(v)||{index:v,message:{role:"assistant",content:"",reasoning_content:""},calls:new Map};r.set(v,x);let _=y.delta||y.message||{};typeof _.content=="string"&&_.content&&(x.message.content+=_.content,p||await t({index:v,text:_.content,usage:i})),x.message.reasoning_content+=_.reasoning_content||"";for(let b of F(_.tool_calls)){let h=b.index??0,S=x.calls.get(h)||st("","","");S.id||=b.id,S.function.name+=b.function?.name||"",S.function.arguments+=b.function?.arguments||"",x.calls.set(h,S),!p&&n&&S.id&&S.function.name&&await n({index:v,usage:i,id:S.id,...S.function})}x.finish_reason=y.finish_reason||x.finish_reason}return}if(u.type==="message_start")a=u.message||{},i={...a.usage};else if(u.type==="content_block_start"){let f=u.content_block;if(!f)return;s.set(u.index,{...f}),!p&&f.type==="text"&&f.text&&await m(u.index,f.text),!p&&f.type==="tool_use"&&await n?.({index:0,usage:i,id:f.id,name:f.name,arguments:""})}else if(u.type==="content_block_delta"){let f=s.get(u.index);if(!f)return;let y=u.delta;y?.type==="text_delta"&&y.text?(f.text=(f.text||"")+y.text,p||await m(u.index,y.text)):y?.type==="input_json_delta"?(f.partial=(f.partial||"")+y.partial_json,p||await n?.({index:0,usage:i,id:f.id,name:f.name,arguments:f.partial})):y?.type==="thinking_delta"&&(f.thinking=(f.thinking||"")+y.thinking)}else u.type==="message_delta"?(a.stop_reason=u.delta?.stop_reason,i={...i,...u.usage}):u.type==="message_stop"&&(c=!0)};return g.result=()=>{if(e==="anthropic"){if(!c||!a.stop_reason)throw Object.assign(new Error("Truncated Anthropic stream: missing message_stop or stop reason."),{code:"AMP_TRUNCATED_MESSAGES_STREAM"});return{...a,usage:i,content:[...s.values()].map(({partial:u,...p})=>u!==void 0?{...p,input:Re(u)}:p)}}if(!r.size||[...r.values()].some(u=>!u.finish_reason))throw new Error("Incomplete OpenAI stream.");return{...a,object:"chat.completion",usage:i,choices:[...r.values()].map(({calls:u,...p})=>(u.size&&(p.message.tool_calls=[...u.values()]),p))}},g}function Re(e){try{let t=typeof e=="string"?JSON.parse(e):e;return t&&typeof t=="object"&&!Array.isArray(t)?t:null}catch{return null}}function Et(e,t,o){return{type:"function",function:{name:e,...t?{description:t}:{},parameters:o||cn}}}function st(e,t,o){return{id:e,type:"function",function:{name:t,arguments:typeof o=="string"?o:JSON.stringify(o??{})}}}function At(e){return{type:"image_url",image_url:{url:e}}}function Pr(e){return e?.type==="url"&&e.url?At(e.url):e?.type==="base64"&&e.data?At(`data:${e.media_type};base64,${e.data}`):null}function ln(e){return typeof e=="string"?e?[{type:"text",text:e}]:[]:F(e).flatMap(t=>{if(t?.type==="text"&&t.text)return[{type:"text",text:t.text}];if(t?.type==="image_url"){let o=t.image_url?.url||t.image_url,n=typeof o=="string"&&o.match(/^data:(image\/[^;,]+);base64,(.+)$/s);if(n)return[{type:"image",source:{type:"base64",media_type:n[1],data:n[2]}}];if(typeof o=="string"&&/^https?:\/\//i.test(o))return[{type:"image",source:{type:"url",url:o}}];throw new Error("Anthropic requires an inline image or HTTP(S) image URL.")}if(t?.type==="file"){if(t.file?.file_data&&/^data:application\/pdf;base64,/i.test(t.file.file_data))return[{type:"document",source:{type:"base64",media_type:"application/pdf",data:t.file.file_data.split(",")[1]}}];if(/^https?:\/\//i.test(t.file?.file_url||""))return[{type:"document",source:{type:"url",url:t.file.file_url}}];throw new Error("Anthropic requires an inline PDF or HTTP(S) document URL.")}if(t?.type==="video_url"||t?.type==="input_audio")throw new Error("This Anthropic adapter cannot translate video or audio.");return[]})}function no(e){return e.every(t=>t.type==="text")?e.map(t=>t.text).join(`
`):e}function Ne(e={}){e||={};let t=Number(e.cached_tokens??e.cache_read_input_tokens??e.prompt_tokens_details?.cached_tokens??e.input_tokens_details?.cached_tokens)||0,o=Number(e.prompt_tokens??(Number(e.input_tokens)||0)+(Number(e.cache_read_input_tokens)||0)+(Number(e.cache_creation_input_tokens)||0))||0,n=Number(e.completion_tokens??e.output_tokens)||0;return{...e,prompt_tokens:o,completion_tokens:n,cached_tokens:t,total_tokens:Number(e.total_tokens)||o+n}}function dn(e){let t=e.inlineData||e.inline_data,o=e.fileData||e.file_data;if(!t&&!o)return null;let n=(t||o).mimeType||(t||o).mime_type||"",r=t?`data:${n};base64,${t.data}`:o.fileUri||o.file_uri;if(!r)throw new Error("Media part is missing its data or URI.");return/^image\//i.test(n)?At(r):/^video\//i.test(n)?{type:"video_url",video_url:{url:r}}:t&&/^audio\/(?:mpeg|mp3|wav)$/i.test(n)?{type:"input_audio",input_audio:{data:t.data,format:/wav$/i.test(n)?"wav":"mp3"}}:{type:"file",file:t?{file_data:r,filename:n==="application/pdf"?"input.pdf":"input"}:{file_url:r}}}function _t(e){return Array.isArray(e)?e.map(_t):!e||typeof e!="object"?e:Object.fromEntries(Object.entries(e).map(([t,o])=>[t,t==="type"&&typeof o=="string"&&/^(?:OBJECT|ARRAY|STRING|NUMBER|INTEGER|BOOLEAN|NULL)$/.test(o)?o.toLowerCase():t==="properties"&&o&&typeof o=="object"?Object.fromEntries(Object.entries(o).map(([n,r])=>[n,_t(r)])):_t(o)]))}function Mr(e){let t=e.response,o=F(e.parts),n=[],r=[];for(let a of o){if(!a||typeof a!="object")continue;if(typeof a.text=="string"){n.push(a.text);continue}let i=dn(a);if(i){r.push(i);continue}try{n.push(JSON.stringify(a))}catch{n.push(String(a))}}let s;return t!=null?typeof t=="string"?s=[t,...n].filter(Boolean).join(`
`):typeof t=="object"&&!Array.isArray(t)&&Object.keys(t).length===0&&n.length>0?s=n.join(`
`):n.length>0?s=typeof t=="object"&&!Array.isArray(t)?JSON.stringify({...t,partsText:n.join(`
`)}):JSON.stringify({response:t,partsText:n.join(`
`)}):s=JSON.stringify(t):n.length>0?s=n.join(`
`):e.output!==void 0?s=typeof e.output=="string"?e.output:JSON.stringify(e.output):e.result!==void 0?s=typeof e.result=="string"?e.result:JSON.stringify(e.result):r.length>0?s="[Tool returned media attachment]":s="{}",{text:s||"{}",media:r}}function un(e,{replayCache:t,replayScope:o=""}={}){let n=[],r=e?.systemInstruction||e?.system_instruction,s=F(r?.parts).map(f=>f?.text).filter(f=>typeof f=="string").join(`
`);s&&n.push({role:"system",content:s});let a=[],i=null,l=()=>{if(!a.length)return;let f=i||n.at(-1),y=a.filter(v=>v.result);if(f){y.length?f.tool_calls=y.map(x=>x.chat):delete f.tool_calls;let v=a.filter(x=>!x.result).map(x=>`[Earlier tool call ${x.chat.function.name}]`).join(`
`);v&&(f.content=`${f.content||""}
${v}`.trimStart())}n.push(...y.map(v=>v.result)),a=[],i=null};for(let f of F(e?.contents)){let y=f.role==="model"?"assistant":"user",v=[],x=[],_=[],b=[];for(let h of F(f.parts)){if(!h||typeof h!="object")continue;let S=h.functionCall||h.function_call,A=h.functionResponse||h.function_response;if(S?.name&&y==="assistant"){let E=typeof S.id=="string"&&S.id.length<=100&&t?.get(`${o}:${S.id}`),w=E?.name===S.name?E.upstreamId:S.id||`call_${_e.randomUUID().replace(/-/g,"")}`;x.push({chat:st(w,S.name,S.args),externalId:S.id})}else if(A&&typeof A=="object")b.push(A);else if(typeof h.text=="string"&&!h.thought)v.push({type:"text",text:h.text});else{let E=dn(h);E&&v.push(E)}}if(!(!v.length&&!x.length&&!b.length)){if(b.length){for(let h of b){let S=-1;h.id&&(S=a.findIndex(w=>!w.result&&(w.externalId===h.id||w.chat.id===h.id)&&(!h.name||w.chat.function.name===h.name))),S<0&&h.name&&(S=a.findIndex(w=>!w.result&&w.chat.function.name===h.name&&(!h.id||!w.externalId||h.id===w.externalId||h.id===w.chat.id))),S<0&&h.name&&(S=a.findIndex(w=>!w.result&&w.chat.function.name===h.name)),S<0&&!h.name&&(S=a.findIndex(w=>!w.result));let{text:A,media:E}=Mr(h);S>=0?a[S].result={role:"tool",tool_call_id:a[S].chat.id,content:A}:_.push({type:"text",text:`[Earlier tool result ${h.name||h.id||"tool"}] ${A}`}),v.push(...E)}if(v.length===0&&_.length===0&&x.length===0&&a.some(h=>!h.result))continue;l()}else l();if(v.length||x.length||_.length){let h={role:y,content:no([...v,..._])||(x.length?null:""),...x.length?{tool_calls:x.map(S=>S.chat)}:{}};n.push(h),x.length&&(a=x,i=h)}}}l();let c=[...F(e?.tools).flatMap(f=>F(f?.functionDeclarations||f?.function_declarations)),...F(e?.functionDeclarations||e?.function_declarations)].filter(f=>f?.name).map(f=>Et(f.name,f.description,f.parametersJsonSchema||f.parameters_json_schema||_t(f.parameters))),d=e?.toolConfig?.functionCallingConfig||e?.tool_config?.function_calling_config,m=String(d?.mode||"").toUpperCase(),g=F(d?.allowedFunctionNames||d?.allowed_function_names),u=m==="ANY"||m==="VALIDATED"?m==="ANY"?"required":"auto":m==="NONE"?"none":"auto",p=e?.generationConfig||e?.generation_config||{};return{messages:n,tools:(m==="ANY"||m==="VALIDATED")&&g.length?c.filter(f=>g.includes(f.function.name)):c,toolChoice:u,maxTokens:Number(p.maxOutputTokens??p.max_output_tokens)||4096,temperature:p.temperature,effort:String(p.thinkingConfig?.thinkingLevel||p.thinking_config?.thinking_level||"").toLowerCase()}}function pn(e,t,{replayCache:o,replayScope:n="",estimatedPromptTokens:r=0}={}){let s=Ne(e?.usage),a=Number(r)>0?Math.round(Number(r)):0,i=s.prompt_tokens<=0||a>=4096&&s.prompt_tokens<Math.floor(a*.5)?a:s.prompt_tokens,l=s.completion_tokens,c=i===s.prompt_tokens?s.total_tokens:i+l;return{candidates:F(e?.choices).map((d,m)=>{let g=[],u=d.message||{};typeof u.content=="string"&&u.content&&g.push({text:u.content});for(let p of F(u.tool_calls)){let f=Re(p?.function?.arguments);if(!p?.function?.name||!f)continue;let y=p.id;if(o&&typeof y=="string"&&y.length<=512){let v=`amp-${_e.randomUUID()}`;o.set(`${n}:${v}`,{upstreamId:y,name:p.function.name}),y=v}g.push({functionCall:{...y?{id:y}:{},name:p.function.name,args:f},thoughtSignature:xt})}return g.length||g.push({text:""}),{index:d.index??m,content:{role:"model",parts:g},finishReason:d.finish_reason==="length"?"MAX_TOKENS":d.finish_reason==="content_filter"?"SAFETY":"STOP"}}),usageMetadata:{promptTokenCount:i,candidatesTokenCount:l,totalTokenCount:c,cachedContentTokenCount:s.cached_tokens},modelVersion:t}}function oo(e,t={}){let o={Accept:"application/json",...t},n=String(e?.apiKey||"").trim();return n&&(o.Authorization=`Bearer ${n}`,o["x-api-key"]=n),o}function Lr(e){let t=String(e?.protocol||"auto").toLowerCase();if(t==="openai"||t==="anthropic")return t;let o=String(e?.baseUrl||"").toLowerCase();return to.has(o)?to.get(o):o.includes("api.anthropic.com")||o.endsWith("/anthropic")?"anthropic":"openai"}function ro(e){return typeof e=="string"?e:Array.isArray(e)?e.map(t=>typeof t=="string"?t:typeof t?.text=="string"?t.text:"").filter(Boolean).join(`
`):""}function fn(e,t){let o=[];typeof e?.instructions=="string"&&e.instructions.trim()&&o.push({role:"system",content:e.instructions.trim()});let n=e?.input;if(typeof n=="string")o.push({role:"user",content:n});else if(Array.isArray(n)){for(let s of n)if(s){if(s.type==="function_call"&&s.name){let a=st(s.call_id||s.id||`call_${_e.randomUUID()}`,s.name,s.arguments),i=o.at(-1);i?.role==="assistant"&&i.tool_calls?i.tool_calls.push(a):o.push({role:"assistant",content:null,tool_calls:[a]})}else if(s.type==="function_call_output"&&s.call_id)o.push({role:"tool",tool_call_id:s.call_id,content:typeof s.output=="string"?s.output:JSON.stringify(s.output??{})});else if(s.role){let a=Array.isArray(s.content)?no(s.content.flatMap(i=>i?.type==="input_image"&&i.image_url?[At(i.image_url)]:typeof i?.text=="string"?[{type:"text",text:i.text}]:typeof i=="string"?[{type:"text",text:i}]:[])):ro(s.content);o.push({role:s.role==="developer"?"system":s.role,content:a})}}}o.length===0&&o.push({role:"user",content:""});let r={model:t,messages:o,stream:!!e?.stream,tools:F(e?.tools).filter(s=>s?.type==="function"&&s.name).map(s=>Et(s.name,s.description,s.parameters)),tool_choice:e?.tool_choice?.type==="function"?{type:"function",function:{name:e.tool_choice.name}}:e?.tool_choice};if(Number(e?.max_output_tokens)>0&&(r.max_tokens=Number(e.max_output_tokens)),typeof e?.temperature=="number"&&(r.temperature=e.temperature),e?.reasoning?.effort){let s=String(e.reasoning.effort).toLowerCase();r.reasoning_effort=s}return r}function mn(e,t){let o=[];if(typeof e?.system=="string"&&e.system.trim())o.push({role:"system",content:e.system.trim()});else if(Array.isArray(e?.system)){let n=ro(e.system).trim();n&&o.push({role:"system",content:n})}for(let n of F(e?.messages)){if(!n||!n.role)continue;let r=n.role==="assistant"?"assistant":"user";if(typeof n.content=="string"){o.push({role:r,content:n.content});continue}let s=[],a=[];for(let i of F(n.content)){if(i?.type==="text"&&s.push({type:"text",text:i.text}),i?.type==="image"){let l=Pr(i.source);l&&s.push(l)}if(i?.type==="tool_use"&&a.push(st(i.id,i.name,i.input)),i?.type==="tool_result"){let l=typeof i.content=="string"?i.content:JSON.stringify(i.content??"");o.push({role:"tool",tool_call_id:i.tool_use_id,content:l})}}(s.length||a.length)&&o.push({role:r,content:no(s)||null,...a.length?{tool_calls:a}:{}})}return o.length===0&&o.push({role:"user",content:""}),{model:t,messages:o,max_tokens:Number(e?.max_tokens)>0?Number(e.max_tokens):4096,temperature:e?.temperature,reasoning_effort:e?.output_config?.effort||"",tools:F(e?.tools).filter(n=>n?.name).map(n=>Et(n.name,n.description,n.input_schema)),tool_choice:{auto:"auto",any:"required",none:"none",tool:{type:"function",function:{name:e?.tool_choice?.name}}}[e?.tool_choice?.type]}}function Ir(e,t,o){let n=[],r=[];for(let i of e?.messages||[]){if(!i||!i.role)continue;if(i.role==="system"||i.role==="developer"){let d=ro(i.content).trim();d&&n.push(d);continue}let l=i.role==="assistant"?"assistant":"user",c=i.role==="tool"?[{type:"tool_result",tool_use_id:i.tool_call_id,content:typeof i.content=="string"?i.content:ln(i.content)}]:ln(i.content);for(let d of F(i.tool_calls)){let m=Re(d?.function?.arguments);m&&d.id&&d.function.name&&c.push({type:"tool_use",id:d.id,name:d.function.name,input:m})}c.length&&(r.at(-1)?.role===l?r.at(-1).content.push(...c):r.push({role:l,content:c}))}for(let i=0;i<r.length;i++){let l=r[i];if(l.role==="assistant"){let c=new Set(F(r[i+1]?.content).filter(d=>d.type==="tool_result").map(d=>d.tool_use_id));l.content=l.content.map(d=>d.type==="tool_use"&&!c.has(d.id)?{type:"text",text:`[Earlier tool call ${d.name}]`}:d)}else{let c=new Set(F(r[i-1]?.content).filter(m=>m.type==="tool_use").map(m=>m.id)),d=l.content.filter(m=>m.type==="tool_result"&&c.has(m.tool_use_id));l.content=[...d,...l.content.filter(m=>!d.includes(m)).map(m=>m.type==="tool_result"?{type:"text",text:`[Earlier tool result] ${typeof m.content=="string"?m.content:JSON.stringify(m.content)}`}:m)]}}r.length===0&&r.push({role:"user",content:"Hello"});let s={model:t,max_tokens:Number(e?.max_tokens)>0?Number(e.max_tokens):4096,messages:r,stream:!!e?.stream};if(n.length>0&&(s.system=n.join(`

`)),typeof e?.temperature=="number"&&(s.temperature=e.temperature),e?.reasoning_effort){let i=String(e.reasoning_effort).toLowerCase();s.output_config={effort:{minimal:"low",xhigh:"max"}[i]||i}}let a=F(e?.tools).filter(i=>i?.function?.name);if(a.length){s.tools=a.map(({function:l})=>({name:l.name,...l.description?{description:l.description}:{},input_schema:l.parameters||cn}));let i=e.tool_choice;typeof i=="string"&&["auto","required","none"].includes(i)?s.tool_choice={type:i==="required"?"any":i}:i?.function?.name&&(s.tool_choice={type:"tool",name:i.function.name})}return rn(s,o)}function Tr(e,t){let o=Array.isArray(e?.content)?e.content:[],n=[],r=[];for(let i of o)i&&(i.type==="text"&&typeof i.text=="string"&&i.text?n.push(i.text):i.type==="thinking"&&typeof i.thinking=="string"&&r.push(i.thinking));let s={role:"assistant",content:n.join(`
`)};r.length>0&&(s.reasoning_content=r.join(`
`));let a=o.filter(i=>i?.type==="tool_use"&&i.name&&Re(i.input)).map(i=>st(i.id,i.name,i.input));return a.length&&(s.tool_calls=a,s.content||(s.content=null)),{id:e?.id?String(e.id).replace(/^msg_/,"chatcmpl-"):`chatcmpl-${_e.randomBytes(8).toString("hex")}`,object:"chat.completion",created:Math.floor(Date.now()/1e3),model:t||e?.model||"external-model",choices:[{index:0,message:s,finish_reason:a.length?"tool_calls":e?.stop_reason==="max_tokens"?"length":"stop"}],usage:Ne(e?.usage)}}function Ct(e,t){let o=Array.isArray(e?.choices)?e.choices[0]:null,n=o?.message||{},r=[];n.reasoning_content&&r.push({type:"thinking",thinking:String(n.reasoning_content)}),n.content&&r.push({type:"text",text:n.content});for(let a of F(n.tool_calls)){let i=Re(a?.function?.arguments);i&&a.function.name&&r.push({type:"tool_use",id:a.id,name:a.function.name,input:i})}let s=Ne(e?.usage);return r.length||r.push({type:"text",text:""}),{id:`msg_${_e.randomBytes(10).toString("hex")}`,type:"message",role:"assistant",model:t||e?.model||"external-model",content:r,stop_reason:r.some(a=>a.type==="tool_use")?"tool_use":o?.finish_reason==="length"?"max_tokens":"end_turn",stop_sequence:null,usage:{input_tokens:s.input_tokens??Math.max(0,s.prompt_tokens-s.cached_tokens),output_tokens:s.completion_tokens,cache_read_input_tokens:s.cached_tokens,...s.cache_creation_input_tokens!==void 0?{cache_creation_input_tokens:s.cache_creation_input_tokens}:{}}}}function Pt(e,t){let o=`resp_${_e.randomBytes(10).toString("hex")}`,n=`msg_${_e.randomBytes(10).toString("hex")}`,s=(Array.isArray(e?.choices)?e.choices[0]:null)?.message||{},a=typeof s.content=="string"?s.content:"",{prompt_tokens:i,completion_tokens:l,cached_tokens:c,total_tokens:d}=Ne(e?.usage),m=F(s.tool_calls).map(g=>({id:`fc_${_e.randomUUID().replace(/-/g,"")}`,type:"function_call",status:"completed",call_id:g.id,name:g.function?.name,arguments:g.function?.arguments}));return{id:o,object:"response",created_at:Math.floor(Date.now()/1e3),status:"completed",model:t||e?.model||"external-model",output:[...a||!m.length?[{id:n,type:"message",status:"completed",role:"assistant",content:[{type:"output_text",text:a,annotations:[]}]}]:[],...m],output_text:a,usage:{input_tokens:i,output_tokens:l,total_tokens:d,input_tokens_details:{cached_tokens:c}}}}async function gn(e,t=2e4){let o=oo(e),n=ot(e.baseUrl,"/v1/models"),r=ot(e.baseUrl,"/v1beta/models"),[s,a]=await Promise.all([kt(n,{method:"GET",headers:o,timeoutMs:t}).catch(i=>({status:0,data:null,error:i.message})),kt(r,{method:"GET",headers:o,timeoutMs:8e3}).catch(()=>({status:0,data:null}))]);if((s.status<200||s.status>=300)&&(a.status<200||a.status>=300)){let i=s.data?.error?.message||s.error||s.rawText?.slice(0,200)||`HTTP ${s.status}`,l=e.apiKey?String(i).split(e.apiKey).join("[redacted]"):i;throw new Error(`Failed to fetch models from ${e.name||e.baseUrl}: ${l}`)}return{status:s.status||a.status||200,models:Ro(s.data,a.data,e)}}async function ge(e,{model:t,providerId:o="",messages:n=null,prompt:r="",system:s="",effort:a="",maxTokens:i=4096,temperature:l=void 0,timeoutMs:c=9e4,tools:d=[],toolChoice:m,skipCache:g=!1,onDelta:u,onProviderEvent:p,onToolDelta:f,signal:y}={}){let{modelId:v,provider:x,effort:_}=We(e,t,o),b=[];s&&b.push({role:"system",content:String(s)}),Array.isArray(n)&&n.length>0?b.push(...n):b.push({role:"user",content:String(r||"")});let h={model:v,messages:b,max_tokens:Number(i)>0?Number(i):4096};u&&(h.stream=!0),typeof l=="number"&&(h.temperature=l),(a||_)&&(h.reasoning_effort=String(a||_).toLowerCase()),d.length&&(h.tools=d,m&&(h.tool_choice=m));let S=Lr(x),A=Date.now(),E={max:"xhigh",xhigh:"high"},w=async(P=h.reasoning_effort,R=!0)=>{let I=ot(x.baseUrl,"/v1/chat/completions"),C={...h};P?C.reasoning_effort=P:delete C.reasoning_effort,u&&R&&(C.stream_options={include_usage:!0});let T=await kt(I,{method:"POST",headers:oo(x,{"Content-Type":"application/json",...u?{Accept:"text/event-stream, application/json"}:{}}),body:C,timeoutMs:c,signal:y,onEvent:u&&an("openai",u,p,f)}).catch(()=>({status:502,data:null,transportFailed:!0}));if(T.status===400){let J=String(T.data?.error?.message||T.rawText||"");if(C.stream_options&&/stream_options|include_usage/i.test(J))return w(P,!1);if(P){let oe=E[String(P).toLowerCase()]||"";return w(oe,R)}}return{res:T,protocolUsed:"openai"}},k=async()=>{let P=ot(x.baseUrl,"/v1/messages"),R=Ir(h,v,{enabled:e.routing?.promptCacheControl!==!1,skipCache:g});return{res:await kt(P,{method:"POST",headers:oo(x,{"Content-Type":"application/json","anthropic-version":"2023-06-01",...u?{Accept:"text/event-stream, application/json"}:{}}),body:R,timeoutMs:c,signal:y,onEvent:u&&an("anthropic",u,p,f)}).catch(C=>({status:502,data:null,transportFailed:!0,truncatedStream:C.code==="AMP_TRUNCATED_MESSAGES_STREAM"})),protocolUsed:"anthropic"}},O;S==="anthropic"?(O=await k(),(O.res.status===404||O.res.status===405||O.res.status===501)&&x.protocol==="auto"&&(O=await w())):(O=await w(),(O.res.status===404||O.res.status===405||O.res.status===501)&&x.protocol==="auto"&&(O=await k()));let K=Date.now()-A,{res:U,protocolUsed:W}=O,D=U.status>=200&&U.status<300,j=U.data,le=P=>!!(P&&typeof P=="object"&&!Array.isArray(P)),$=le(j)&&!j.error&&(W==="anthropic"?Array.isArray(j.content)&&j.content.length&&j.content.every(P=>le(P)&&typeof P.type=="string"&&(P.type!=="text"||typeof P.text=="string")&&(P.type!=="tool_use"||typeof P.id=="string"&&P.id.length>0&&typeof P.name=="string"&&P.name.length>0&&le(P.input))):Array.isArray(j.choices)&&j.choices.length&&j.choices.every(P=>{let R=le(P?.message)?P.message:null;if(!R)return!1;let I=R.tool_calls;return I!=null&&(!Array.isArray(I)||!I.every(C=>le(C)&&typeof C.function?.name=="string"&&C.function.name.length>0&&typeof C.function?.arguments=="string"))?!1:typeof R.content=="string"&&R.content.length>0||Array.isArray(I)&&I.length>0||typeof R.reasoning_content=="string"&&R.reasoning_content.length>0||typeof R.refusal=="string"&&R.refusal.length>0||(R.content===null||R.content==="")&&P.finish_reason==="content_filter"}));if(D&&$){x.protocol==="auto"&&to.set(x.baseUrl.toLowerCase(),W);let P=W==="anthropic"?Tr(U.data,v):{...U.data,usage:Ne(U.data.usage)},I=(Array.isArray(P.choices)?P.choices[0]:null)?.message||{},C=typeof I.content=="string"?I.content.trim():"",T=String(I.reasoning_content||I.reasoning||"").trim();return{ok:!0,status:U.status,model:v,providerId:x.id,providerName:x.name,protocol:W,latencyMs:K,text:C,thinking:T,chatCompletion:P,usage:{input_tokens:Number(P.usage?.prompt_tokens)||0,output_tokens:Number(P.usage?.completion_tokens)||0,cached_tokens:P.usage.cached_tokens,total_tokens:P.usage.total_tokens}}}let L=D?"Provider returned an invalid success response.":U.truncatedStream?"Truncated Anthropic stream: missing message_stop or stop reason.":U.transportFailed?"Provider request failed.":U.data?.error?.message||(typeof U.data?.error=="string"?U.data.error:"")||U.rawText?.slice(0,400)||`Upstream returned HTTP ${U.status}`,G=P=>e.providers.reduce((R,I)=>I?.apiKey?R.split(I.apiKey).join("[redacted]"):R,String(P));return{ok:!1,status:D?502:U.status||502,model:v,providerId:x.id,providerName:x.name,protocol:W,latencyMs:K,error:G(L),...U.truncatedStream?{truncatedStream:!0}:{}}}async function Ve({timeoutMs:e=750,fetchImpl:t=globalThis.fetch}={}){return Promise.all(so.map(async o=>{try{let n=await t(`${o.baseUrl}/models`,{signal:AbortSignal.timeout(e),redirect:"error",headers:{Accept:"application/json"}});if(n.status===401||n.status===403)return await n.body?.cancel(),{...o,detected:!0,requiresAuth:!0,status:n.status};if(n.ok){let r=await n.json();if(Array.isArray(r?.data)||Array.isArray(r?.models))return{...o,detected:!0,requiresAuth:!1,status:n.status}}else await n.body?.cancel();return{...o,detected:!1,status:n.status}}catch{return{...o,detected:!1,status:0}}}))}async function Ye(e,t,{providerId:o="",timeoutMs:n=25e3}={}){let r="amp_echo",s="amp-tool-check",a=[Et(r,"Echo a supplied diagnostic string.",{type:"object",properties:{value:{type:"string"}},required:["value"],additionalProperties:!1})];try{let i=await ge(e,{model:t,providerId:o,timeoutMs:n,maxTokens:256,skipCache:!0,tools:a,prompt:`Call ${r} with value "${s}". Do not answer with text.`}),l=F(i.chatCompletion?.choices?.[0]?.message?.tool_calls),c=i.ok&&l.some(d=>d?.type==="function"&&typeof d.id=="string"&&d.id&&d.function?.name===r&&Re(d.function.arguments)?.value===s);return{ok:!!c,supported:!!c,model:i.model,providerId:i.providerId,protocol:i.protocol,status:i.status,latencyMs:i.latencyMs,...c?{}:{error:i.ok?"Model did not return the expected JSON tool call.":i.error}}}catch{return{ok:!1,supported:!1,error:"Tool probe could not reach a configured model."}}}var to,F,cn,so,Ue=X(()=>{Gt();ce();eo();St();to=new Map;F=e=>Array.isArray(e)?e:[],cn={type:"object",properties:{}};so=[{id:"ollama",name:"Ollama",port:11434},{id:"lm-studio",name:"LM Studio",port:1234},{id:"vllm",name:"vLLM",port:8e3},{id:"llama-cpp",name:"llama.cpp",port:8080},{id:"cliproxyapi",name:"CLIProxyAPI (CPA)",port:8317},{id:"litellm",name:"LiteLLM Proxy",port:4e3}].map(e=>({...e,baseUrl:`http://127.0.0.1:${e.port}/v1`,protocol:"openai"}))});import Or from"node:https";import{pipeline as $r}from"node:stream/promises";import{brotliDecompressSync as Rr,gunzipSync as Nr,inflateSync as Ur}from"node:zlib";function bn(e,t){let o={maxOutputLength:Sn};switch(String(t||"").trim().toLowerCase()){case"gzip":return Nr(e,o);case"br":return Rr(e,o);case"deflate":return Ur(e,o);case"":case"identity":return e;default:throw new Error("Unsupported content encoding")}}function*lo(e,t=0){if(ne(e)){if(t>An)throw Object.assign(new Error("Generation envelope is too deeply nested"),{status:400});yield e;for(let o of kn)yield*lo(e[o],t+1)}}function Fr(e,t){let o=!1;for(let n of lo(e))for(let r of[n,n?.cachedContent,n?.cached_content])for(let s of[...vn(r?.contents),r?.systemInstruction,r?.system_instruction])for(let a of vn(s?.parts))if(!(!ne(a)||!Gr.some(i=>Object.hasOwn(a,i))))for(let i of["thoughtSignature","thought_signature"])sn(a[i])&&(Object.hasOwn(a,"functionCall")||Object.hasOwn(a,"function_call")?a[i]=xt:delete a[i],o=!0);if(o)return{body:Buffer.from(JSON.stringify(e)),modified:o,strippedEncoding:!!t}}function he(e,t,o,n){return Object.hasOwn(e,t)||(e[t]=o),n(e[t])?e[t]:void 0}function co(e){let t=pe(e),o=new Set(t.providers.filter(n=>n.enabled&&n.baseUrl).map(n=>n.id));return t.customModels.filter(n=>n.enabled&&o.has(n.providerId))}function Kr(e,t){let o=co(t);if(!ne(e)||!o.length)return e;let n=he(e,"models",{},ne);if(!n)return e;let r=new Set(Object.values(n).map(d=>d?.model)),s=new Set(o.map(d=>`byom/${d.alias}`)),a=334,i=[];function l(d,m,g,u,p=d){if(Object.hasOwn(n,d))return d==="gemini-pro-orchestrator"&&ne(n[d])&&(n[d].modelUrl=`gemini-api://http://127.0.0.1:${t?.gatewayPort||18349}/models/${p}`),!1;for(;a<=365&&r.has(`MODEL_PLACEHOLDER_M${a}`);)a++;if(a>365)return!1;let f=m.reasoningType!=="none",y=m.supportsImages!==!1||!!t?.routing?.multimodalModel;return n[d]={model:`MODEL_PLACEHOLDER_M${a++}`,displayName:g,modelUrl:`gemini-api://http://127.0.0.1:${t?.gatewayPort||18349}/models/${p}`,maxTokens:m.autoCompactLimit>0?Math.min(m.contextWindow,m.autoCompactLimit):m.contextWindow,maxOutputTokens:m.maxOutputTokens,recommended:d!=="gemini-pro-orchestrator",supportsThinking:f,supportsThoughtCirculation:f,supportsImages:y,supportedMimeTypes:{"text/plain":!0,...y?{"image/png":!0,"image/jpeg":!0,"image/webp":!0,"image/gif":!0}:{}},apiProvider:"API_PROVIDER_GOOGLE_GEMINI",modelProvider:"MODEL_PROVIDER_GOOGLE",toolFormatterType:"TOOL_FORMATTER_TYPE_NONE",quotaInfo:{remainingFraction:1},...f?{thinkingLevel:io[u]||io.high}:{}},i.push(d),!0}for(let d of o){let m=`byom/${d.alias}`,g=d.reasoningType!=="none"?[...new Set(d.effortLevels.length?d.effortLevels:[d.defaultEffort])].filter(u=>Object.hasOwn(io,u)).sort((u,p)=>wn[u]-wn[p]):[];if(g.length>1&&!Object.hasOwn(n,m)){let u=[],p=!1;for(let f of g){let y=`${m}-${f}`,v=f==="xhigh"?"Extra High":f[0].toUpperCase()+f.slice(1),x=Object.hasOwn(n,y);!s.has(y)&&(l(y,d,`${d.name} (${v})`,f)||x)&&(p=!0,u.push({thinkingSuffix:f,thinkingDisplayName:v}))}if(u.length){let f=he(e,"groupedModels",{},ne);if(f&&!Object.hasOwn(f,m)){let y=u.find(v=>v.thinkingSuffix===d.defaultEffort)?.thinkingSuffix||u[0].thinkingSuffix;f[m]={displayName:d.name,defaultThinkingSuffix:y,supportedThinkingLevels:u}}}else p||l(m,d,d.name,d.defaultEffort)}else l(m,d,d.name,d.defaultEffort)}let c=o.find(d=>d.roles.includes("orchestrator"));if(t?.routing?.unlockOrchestrator&&c&&l("gemini-pro-orchestrator",c,"Orchestrator",c.defaultEffort,`byom/${c.alias}`),i.length){let d=he(e,"agentModelSorts",[],Array.isArray);if(!d)return e;let m=d.find(f=>ne(f)&&/^recommended$/i.test(f.displayName));m||d.push(m={displayName:"Recommended"});let g=he(m,"groups",[],Array.isArray);if(!g)return e;let u=g.find(ne);u||g.push(u={displayName:"Models"});let p=he(u,"modelIds",[],Array.isArray);p&&(u.modelIds=[...new Set([...p,...i])])}return e}function Cn(e,t,o){let n="orchestrator-model-roles",r=e.find(l=>l?.name===n),s={};if(r&&Object.hasOwn(r,"stringValue")){if(typeof r.stringValue!="string")return;try{s=JSON.parse(r.stringValue)}catch{return e}if(!ne(s))return e}else if(r&&Object.keys(r).some(l=>/Value$/.test(l)))return;let a=JSON.stringify(s);for(let l of["orchestrator","executor"]){let c=he(s,`${l}s`,[],Array.isArray);if(!c)continue;let d=o.filter(m=>m.roles.includes(l)).map(m=>`byom/${m.alias}`);s[`${l}s`]=[...new Set(t?.routing?.unlockOrchestrator?[...d,...c]:[...c,...d])]}let i=JSON.stringify(s);r?a!==i&&(r.stringValue=i):e.push({name:n,stringValue:i})}function Hr(e,t){let o=co(t).filter(n=>n.roles.length);if(ne(e)&&o.length){let n=he(e,"flags",[],Array.isArray);n&&Cn(n,t,o)}return e}function qr(e,t){let o=co(t).filter(n=>n.roles.length);if(ne(e)&&o.length){let n=he(e,"experimentConfig",{},ne),r=n&&he(n,"experimentFlags",[],Array.isArray);r&&Cn(r,t,o)}return e}function Mt(e,t=[]){let o=new Set(["host","connection","keep-alive","transfer-encoding","te","trailer","upgrade","proxy-authorization","proxy-authenticate",...String(e.connection||"").toLowerCase().split(/\s*,\s*/),...t]);return Object.fromEntries(Object.entries(e).filter(([n,r])=>r!==void 0&&!o.has(n)))}async function Lt(e,t=Sn){let o=[],n=0;for await(let r of e.iterator({destroyOnReturn:!1})){if(n+=r.length,n>t)throw e.resume(),Object.assign(new Error("Payload too large"),{status:413});o.push(r)}return Buffer.concat(o)}function Wr(e,t,o){return new Promise((n,r)=>{let s=Or.request(e,t,n);s.on("error",r),s.setTimeout(9e4,()=>s.destroy(new Error("Upstream timed out"))),s.end(o)})}function je(e,t,o){e.writeHead(t,{"Content-Type":"application/json; charset=utf-8"}),e.end(JSON.stringify(o))}function xn(e){let t=typeof e=="string"?Ft(e):"";if(!t||!/^[\w.@-]+(?:\/[\w.@-]+)*$/.test(t)||/^(?:models|byom)$/i.test(t)||/^models\//i.test(t))throw Object.assign(new Error("Invalid generation model"),{status:422});return t}function Jr(e){let t=/"(?:\\[\s\S]|[^"\\])*"|[{}\[\],]/g,o=[],n=!0;for(let r;r=t.exec(e);){let[s]=r;if(s==="{"||s==="[")o.push(n&&s==="{"&&o.length<=An?new Set:null),n=!1;else if(s==="}"||s==="]")o.pop(),n=!1;else if(s===",")n=!1;else if(o.at(-1)){let a=t.lastIndex;for(;/\s/.test(e[a]||"");)a++;if(e[a]!==":")continue;let i=JSON.parse(s);if(n=kn.includes(i),i!=="model"&&!n)continue;let l=o.at(-1);if(l.has(i))throw Object.assign(new Error("Duplicate generation routing field"),{status:422});l.add(i)}}}function zr(e,t){if(!ne(t))throw Object.assign(new Error("Expected a JSON request object"),{status:400});let o=[];for(let a of lo(t))Object.hasOwn(a,"model")&&o.push(xn(a.model));if(o.some(a=>a!==o[0]))throw Object.assign(new Error("Conflicting generation models in request body"),{status:400});let n=t;for(;;){let a=_n.filter(l=>Object.hasOwn(n,l));if(!a.length)break;let i=n[a[0]];if(a.length>1||!ne(i)||Dr.some(l=>Object.hasOwn(n,l)))throw Object.assign(new Error("Ambiguous generation envelope"),{status:422});n=i}let r=e.match(/^\/v1(?:internal|alpha|beta|main)\/models\/(.+):[^/:]+$/)?.[1];if(!r&&!/^\/v1(?:internal|alpha|beta|main):[^/:]+$/.test(e))throw Object.assign(new Error("Invalid generation path"),{status:422});let s=[...r?[xn(r)]:[],...o];if(!s[0]||s.some(a=>a!==s[0]))throw Object.assign(new Error("Missing or conflicting generation model"),{status:422});return{input:n,model:s[0]}}function Vr(e){let t=o=>{let n=String(o).trim().replace(/^bearer\s+/i,"");return/^amp-local$/i.test(n)||Mo(n)};for(let o of Object.keys(e))(o.startsWith("x-amp-")||String(e[o]).split(",").some(t))&&delete e[o];if(e.cookie){let o=e.cookie.split(";").map(n=>n.trim()).filter(n=>{let r=n.indexOf("="),s=n.slice(0,r).trim().toLowerCase(),a=n.slice(r+1).trim().replace(/^"|"$/g,"");try{a=decodeURIComponent(a)}catch{}return r>0&&s!==pt&&!/^amp[-_]/.test(s)&&!t(a)});o.length?e.cookie=o.join("; "):delete e.cookie}}function Yr(e){let t=e.search.slice(1).split("&").filter(o=>{let n=new URLSearchParams(o).keys().next().value||"";return!/^(?:token$|(?:x[-_])?amp[-_])/i.test(n)}).join("&");return t?`?${t}`:""}async function Pn(e,t,{cfg:o,cloudCodeUpstreams:n=hn,aiCodeUpstreams:r=yn,handleByom:s,transport:a=Wr}={}){let i=new URL(e.url,"http://127.0.0.1"),l=i.pathname,c;try{c=decodeURIComponent(l)}catch{return je(t,400,{error:{message:"Invalid request path"}})}let d=c.match(jr)?.[1],m={"/v1internal:fetchAvailableModels":Kr,"/v1internal:listExperiments":Hr,"/v1alpha:fetchConfig":qr}[l],g=new AbortController,u=()=>g.abort();t.once("close",u);let p;try{let f=await Lt(e),y=Mt(e.headers,["content-length"]);if(Vr(y),d){if(e.method!=="POST")return je(t,400,{error:{message:"Generation requires POST"}});let h,S;try{S=Br.decode(bn(f,e.headers["content-encoding"])),h=JSON.parse(S)}catch(k){return je(t,k.code==="ERR_BUFFER_TOO_LARGE"?413:400,{error:{message:"Invalid generation body"}})}Jr(S);let{input:A,model:E}=zr(c,h);if(/^byom\//i.test(E))return typeof s!="function"?je(t,503,{error:{message:"BYOM handler unavailable"}}):await s(A,E,d);e.headers["content-encoding"]&&(y["content-encoding"]=e.headers["content-encoding"]);let w=Fr(h,y["content-encoding"]);if(w){f=w.body,w.strippedEncoding&&delete y["content-encoding"];for(let k of["content-md5","digest","content-digest"])delete y[k]}}m&&(y["accept-encoding"]="identity"),(f.length||e.headers["content-length"]!==void 0)&&(y["content-length"]=f.length);let v=ao(l),x=v?n:r,_=m&&["GET","POST"].includes(e.method),b=Array.isArray(x)?x:[x];for(let h of _?b:b.slice(0,1)){let S=new URL(h);if(!(v?hn:yn).includes(S.origin)||S.username||S.password||S.pathname!=="/"||S.search||S.hash)return je(t,502,{error:{message:"CloudCode upstream origin is not allowed"}});S.pathname=l,S.search=Yr(i);try{let A=await a(S,{method:e.method,headers:y,signal:g.signal},f);if(p?.destroy(),p=A,!_||!([401,403,404].includes(A.statusCode)||A.statusCode>=500))break}catch{if(g.signal.aborted)return}}if(!p)return je(t,502,{error:{message:"CloudCode upstream unavailable"}});if(m&&p.statusCode===200){let h=await Lt(p),S;try{let A=JSON.parse(bn(h,p.headers["content-encoding"]).toString("utf8")),E=JSON.stringify(A);m(A,{...o,gatewayPort:t.socket?.localPort||o?.gatewayPort});let w=JSON.stringify(A);w!==E&&(S=Buffer.from(w))}catch{}return S?(t.writeHead(200,{...Mt(p.headers,["content-encoding","content-length","content-md5","digest","content-digest","etag"]),"content-type":"application/json; charset=utf-8","content-length":S.length}),t.end(S)):(t.writeHead(200,Mt(p.headers)),t.end(h))}t.writeHead(p.statusCode,Mt(p.headers)),await $r(p,t)}catch(f){if(!t.headersSent&&!t.destroyed){let y=[400,413,422].includes(f.status)?f.status:502;je(t,y,{error:{message:y===502?"CloudCode proxy request failed":f.message}})}else t.writableEnded||t.destroy()}finally{t.off("close",u),p&&!p.complete&&p.destroy(),t.destroyed&&!t.writableEnded&&g.abort()}}var hn,yn,Sn,jr,Br,ne,vn,_n,kn,An,Dr,Gr,ao,En,io,wn,Mn=X(()=>{ce();St();tt();hn=["https://daily-cloudcode-pa.googleapis.com","https://cloudcode-pa.googleapis.com"],yn=["https://aicode.googleapis.com"],Sn=32*1024*1024,jr=/:(generateContent|streamGenerateContent|countTokens)\/*$/,Br=new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0}),ne=e=>e&&typeof e=="object"&&!Array.isArray(e),vn=e=>Array.isArray(e)?e:[],_n=["request","generateContentRequest","generate_content_request","body","payload"],kn=[..._n,"generationConfig","generation_config"],An=6,Dr=["contents","systemInstruction","system_instruction","cachedContent","cached_content","generationConfig","generation_config","tools","toolConfig","tool_config"],Gr=["text","functionCall","function_call","functionResponse","function_response","inlineData","inline_data","fileData","file_data","executableCode","executable_code","codeExecutionResult","code_execution_result"],ao=e=>/^\/v1internal[:/]/.test(e),En=e=>/^\/(?:v1alpha[:/]|v1beta:|v1main[:/])/.test(e);io={minimal:1,low:1,medium:2,high:3,xhigh:4,max:4},wn={minimal:0,low:1,medium:2,high:3,xhigh:4,max:5}});import{randomUUID as Ln}from"node:crypto";import{once as Xr}from"node:events";function In(e,t,o,n){let r=Ln().replace(/-/g,""),s={chat:`chatcmpl-${r}`,responses:`resp_${r}`,messages:`msg_${r}`}[t],a=`msg_${r}`,i=Math.floor(Date.now()/1e3),l={id:s,object:"chat.completion.chunk",created:i,model:o},c={id:s,object:"response",created_at:i,model:o},d={id:a,type:"message",status:"in_progress",role:"assistant",content:[]},m={type:"output_text",text:"",annotations:[]},g=new Set,u=new Map,p=0,f,y="",v=!1,x,_=!1,b=!1,h=!1,S,A=0,E,w=async($,L)=>{if(e.destroyed||n.aborted)throw new Error("Client disconnected.");e.headersSent||e.writeHead(200,{"Content-Type":"text/event-stream; charset=utf-8","Cache-Control":"no-cache, no-transform"});let G=$==="[DONE]"?$:JSON.stringify($);e.write(`${L?`event: ${L}
`:""}data: ${G}

`)||await Xr(e,"drain",{signal:n})},k=($,L)=>w({type:$,...t==="responses"?{sequence_number:A++}:{},...L},$),O=($,L,G=null)=>w({...l,choices:[{index:$,delta:L,finish_reason:G}]});async function K($){if(!_){if(_=!0,t==="responses"){let L={...c,status:"in_progress",output:[],usage:null};await k("response.created",{response:L}),await k("response.in_progress",{response:L})}else if(t==="messages"){let L=Ne($);await k("message_start",{message:{id:s,type:"message",role:"assistant",model:o,content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:L.input_tokens??Math.max(0,L.prompt_tokens-L.cached_tokens),output_tokens:0,cache_read_input_tokens:L.cached_tokens,...L.cache_creation_input_tokens!==void 0?{cache_creation_input_tokens:L.cache_creation_input_tokens}:{}}}})}}}async function U({index:$,text:L,usage:G}){if(t==="chat"){g.has($)||await O($,{role:"assistant"}),g.add($),L&&await O($,{content:L});return}S??=$,$===S&&(await K(G),!(t==="messages"&&x)&&(b||(b=!0,f=p++,t==="messages"?await k("content_block_start",{index:f,content_block:{type:"text",text:""}}):(await k("response.output_item.added",{output_index:f,item:d}),await k("response.content_part.added",{item_id:a,output_index:f,content_index:0,part:m}))),L&&(y+=L,t==="messages"?await k("content_block_delta",{index:f,delta:{type:"text_delta",text:L}}):await k("response.output_text.delta",{item_id:a,output_index:f,content_index:0,delta:L,logprobs:[]}))))}async function W({index:$,usage:L,id:G,name:P,arguments:R}){if(t==="chat"||!G||!P||(S??=$,$!==S||t==="messages"&&x&&x.callId!==G))return;await K(L);let I=u.get(G);I||(I={callId:G,id:`fc_${Ln().replace(/-/g,"")}`,index:p++,length:0},u.set(G,I),t==="messages"?(b&&!v&&(await k("content_block_stop",{index:f}),v=!0),x=I,await k("content_block_start",{index:I.index,content_block:{type:"tool_use",id:G,name:P,input:{}}})):await k("response.output_item.added",{output_index:I.index,item:{id:I.id,type:"function_call",status:"in_progress",call_id:G,name:P,arguments:""}}));let C=R.slice(I.length);C&&(I.length=R.length,t==="messages"?await k("content_block_delta",{index:I.index,delta:{type:"input_json_delta",partial_json:C}}):await k("response.function_call_arguments.delta",{item_id:I.id,output_index:I.index,delta:C}))}async function D($){if(h)return t==="chat"&&await w("[DONE]"),t==="messages"&&await w(E,"message_stop"),e.end();if(t==="chat"){for(let[L,G]of $.choices.entries()){let P=G.index??L,{content:R,tool_calls:I,reasoning_content:C,refusal:T}=G.message;g.has(P)||await U({index:P,text:R}),C&&await O(P,{reasoning_content:C}),T&&await O(P,{refusal:T}),I?.length&&await O(P,{tool_calls:I.map((J,oe)=>({index:oe,...J}))}),await O(P,{},G.finish_reason||"stop")}await w({...l,choices:[],usage:$.usage}),await w("[DONE]")}else{let L=$.choices,G=L.find((R,I)=>(R.index??I)===S)||L[0],P={...$,choices:[G]};if(await K($.usage),t==="messages"){let R=Ct(P,o),I=R.content;b&&!v&&await k("content_block_stop",{index:f}),x&&await k("content_block_stop",{index:x.index});let C=I.flatMap(T=>{if(T.type==="tool_use"&&u.has(T.id))return[];if(T.type!=="text"||!b)return[T];let J=T.text.slice(y.length);return J?[{...T,text:J}]:[]});for(let T of C){let J=p++,[oe,Ee,ko]=T.type==="tool_use"?["input","input_json_delta",JSON.stringify(T.input)]:T.type==="thinking"?["thinking","thinking_delta",T.thinking]:["text","text_delta",T.text];await k("content_block_start",{index:J,content_block:{...T,[oe]:T.type==="tool_use"?{}:""}}),ko&&await k("content_block_delta",{index:J,delta:{type:Ee,[T.type==="tool_use"?"partial_json":oe]:ko}}),await k("content_block_stop",{index:J})}await k("message_delta",{delta:{stop_reason:R.stop_reason,stop_sequence:null},usage:R.usage}),await k("message_stop",{})}else{let R={...Pt(P,o),...c},I=[];for(let C of R.output){let T;if(C.type==="message"){C.id=a;let J=C.content[0];b||await U({index:G.index??0,text:J.text}),T=f;let oe={item_id:a,output_index:T,content_index:0};await k("response.output_text.done",{...oe,text:J.text,logprobs:[]}),await k("response.content_part.done",{...oe,part:J})}else{let J=u.get(C.call_id);T=J?.index??p++,J?C.id=J.id:await k("response.output_item.added",{output_index:T,item:{...C,arguments:"",status:"in_progress"}});let oe={item_id:C.id,output_index:T},Ee=C.arguments?.slice(J?.length||0);Ee&&await k("response.function_call_arguments.delta",{...oe,delta:Ee}),await k("response.function_call_arguments.done",{...oe,arguments:C.arguments,name:C.name})}await k("response.output_item.done",{output_index:T,item:C}),I[T]=C}R.output=I.filter(Boolean),await k("response.completed",{response:R})}}e.end()}async function j($,L){return t==="chat"&&$==="openai"&&(Array.isArray(L?.choices)||L?.usage)?(h=!0,await w(L)):t==="messages"&&$==="anthropic"&&/^(?:message_(?:start|delta|stop)|content_block_(?:start|delta|stop)|ping)$/.test(L?.type)&&(h=!0,L.type==="message_stop"?E=L:await w(L,L.type)),h}async function le($){await k("error",{error:{type:"api_error",message:$}}),e.end()}return{delta:U,finish:D,providerEvent:j,toolDelta:W,failTruncatedMessages:le}}var Tn=X(()=>{Ue()});import uo from"node:fs";import{createHmac as Qr,randomBytes as Zr}from"node:crypto";function Un(e){let t=uo.lstatSync(e);return!t.isFile()||t.size!==64||process.getuid&&(t.uid!==process.getuid()||t.mode&63)?"":uo.readFileSync(e,"utf8")}function jn(e){let t=$n(),o;return{sign:n=>Rn(n)?Nn(t,n):null,publish(n){try{let r=On(e,n);re(r,t),o=r}catch{}},remove(){try{o&&Un(o)===t&&uo.unlinkSync(o)}catch{}}}}async function po(e,t){try{let o=Un(On(e,t));if(!Rn(o))return!1;let n=$n(),r=await fetch(`http://127.0.0.1:${t}/healthz/ownership?challenge=${n}`,{signal:AbortSignal.timeout(1e3),redirect:"error"}),s=r.headers.get("x-amp-gateway-proof");return await r.body?.cancel(),r.ok&&jt(s,Nn(o,n))}catch{return!1}}var On,$n,Rn,Nn,fo=X(()=>{ce();tt();On=(e,t)=>`${e||Fe()}.gateway-${t}.runtime`,$n=()=>Zr(32).toString("hex"),Rn=e=>typeof e=="string"&&/^[a-f0-9]{64}$/.test(e),Nn=(e,t)=>Qr("sha256",e).update(`amp-gateway:${t}`).digest("hex")});import es from"node:http";function ye(e){it.unshift({time:new Date().toISOString(),model:e.model||"unknown",provider:e.provider||"unknown",protocol:e.protocol||"auto",surface:e.surface||"gateway",status:e.status||200,latencyMs:Number(e.latencyMs)||0,tokens:Number(e.tokens??e.usage?.total_tokens)||0,cachedTokens:Number(e.cachedTokens??e.usage?.cached_tokens)||0,cacheHit:!!(e.cacheHit??(e.cachedTokens??e.usage?.cached_tokens)>0)}),it.length>It&&(it.length=It)}function ts(){return[...it]}function os(e=it){return e.reduce((t,o)=>({requests:t.requests+1,tokens:t.tokens+o.tokens,cachedTokens:t.cachedTokens+o.cachedTokens,cacheHits:t.cacheHits+Number(o.cacheHit)}),{requests:0,tokens:0,cachedTokens:0,cacheHits:0})}async function ke(e){let t=ts();if(e?.shared&&/^http:\/\/127\.0\.0\.1:\d+$/.test(e.url||""))try{let o=await fetch(`${e.url}/usage`,{redirect:"error",signal:AbortSignal.timeout(600)});if(o.ok){let n=await o.json();n.service==="antigravity-multi-provider-gateway"&&Array.isArray(n.logs)&&(t=[...t,...n.logs.slice(0,It)].sort((r,s)=>s.time.localeCompare(r.time)).slice(0,It))}else await o.body?.cancel()}catch{}return{logs:t,usage:os(t)}}async function Bn(e){let t=(await Lt(e)).toString("utf8");try{let o=t.trim()?JSON.parse(t):{};if(!o||typeof o!="object"||Array.isArray(o))throw new Error;return o}catch{throw new Error("Malformed JSON payload")}}function te(e,t,o){e.writeHead(t,{"Content-Type":"application/json; charset=utf-8"}),e.end(JSON.stringify(o))}function Dn(e){return e===400?"INVALID_ARGUMENT":e===401?"UNAUTHENTICATED":e===403?"PERMISSION_DENIED":e===404?"NOT_FOUND":e===429?"RESOURCE_EXHAUSTED":e===503?"UNAVAILABLE":e===504?"DEADLINE_EXCEEDED":e>=500?"INTERNAL":"INVALID_ARGUMENT"}function ns(e,t,o={}){return e!==429?[]:[{"@type":"type.googleapis.com/google.rpc.ErrorInfo",reason:/quota|insufficient|balance|credit|billing|exhaust/i.test(String(t||""))?"QUOTA_EXHAUSTED":"RATE_LIMIT_EXCEEDED",domain:"cloudcode-pa.googleapis.com",metadata:{...o.model?{model:String(o.model)}:{},...o.provider?{provider:String(o.provider)}:{}}}]}async function Xe({host:e="127.0.0.1",port:t,configPath:o,cloudCodeUpstreams:n,aiCodeUpstreams:r,cloudCodeTransport:s,smartRouter:a=new vt,replayCache:i=new wt}={}){if(e!=="127.0.0.1")throw new Error("Gateway must bind to 127.0.0.1.");let l=M(o),c=Number(t!==void 0?t:l.gatewayPort||18349),d=Date.now(),m=jn(o);async function g(y,v,x,_,b,h,S=!1,A=!0){let E=(C,T,J=Dn(C),oe={})=>{let Ee=ns(C,T,oe);return te(b,C,{error:{code:C,message:T,status:J,...Ee.length?{details:Ee}:{}}})},w,k,O;try{if(w=a.route(y,x,v),_==="countTokens"){let C=bt(v);return te(b,200,{totalTokens:C})}O=JSON.stringify([w.target.provider.id,w.target.provider.baseUrl,w.target.modelId]),k=un(v,{replayCache:i,replayScope:O})}catch(C){return E(400,C.message,"INVALID_ARGUMENT")}let K=w.target.provider,U=`${K.id}::${w.target.modelId.toLowerCase()}`,W=a.circuitBreaker.acquire(U);if(!W){let C=a.circuitBreaker.lastStatus?.(U)===429?429:503;return ye({model:w.target.modelId,provider:K.name,surface:h,status:C}),C===429?E(429,`Model quota exhausted or rate-limited (${w.target.modelId} on ${K.name}). Switch models or wait for quota reset.`,"RESOURCE_EXHAUSTED",{model:w.target.modelId,provider:K.name}):E(503,`Model ${w.target.modelId} on ${K.name} is cooling down after repeated errors.`,"UNAVAILABLE",{model:w.target.modelId,provider:K.name})}let D,j=Date.now(),le=_==="streamGenerateContent",$=new AbortController,L=()=>$.abort();b.once("close",L);let G=new Set,P=C=>{if(b.destroyed)return;let T=JSON.stringify(S?{response:C}:C);b.headersSent?A||b.write(","):(b.writeHead(200,{"Content-Type":A?"text/event-stream; charset=utf-8":"application/json; charset=utf-8","Cache-Control":"no-cache, no-transform"}),A||b.write("[")),b.write(A?`data: ${T}

`:T)};try{D=await ge(y,{...k,model:w.target.modelId,providerId:K.id,effort:w.effort||k.effort,skipCache:w.skipCache,signal:$.signal,onDelta:le?({index:C,text:T})=>{G.add(C),P({candidates:[{index:C,content:{role:"model",parts:[{text:T}]}}],modelVersion:w.target.modelId})}:void 0})}catch{D={status:502,latencyMs:Date.now()-j,error:"Provider request failed."}}finally{b.off("close",L),W($.signal.aborted?499:D?.status||502)}if(ye({model:w.target.modelId,provider:K.name,protocol:D.protocol,surface:h,status:D.status,latencyMs:D.latencyMs,usage:D.usage}),b.destroyed)return;if(!D.ok){if(b.headersSent)return b.destroy();let C=D.status||502;return E(C,D.error,Dn(C),{model:w.target.modelId,provider:K.name})}let R=bt(v),I=pn(D.chatCompletion,D.model,{replayCache:i,replayScope:O,estimatedPromptTokens:R});if(!le)return te(b,200,S?{response:I}:I);for(let C of I.candidates)G.has(C.index)&&(C.content.parts=C.content.parts.filter(T=>T.functionCall));P(I),b.end(A?"":"]")}async function u(y,v){let x=p.address()?.port||c;if(!new Set([`127.0.0.1:${x}`,`localhost:${x}`,...x===80?["127.0.0.1","localhost"]:[]]).has(y.headers.host)||y.headers.origin&&y.headers.origin!==`http://${y.headers.host}`)return te(v,403,{error:{message:"Invalid gateway host or origin."}});let b;try{b=new URL(y.url||"/",`http://${e}`)}catch{return te(v,400,{error:{message:"Invalid request URL."}})}let h=b.pathname;if(y.method==="GET"&&h==="/healthz/ownership"){let E=m.sign(b.searchParams.get("challenge"));return E?(v.writeHead(204,{"X-AMP-Gateway-Proof":E,"Cache-Control":"no-store"}),v.end()):te(v,400,{error:"Invalid challenge"})}if(y.method==="GET"&&(h==="/health"||h==="/healthz")){let E=M(o);return te(v,200,{ok:!0,service:"antigravity-multi-provider-gateway",version:"2.2.3",host:e,port:p.address()?.port||c,uptimeSec:Math.round((Date.now()-d)/1e3),rssMb:Math.round(process.memoryUsage().rss/(1024*1024)*10)/10,providersCount:E.providers.filter(w=>w.enabled!==!1).length,enabledModelsCount:E.customModels.filter(w=>w.enabled!==!1).length})}if(y.method==="GET"&&h==="/usage")return te(v,200,{service:"antigravity-multi-provider-gateway",...await ke()});if(ao(h)||En(h)){let E=M(o);return Pn(y,v,{cfg:E,cloudCodeUpstreams:n,aiCodeUpstreams:r,transport:s,handleByom:(w,k,O)=>g(E,w,k,O,v,`gateway:${h}`,!0,!0)})}if(y.method==="GET"&&h==="/v1/models"){let w=M(o).customModels.filter(k=>k.enabled!==!1).map(k=>({id:k.id,object:"model",created:Math.floor(d/1e3),owned_by:k.providerName||"multi-provider",context_window:k.contextWindow,auto_compact_token_limit:k.autoCompactLimit}));return te(v,200,{object:"list",data:w})}let S={"/v1/chat/completions":"chat","/v1/responses":"responses","/v1/messages":"messages"}[h];if(y.method==="POST"&&S){let E=(O,K)=>te(v,O,{...S==="messages"?{type:"error"}:{},error:{...S==="messages"?{type:O<500?"invalid_request_error":"api_error"}:{},message:K}}),w=new AbortController,k=()=>w.abort();v.once("close",k);try{let O=await Bn(y);if(S!=="responses"&&!Array.isArray(O.messages))return E(400,"`messages` must be an array.");let K=M(o),U=O.model||K.defaultModel,W=S==="responses"?fn(O,U):S==="messages"?mn(O,U):O,D=O.stream===!0?In(v,S,U,w.signal):null,j=await ge(K,{model:U,messages:W.messages,maxTokens:W.max_tokens||W.max_completion_tokens||4096,temperature:W.temperature,effort:W.reasoning_effort,tools:Array.isArray(W.tools)?W.tools:[],toolChoice:W.tool_choice,signal:w.signal,onDelta:D?.delta,onProviderEvent:D?.providerEvent,onToolDelta:D?.toolDelta});if(ye({model:j.model,provider:j.providerName,protocol:j.protocol,surface:`gateway:${h}`,status:j.status,latencyMs:j.latencyMs,usage:j.usage}),v.destroyed)return;if(!j.ok)return v.headersSent&&S==="messages"&&j.truncatedStream?await D.failTruncatedMessages(j.error):v.headersSent?v.destroy():E(j.status||502,j.error);if(D)return await D.finish(j.chatCompletion);let le=S==="responses"?Pt(j.chatCompletion,j.model):S==="messages"?Ct(j.chatCompletion,j.model):j.chatCompletion;return te(v,200,le)}catch(O){return v.destroyed?void 0:v.headersSent?v.destroy():E(O.status||400,O.message)}finally{v.off("close",k)}}if(y.method==="GET"&&h==="/v1beta/models"){let w=M(o).customModels.filter(k=>k.enabled!==!1).map(k=>({name:`models/${k.id}`,displayName:k.name||k.id,inputTokenLimit:k.contextWindow||131072,outputTokenLimit:k.maxOutputTokens||8192,supportedGenerationMethods:["generateContent","streamGenerateContent","countTokens"]}));return te(v,200,{models:w})}let A=h.match(/^\/(?:v1beta\/)?models\/(.+):(generateContent|streamGenerateContent|countTokens)$/);if(y.method==="POST"&&A)try{let E=await Bn(y),w=decodeURIComponent(A[1]),k=A[2];return await g(M(o),E,w,k,v,`gateway:/v1beta/models/${k}`,!1,b.searchParams.get("alt")!=="json")}catch(E){let w=E.status||400;return v.headersSent?v.destroy():te(v,w,{error:{code:w,message:E.message,status:"INVALID_ARGUMENT"}})}return te(v,404,{error:{message:`Route not found: ${y.method} ${h}`}})}let p=es.createServer((y,v)=>{u(y,v).catch(()=>{v.destroyed||v.writableEnded||(v.headersSent?v.destroy():te(v,500,{error:{message:"Gateway request failed."}}))})});await new Promise((y,v)=>{p.once("error",v),p.listen(c,e,()=>{p.removeListener("error",v),m.publish(p.address().port),y()})});let f=p.address().port;return{server:p,host:e,port:f,url:`http://${e}:${f}`,close:()=>new Promise(y=>{m.remove(),p.close(()=>y()),p.closeIdleConnections?.()})}}var it,It,at=X(()=>{ce();Mn();eo();St();Tn();fo();Ue();it=[],It=50});import ho from"node:fs";function Fn(e){return e.find(t=>ho.existsSync(t))||null}function rs(){if(mo===null){let e=Fn([new URL("./mcp-app-sdk.min.js",import.meta.url),new URL("../dist/mcp-app-sdk.min.js",import.meta.url)]);mo=e?ho.readFileSync(e,"utf8"):""}return mo}function ss(){if(go===null){let e=Fn([new URL("../../assets/logo.svg",import.meta.url),new URL("../assets/logo.svg",import.meta.url)]);go=e?"data:image/svg+xml;base64,"+ho.readFileSync(e).toString("base64"):""}return go}function Tt({mode:e="standalone",initialTab:t="providers",csrfToken:o="",cspNonce:n="",gatewayPort:r=18349}={}){let s=e==="sidecar",a=e==="mcp-app",i=["providers","catalog","integration","usage"].includes(t)?t:"providers",l=String(o||"").replace(/[^a-zA-Z0-9_-]/g,""),c=String(n||"").replace(/[^a-zA-Z0-9_-]/g,""),d=Number(r)||18349,m=s?'<script src="/preload.js"></script>':a?`<script>${rs()}</script>`:"",g=a?ss():"/favicon.svg";return`<!DOCTYPE html>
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
              <span class="pill mono compact version-pill" id="appVersionPill" title="Plugin version">v${Gn}</span>
            </div>
            <div class="brand-sub">${a?"Antigravity Native MCP App":s?"Antigravity Aux-Pane Sidecar":"Antigravity Plugin &amp; Universal Gateway"}</div>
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
    const IS_SIDECAR = ${s?"true":"false"};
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
        const app = new sdk.App({ name: "Multi-Provider Studio", version: "${Gn}" }, {});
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
      ...${JSON.stringify(so)},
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
</html>`}var Gn,mo,go,yo=X(()=>{Ue();Gn="2.2.3",mo=null,go=null});import{execFile as vo}from"node:child_process";import bo from"node:fs";import is from"node:http";import{fileURLToPath as as}from"node:url";function Qe(e,t=8*1024*1024){return new Promise((o,n)=>{let r=[],s=0;e.on("data",a=>{if(s+=a.length,s>t)return e.destroy(new Error("Payload too large")),n(new Error("Payload too large"));r.push(a)}),e.on("end",()=>{let a=Buffer.concat(r).toString("utf8").trim();if(!a)return o({});try{o(JSON.parse(a))}catch{n(new Error("Malformed JSON request body"))}}),e.on("error",n)})}function Kn(e){let t=[new URL(`../../assets/${e}`,import.meta.url),new URL(`../assets/${e}`,import.meta.url)].find(o=>bo.existsSync(o));return t?as(t):""}function B(e,t,o,n={}){let r=Buffer.from(JSON.stringify(o),"utf8");e.writeHead(t,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Length":String(r.length),...n}),e.end(r)}function Ot(e){try{let t=new URL(e);return t.protocol!=="http:"&&t.protocol!=="https:"?!1:(process.platform==="win32"?vo("rundll32.exe",["url.dll,FileProtocolHandler",t.toString()],{windowsHide:!0},()=>{}):process.platform==="darwin"?vo("open",[t.toString()],()=>{}):vo("xdg-open",[t.toString()],()=>{}),!0)}catch{return!1}}async function wo(e,{configPath:t=void 0,getGatewayInfo:o=()=>({running:!1,url:""})}={}){if(Array.isArray(e?.providers))for(let s of e.providers){if(!s||!String(s.baseUrl||"").trim()){let a=new Error("Each provider must have a non-empty Base URL");throw a.statusCode=400,a}try{let a=new URL(String(s.baseUrl).trim());if(a.protocol!=="http:"&&a.protocol!=="https:"){let i=new Error("Provider Base URL must use http:// or https://");throw i.statusCode=400,i}}catch(a){if(a.statusCode)throw a;let i=new Error(`Invalid Base URL: ${s.baseUrl}`);throw i.statusCode=400,i}}let n=Ke(e,t),r=!1;if((!t||n.agyCliSettingsPath)&&Array.isArray(n.syncedAgyModelKeys)&&n.syncedAgyModelKeys.length>0)try{let s=await o(),i=(await ue(n)).url||s?.url;i&&(rt(n,{configPath:t,gatewayUrl:i}),r=!0)}catch{}return{saved:n,autoSyncedCli:r}}async function Ae(e,t="",o=void 0){let n=(e.providers||[]).filter(d=>d&&d.baseUrl&&(t?d.id===t:d.enabled!==!1));if(n.length===0)throw new Error("No enabled providers with a valid Base URL to fetch from.");let r=(e.cachedCatalogModels||[]).filter(d=>!n.some(m=>m.id===d.providerId)),s=0,a=new Map,i=[];for(let d of n)try{let{models:m}=await gn(d);s+=m.length,r=r.concat(m);for(let g of m)a.set(`${d.id}::${g.id.toLowerCase()}`,g)}catch(m){i.push(m.message)}if(s===0&&i.length>0)throw new Error(i.join("; "));let l=(e.customModels||[]).map(d=>{let m=a.get(`${d.providerId}::${d.id.toLowerCase()}`);if(!m)return d;let g=Number(d.contextWindow)||0,u=Number(d.autoCompactLimit)||0,p=u===Math.round(g*.9),f=m.contextWindow||g;return{...d,contextWindow:f,autoCompactLimit:p?Math.round(f*.9):u,maxOutputTokens:m.maxOutputTokens||d.maxOutputTokens}});return{saved:Ke({...e,customModels:l,cachedCatalogModels:r},o),fetchedCount:s,warnings:i}}async function $t({host:e="127.0.0.1",port:t=void 0,sessionToken:o=Co(),configPath:n=void 0,mcpDispatcher:r=null,getGatewayInfo:s=()=>({running:!1,url:""}),requireGatewayForSync:a=!1}={}){if(e!=="127.0.0.1")throw new Error("Studio must bind to 127.0.0.1.");let i=Date.now(),l=M(n),c=Number(t!==void 0?t:l.studioPort||18340),d=async()=>{let p=M(n),f=await s(),y=await ue(p);return{ok:!0,config:be(p),gatewayRunning:!!f?.running,gatewayUrl:f?.url||`http://127.0.0.1:${p.gatewayPort||18349}`,externalRouter:y,agySync:$e(p,{gatewayUrl:y.url||f?.url}),...await ke(f)}},m=is.createServer(async(p,f)=>{let y=m.address()?.port||c;if(![`127.0.0.1:${y}`,`localhost:${y}`,...y===80?["127.0.0.1","localhost"]:[]].includes(p.headers.host))return B(f,403,{ok:!1,error:"Invalid Studio host."});try{let v=p.url||"/",x=v.split("?")[0];if(x==="/health"&&p.method==="GET"){let _=M(n);return B(f,200,{ok:!0,service:"antigravity-multi-provider-studio",version:"2.2.3",uptimeSec:Math.round((Date.now()-i)/1e3),rssMb:Math.round(process.memoryUsage().rss/(1024*1024)*10)/10,providersConfigured:_.providers.length,enabledModels:_.customModels.filter(b=>b.enabled!==!1).length})}if(x==="/favicon.svg"&&p.method==="GET"){let _=Kn("logo.svg");if(_){let b=bo.readFileSync(_);return f.writeHead(200,{"Content-Type":"image/svg+xml; charset=utf-8","Cache-Control":"public, max-age=86400","Content-Length":String(b.length)}),f.end(b)}}if((x==="/favicon.ico"||x==="/favicon.png")&&p.method==="GET"){let _=Kn("icon.png");if(_){let b=bo.readFileSync(_);return f.writeHead(200,{"Content-Type":"image/png","Cache-Control":"public, max-age=86400","Content-Length":String(b.length)}),f.end(b)}return f.writeHead(204),f.end()}if((x==="/"||x==="/studio")&&p.method==="GET"){let _=ft(p,o,{port:y,allowQueryToken:!0});if(!_.ok)return B(f,_.status,{ok:!1,error:_.reason});let b=M(n),S=new URL(v,"http://127.0.0.1").searchParams.get("preview")==="sidecar",A=Ut(),E=Tt({mode:S?"sidecar":"standalone",csrfToken:o,cspNonce:A,gatewayPort:b.gatewayPort||18349}),w=Buffer.from(E,"utf8"),k={"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Frame-Options":"DENY","X-Content-Type-Options":"nosniff","Content-Security-Policy":`default-src 'self'; style-src 'unsafe-inline'; script-src 'self' 'nonce-${A}'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'`,"Content-Length":String(w.length)};return _.usedQueryToken&&(k["Set-Cookie"]=Io(o)),f.writeHead(200,k),f.end(w)}if(x==="/preload.js"&&p.method==="GET")return f.writeHead(200,{"Content-Type":"application/javascript; charset=utf-8"}),f.end(`// Standalone preview shim
`);if(x==="/mcp"){let _=ft(p,o,{port:y,allowQueryToken:!1});if(!_.ok)return B(f,_.status,{jsonrpc:"2.0",id:null,error:{code:-32001,message:_.reason}});if(!r)return B(f,503,{jsonrpc:"2.0",id:null,error:{code:-32603,message:"MCP dispatcher not attached"}});if(p.method==="POST"){let b=await Qe(p),h=await r.handleMessage(b);return h===null?(f.writeHead(202),f.end()):B(f,200,h)}return B(f,405,{ok:!1,error:"Method not allowed"})}if(x.startsWith("/api/")){let _=ft(p,o,{port:y,allowQueryToken:!1});if(!_.ok)return B(f,_.status,{ok:!1,error:_.reason});if(x==="/api/state"&&p.method==="GET")return B(f,200,await d());if(x==="/api/usage"&&p.method==="GET")return B(f,200,{ok:!0,...await ke(await s())});if(x==="/api/detect-local"&&["GET","POST"].includes(p.method))return B(f,200,{ok:!0,servers:await Ve()});if(x==="/api/test-tools"&&p.method==="POST"){let b=await Qe(p);if(!String(b?.model||"").trim())return B(f,400,{ok:!1,error:"`model` is required"});let h=await Ye(M(n),String(b.model),{providerId:String(b.providerId||"")});return B(f,h.ok?200:422,h)}if(x==="/api/save"&&p.method==="POST"){let b=await Qe(p);try{let{autoSyncedCli:h}=await wo(b,{configPath:n,getGatewayInfo:s});return B(f,200,{...await d(),autoSyncedCli:h})}catch(h){if(h?.statusCode===400)return B(f,400,{ok:!1,error:h.message});throw h}}if(x==="/api/fetch-models"&&p.method==="POST"){let b=await Qe(p),h=M(n),S=await Ae(h,String(b?.providerId||""),n);return B(f,200,{...await d(),fetchedCount:S.fetchedCount,warnings:S.warnings})}if(x==="/api/test-model"&&p.method==="POST"){let b=await Qe(p),h=String(b?.model||"").trim();if(!h)return B(f,400,{ok:!1,error:"`model` is required"});let S=M(n),A=await ge(S,{model:h,providerId:String(b?.providerId||""),prompt:"Reply in one short sentence confirming you are online.",maxTokens:96,timeoutMs:25e3});return ye({model:A.model,provider:A.providerName,protocol:A.protocol,surface:"studio-test",status:A.status,latencyMs:A.latencyMs,usage:A.usage}),A.ok?B(f,200,{ok:!0,model:A.model,providerName:A.providerName,latencyMs:A.latencyMs,reply:A.text||"(200 OK)"}):B(f,502,{ok:!1,error:A.error,latencyMs:A.latencyMs})}if(x==="/api/sync-agy"&&p.method==="POST"){let b=M(n),h=await s();if(h?.ownershipConflict||a&&(!h?.running||!h?.url))return B(f,503,{ok:!1,error:"Cannot sync without a verified AMP gateway."});let S=await ue(b),A={...Je(b,{configPath:n,gatewayUrl:S.url||h?.url,useExternalRouter:!!S.url}),routedVia:S.detected?"external-router":"standalone"};return B(f,200,{...await d(),syncResult:A})}if(x==="/api/unsync-agy"&&p.method==="POST"){let b=M(n),h=await s(),S=ze(b,{configPath:n,gatewayUrl:h?.url||void 0});return B(f,200,{...await d(),unsyncResult:S})}if(x==="/api/export-config"&&p.method==="POST"){let b=M(n);return B(f,200,{ok:!0,bundle:He(b,{redact:!0})})}if(x==="/api/import-config"&&p.method==="POST"){let b=await Qe(p),h=b?.bundle||b,S=b?.replace===!0,A=qe(h,n,{replace:S}),E=0,w=[];if(b?.fetchModels===!0)try{let k=await Ae(A.saved,"",n);E=k.fetchedCount,w=k.warnings}catch(k){w=[k.message]}return B(f,200,{...await d(),importedProviders:A.importedProviders,importedModels:A.importedModels,fetchedCount:E,warnings:w})}return B(f,404,{ok:!1,error:`Unknown API route: ${x}`})}return B(f,404,{ok:!1,error:"Not found"})}catch(v){return B(f,400,{ok:!1,error:v.message||String(v)})}});await new Promise((p,f)=>{m.once("error",f),m.listen(c,e,()=>{m.removeListener("error",f),p()})}),m.once("close",Po(o));let g=m.address().port,u=`http://${e}:${g}`;return{server:m,host:e,port:g,sessionToken:o,baseUrl:u,authenticatedUrl:`${u}/?token=${o}`,close:()=>new Promise(p=>m.close(()=>p()))}}var Rt=X(()=>{ce();ht();Ue();tt();at();yo();Ce()});function N(e,t=!1,o=void 0){return{content:[{type:"text",text:typeof e=="string"?e:JSON.stringify(e,null,2)}],...o!==void 0?{structuredContent:o}:{},...t?{isError:!0}:{}}}var ls,cs,Hn,Ze,xo=X(()=>{ce();ht();Ce();Ue();Rt();at();yo();ls={name:"antigravity-multi-provider",version:"2.2.3"},cs=[{uri:"ui://multi-provider/providers.html",name:"LLM Providers",description:"Configure external LLM providers (CPA, LiteLLM, OpenRouter, Gemini, Anthropic, DeepSeek, Ollama) and import/export portable configs.",mimeType:"text/html;profile=mcp-app",_meta:{ui:{prefersBorder:!1}}},{uri:"ui://multi-provider/catalog.html",name:"Model Catalog",description:"Browse, enable, test, and configure external LLM models, context windows, and 90% auto-compact limits.",mimeType:"text/html;profile=mcp-app",_meta:{ui:{prefersBorder:!1}}}],Hn=[{name:"amp_list_models",description:"List configured external LLM providers and enabled/cached models with context windows, 90% auto-compact limits, and reasoning capabilities.",inputSchema:{type:"object",properties:{include_cached_catalog:{type:"boolean",description:"Include discovered catalog models in addition to enabled custom models (default: false)."},provider_id:{type:"string",description:"Optional provider ID filter."}}}},{name:"amp_chat",description:"Send a prompt or multi-turn conversation to an external LLM model configured in antigravity-multi-provider (CLIProxyAPI/CPA, OpenRouter, Anthropic, Gemini, DeepSeek, Groq, Ollama).",inputSchema:{type:"object",properties:{model:{type:"string",description:"Target model ID (omit to use defaultModel or first enabled model)."},prompt:{type:"string",description:"User prompt when `messages` is omitted."},messages:{type:"array",description:"Optional multi-turn messages array ([{ role: 'user'|'assistant', content: '...' }]).",items:{type:"object",properties:{role:{type:"string",enum:["user","assistant"]},content:{type:"string"}},required:["role","content"]}},system:{type:"string",description:"Optional system instruction."},effort:{type:"string",enum:["low","medium","high","xhigh"],description:"Optional reasoning effort level."},max_tokens:{type:"integer",description:"Maximum output tokens (default: 4096)."},temperature:{type:"number",description:"Optional sampling temperature (0.0 to 2.0)."},provider_id:{type:"string",description:"Optional provider ID override."}}}},{name:"amp_compare_models",description:"Query 2 to 5 external models in parallel on the same prompt or review task and return side-by-side outputs, token usage, and latency.",inputSchema:{type:"object",properties:{models:{type:"array",items:{type:"string"},minItems:2,maxItems:5,description:"List of 2 to 5 external model IDs to query concurrently."},prompt:{type:"string",description:"Shared prompt or architectural question."},system:{type:"string",description:"Optional shared system instruction."},effort:{type:"string",enum:["low","medium","high","xhigh"]},max_tokens:{type:"integer"}},required:["models","prompt"]}},{name:"amp_fetch_catalog",description:"Fetch /v1/models and /v1beta/models from configured LLM providers and refresh context window and 90% auto-compact metadata.",inputSchema:{type:"object",properties:{provider_id:{type:"string",description:"Optional provider ID to fetch (fetches all enabled providers when omitted)."}}}},{name:"amp_configure_provider",description:"Add or update an external LLM provider or enable models in the catalog. API keys are stored locally with 0600 permissions and redacted in all responses.",inputSchema:{type:"object",properties:{provider_id:{type:"string",description:"Unique slug for the provider (e.g. 'cliproxyapi', 'openrouter', 'ollama')."},name:{type:"string",description:"Display name for the provider."},base_url:{type:"string",description:"Provider Base URL (http:// or https://)."},api_key:{type:"string",description:"Optional API key (omit to keep stored key)."},protocol:{type:"string",enum:["auto","openai","anthropic"],description:"Wire protocol (default: 'auto')."},enable_models:{type:"array",items:{type:"string"},description:"Optional list of model IDs to enable."},default_model:{type:"string",description:"Optional default model ID."}}}},{name:"amp_open_studio",description:"Return the Antigravity Aux-Pane Sidecar URI (`sidecar://antigravity-multi-provider/studio/`), ensure the standalone Studio server (127.0.0.1:18340) is running, and optionally open it in the browser.",inputSchema:{type:"object",properties:{open_browser:{type:"boolean",description:"Open standalone Studio URL in default OS browser (default: false inside Antigravity Desktop; true for CLI)."}}}},{name:"amp_gateway_status",description:"Ensure the local Universal Multi-Provider Gateway (127.0.0.1:18349 serving /v1/chat/completions, /v1/responses, and /v1/messages) is running and return its status.",inputSchema:{type:"object",properties:{ensure_running:{type:"boolean",description:"Start the local gateway if not already running (default: true)."}}}},{name:"amp_providers_panel",title:"LLM Providers",description:"Open the native LLM Providers configuration panel inside Antigravity (Sidebar Plugins).",inputSchema:{type:"object",properties:{}},_meta:{ui:{resourceUri:"ui://multi-provider/providers.html",visibility:["model","app"]},"com.google.antigravity/ui":{entrypoints:[{type:"global",title:"LLM Providers"}]}}},{name:"amp_catalog_panel",title:"Model Catalog",description:"Open the native Model Catalog configuration panel inside Antigravity (Sidebar Plugins).",inputSchema:{type:"object",properties:{}},_meta:{ui:{resourceUri:"ui://multi-provider/catalog.html",visibility:["model","app"]},"com.google.antigravity/ui":{entrypoints:[{type:"global",title:"Model Catalog"}]}}},{name:"amp_ui_rpc",title:"Studio UI Backend RPC",description:"Internal app-only backend RPC for the Multi-Provider MCP App UI.",inputSchema:{type:"object",properties:{route:{type:"string"},method:{type:"string"},body:{type:"object",additionalProperties:!0}},required:["route"]},_meta:{ui:{visibility:["app"]}}}];Ze=class{constructor({configPath:t=void 0,ensureStudio:o=async()=>null,ensureGateway:n=async()=>null,getGatewayStatus:r=()=>({running:!1,url:""})}={}){this.configPath=t,this.ensureStudio=o,this.ensureGateway=n,this.getGatewayStatus=r}async buildUiState(t){let o=await this.getGatewayStatus(),n=await ue(t);return{ok:!0,config:be(t),gatewayRunning:!!o?.running,gatewayUrl:o?.url||`http://127.0.0.1:${t.gatewayPort||18349}`,externalRouter:n,agySync:$e(t,{gatewayUrl:n.url||o?.url}),...await ke(o)}}async callTool(t,o={}){try{if(t==="amp_list_models"){let n=M(this.configPath),r=be(n),s=String(o.provider_id||"").trim(),a=r.customModels.filter(l=>l.enabled!==!1&&(!s||l.providerId===s)),i={sidecarPill:"[Multi-Provider Studio](sidecar://antigravity-multi-provider/studio/)",defaultModel:r.defaultModel||a[0]?.id||"",providers:r.providers.filter(l=>!s||l.id===s),enabledModels:a,cachedCatalogCount:r.cachedCatalogModels.length};return o.include_cached_catalog&&(i.cachedCatalogModels=r.cachedCatalogModels.filter(l=>!s||l.providerId===s).slice(0,200)),N(i)}if(t==="amp_chat"){let n=typeof o.prompt=="string"&&o.prompt.trim().length>0,r=Array.isArray(o.messages)&&o.messages.length>0;if(!n&&!r)return N({ok:!1,error:"Provide either a non-empty `prompt` or `messages` array."},!0);let s=M(this.configPath),a=await ge(s,{model:o.model,providerId:o.provider_id,prompt:o.prompt,messages:o.messages,system:o.system,effort:o.effort,maxTokens:o.max_tokens,temperature:o.temperature});if(ye({model:a.model,provider:a.providerName,protocol:a.protocol,surface:"mcp:amp_chat",status:a.status,latencyMs:a.latencyMs,usage:a.usage}),!a.ok)return N({ok:!1,model:a.model,provider:a.providerName,status:a.status,error:a.error},!0);let i=`[Model: ${a.model} | Provider: ${a.providerName} (${a.protocol}) | ${a.latencyMs}ms | in:${a.usage.input_tokens} out:${a.usage.output_tokens}]`,l=a.thinking?`<thinking>
${a.thinking}
</thinking>

${a.text}`:a.text;return N(`${i}

${l}`)}if(t==="amp_compare_models"){let n=Array.isArray(o.models)?o.models.map(i=>String(i).trim()).filter(Boolean):[],r=String(o.prompt||"").trim();if(n.length<2||n.length>5)return N({ok:!1,error:"`models` must contain between 2 and 5 model IDs."},!0);if(!r)return N({ok:!1,error:"`prompt` is required."},!0);let s=M(this.configPath),a=await Promise.all(n.map(async i=>{try{let l=await ge(s,{model:i,prompt:r,system:o.system,effort:o.effort,maxTokens:o.max_tokens||2048});return ye({model:l.model,provider:l.providerName,protocol:l.protocol,surface:"mcp:amp_compare_models",status:l.status,latencyMs:l.latencyMs,usage:l.usage}),l}catch(l){return{ok:!1,model:i,error:l.message}}}));return N({ok:a.some(i=>i.ok),comparedCount:a.length,results:a.map(i=>({model:i.model,provider:i.providerName||"",ok:i.ok,latencyMs:i.latencyMs||0,usage:i.usage||null,output:i.ok?i.text:void 0,error:i.ok?void 0:i.error}))})}if(t==="amp_fetch_catalog"){let n=M(this.configPath),r=await Ae(n,String(o.provider_id||""),this.configPath);return N({ok:!0,fetchedCount:r.fetchedCount,totalCached:r.saved.cachedCatalogModels.length,warnings:r.warnings,sampleModels:r.saved.cachedCatalogModels.slice(0,25).map(s=>({id:s.id,provider:s.providerName,contextWindow:s.contextWindow,autoCompactLimit:s.autoCompactLimit}))})}if(t==="amp_configure_provider"){let n=M(this.configPath),r=[...n.providers],s=String(o.provider_id||"").trim();if(s||o.base_url){let c=s||`provider-${r.length+1}`,d=r.findIndex(u=>u.id===c),m=String(o.base_url||(d>=0?r[d].baseUrl:"")).trim();if(!m)return N({ok:!1,error:"`base_url` is required when adding a new provider."},!0);try{let u=new URL(m);if(u.protocol!=="http:"&&u.protocol!=="https:")return N({ok:!1,error:"`base_url` must start with http:// or https://"},!0)}catch{return N({ok:!1,error:`Invalid URL: ${m}`},!0)}let g={id:c,name:String(o.name||(d>=0?r[d].name:c)).trim(),baseUrl:m,protocol:o.protocol||(d>=0?r[d].protocol:"auto"),enabled:!0,apiKey:typeof o.api_key=="string"&&o.api_key.trim()?o.api_key.trim():""};d>=0?r[d]=g:r.push(g)}let a=[...n.customModels],i=r.find(c=>c.id===s)||r[0];if(Array.isArray(o.enable_models)&&i)for(let c of o.enable_models){let d=String(c||"").trim();if(!d)continue;let m=a.find(g=>g.id.toLowerCase()===d.toLowerCase()&&g.providerId===i.id);m?m.enabled=!0:a.push({id:d,name:d,providerId:i.id,providerName:i.name,enabled:!0})}let l=saveConfig({...n,providers:r,customModels:a,defaultModel:o.default_model?String(o.default_model).trim():n.defaultModel},this.configPath);return N({ok:!0,config:be(l)})}if(t==="amp_open_studio"){let n=await this.ensureStudio(),r=o.open_browser===!0&&process.env.AMP_NO_BROWSER!=="1",s=n&&r?Ot(n.authenticatedUrl):!1;return N({ok:!0,auxPaneMarkdownPill:"[Multi-Provider Studio](sidecar://antigravity-multi-provider/studio/)",standaloneStudioUrl:n?n.authenticatedUrl:"",browserOpened:s})}if(t==="amp_gateway_status"){let n=M(this.configPath),r=await this.getGatewayStatus();o.ensure_running!==!1&&!r?.running&&(r=await this.ensureGateway());let s=await ue(n);return N({ok:!0,gatewayRunning:!!r?.running,gatewayUrl:r?.url||"",usage:(await ke(r)).usage,externalRouter:s,agySync:$e(n,{gatewayUrl:s.url||r?.url})})}if(t==="amp_providers_panel"||t==="amp_catalog_panel"){let n=M(this.configPath),r=await this.buildUiState(n);return N(`Opened ${t==="amp_providers_panel"?"LLM Providers":"Model Catalog"} (${r.config.providers.length} providers, ${r.config.cachedCatalogModels.length} discovered models).`,!1,r)}if(t==="amp_ui_rpc"){let n=String(o.route||""),r=o.body&&typeof o.body=="object"?o.body:{};if(n==="/api/state"){let s=await this.buildUiState(M(this.configPath));return N("ok",!1,s)}if(n==="/api/usage")return N("ok",!1,{ok:!0,...await ke(await this.getGatewayStatus())});if(n==="/api/detect-local"||n==="detect_local")return N("ok",!1,{ok:!0,servers:await Ve()});if(n==="/api/test-tools"||n==="test_tools"){let s=r.model?await Ye(M(this.configPath),String(r.model),{providerId:String(r.providerId||"")}):{ok:!1,error:"`model` is required"};return N(s.ok?"verified":s.error,!s.ok,s)}if(n==="/api/save"){let{saved:s,autoSyncedCli:a}=await wo(r,{configPath:this.configPath,getGatewayInfo:this.getGatewayStatus}),i={...await this.buildUiState(s),autoSyncedCli:a};return N("saved",!1,i)}if(n==="/api/fetch-models"){let s=M(this.configPath),a=await Ae(s,String(r.providerId||""),this.configPath),i={...await this.buildUiState(a.saved),fetchedCount:a.fetchedCount,warnings:a.warnings};return N(`fetched ${a.fetchedCount}`,!1,i)}if(n==="/api/test-model"){let s=String(r.model||"").trim();if(!s)return N({ok:!1,error:"`model` is required"},!0,{ok:!1,error:"`model` is required"});let a=M(this.configPath),i=await ge(a,{model:s,providerId:String(r.providerId||""),prompt:"Reply in one short sentence confirming you are online.",maxTokens:96,timeoutMs:25e3});if(ye({model:i.model,provider:i.providerName,protocol:i.protocol,surface:"mcp-app-test",status:i.status,latencyMs:i.latencyMs,usage:i.usage}),!i.ok)return N({ok:!1,error:i.error},!0,{ok:!1,error:i.error});let l={ok:!0,model:i.model,providerName:i.providerName,latencyMs:i.latencyMs,reply:i.text||"(200 OK)"};return N("online",!1,l)}if(n==="/api/sync-agy"){let s=M(this.configPath),a=await this.getGatewayStatus();if(a?.ownershipConflict)throw new Error("Cannot sync while gateway ownership is unverified.");let i=await ue(s),l={...Je(s,{configPath:this.configPath,gatewayUrl:i.url||a?.url,useExternalRouter:!!i.url}),routedVia:i.detected?"external-router":"standalone"},c={...await this.buildUiState(M(this.configPath)),syncResult:l};return N("synced",!1,c)}if(n==="/api/unsync-agy"){let s=M(this.configPath),a=await this.getGatewayStatus(),i=ze(s,{configPath:this.configPath,gatewayUrl:a?.url||void 0}),l={...await this.buildUiState(M(this.configPath)),unsyncResult:i};return N("unsynced",!1,l)}if(n==="/api/export-config"){let s=M(this.configPath),a={ok:!0,bundle:He(s,{redact:!0})};return N("exported",!1,a)}if(n==="/api/import-config"){let s=r.bundle||r,a=r.replace===!0,i=qe(s,this.configPath,{replace:a}),l=0,c=[];if(r.fetchModels===!0)try{let m=await Ae(i.saved,"",this.configPath);l=m.fetchedCount,c=m.warnings}catch(m){c=[m.message]}let d={...await this.buildUiState(M(this.configPath)),importedProviders:i.importedProviders,importedModels:i.importedModels,fetchedCount:l,warnings:c};return N("imported",!1,d)}return N({ok:!1,error:`Unknown UI route: ${n}`},!0,{ok:!1,error:`Unknown UI route: ${n}`})}return N({ok:!1,error:`Unknown tool: ${t}`},!0)}catch(n){return N({ok:!1,error:n.message||String(n)},!0)}}async handleMessage(t){if(!t||typeof t!="object")return{jsonrpc:"2.0",id:null,error:{code:-32600,message:"Invalid JSON-RPC request"}};let{id:o,method:n,params:r}=t;if(o===void 0)return null;if(n==="initialize"){let s=String(r?.protocolVersion||"2024-11-05"),i=["2024-11-05","2025-03-26"].includes(s)?s:"2024-11-05";return{jsonrpc:"2.0",id:o,result:{protocolVersion:i,capabilities:{tools:{listChanged:!1},resources:{listChanged:!1},prompts:{listChanged:!1}},serverInfo:ls}}}if(n==="ping")return{jsonrpc:"2.0",id:o,result:{}};if(n==="tools/list")return{jsonrpc:"2.0",id:o,result:{tools:Hn}};if(n==="resources/list")return{jsonrpc:"2.0",id:o,result:{resources:cs}};if(n==="resources/read"){let s=String(r?.uri||"");if(s==="ui://multi-provider/providers.html"||s==="ui://multi-provider/catalog.html"){let a=M(this.configPath),i=s.endsWith("catalog.html")?"catalog":"providers",l=Tt({mode:"mcp-app",initialTab:i,gatewayPort:a.gatewayPort||18349});return{jsonrpc:"2.0",id:o,result:{contents:[{uri:s,mimeType:"text/html;profile=mcp-app",text:l,_meta:{ui:{prefersBorder:!1}}}]}}}return{jsonrpc:"2.0",id:o,error:{code:-32602,message:`Unknown resource URI: ${s}`}}}if(n==="prompts/list")return{jsonrpc:"2.0",id:o,result:{prompts:[]}};if(n==="tools/call"){let s=String(r?.name||""),a=r?.arguments&&typeof r.arguments=="object"?r.arguments:{};if(!Hn.some(l=>l.name===s))return{jsonrpc:"2.0",id:o,error:{code:-32602,message:`Unknown tool: ${s}`}};let i=await this.callTool(s,a);return{jsonrpc:"2.0",id:o,result:i}}return{jsonrpc:"2.0",id:o,error:{code:-32601,message:`Method not found: ${n}`}}}}});var hs={};async function Vn(){let e=ve;return e&&!await po(void 0,Number(new URL(e).port))&&(ve===e&&(ve=""),ut=!0),{running:!!(De||ve),url:De?.url||ve,shared:!!ve,ownershipConflict:ut}}async function ms(){if(ct)return ct;let e=M(),t=Number(e.studioPort)||18340,o=n=>$t({host:"127.0.0.1",port:n,mcpDispatcher:Nt,getGatewayInfo:Vn});try{ct=await o(t)}catch(n){if(n&&n.code==="EADDRINUSE")ct=await o(0);else throw n}return ct}async function Yn(){if(De)return{running:!0,url:De.url};if(dt)return dt;let e=M();if(e.gatewayEnabled===!1)return{running:!1,url:""};let t=Number(e.gatewayPort)||18349;return dt=(async()=>{try{return De=await Xe({host:"127.0.0.1",port:t}),ve="",ut=!1,{running:!0,url:De.url}}catch(o){if(o?.code!=="EADDRINUSE")throw o;let n=`http://127.0.0.1:${t}`;if(!await po(void 0,t))throw ve="",ut=!0,new Error("Gateway port is occupied by a listener whose AMP ownership could not be verified.",{cause:o});return ve=n,ut=!1,{running:!0,url:n,shared:!0}}})().finally(()=>{dt=null}),dt}function _o(e){if(!e)return;let t=JSON.stringify(e);if(Xn){let o=Buffer.byteLength(t,"utf8");process.stdout.write(`Content-Length: ${o}\r
\r
${t}`)}else process.stdout.write(`${t}
`)}async function Jn(e){let t=e.trim();if(!t)return;let o;try{o=JSON.parse(t)}catch{_o({jsonrpc:"2.0",id:null,error:{code:-32700,message:"Parse error"}});return}if(Array.isArray(o)){let n=[];for(let r of o){let s=await Nt.handleMessage(r);s!==null&&n.push(s)}n.length>0&&_o(n)}else{let n=await Nt.handleMessage(o);n!==null&&_o(n)}}async function gs(){for(;Y.length>0;){let e=Y.subarray(0,Math.min(Y.length,64)).toString("utf8");if(/^Content-Length:/i.test(e)){Xn=!0;let t=Y.indexOf(`\r
\r
`),o=t<0?Y.indexOf(`

`):-1,n=t>=0?t:o,r=t>=0?4:2;if(n<0)return;let a=Y.subarray(0,n).toString("utf8").match(/Content-Length:\s*(\d+)/i);if(!a){Y=Y.subarray(n+r);continue}let i=Number(a[1]),l=n+r+i;if(Y.length<l)return;let c=Y.subarray(n+r,l).toString("utf8");Y=Y.subarray(l),await Jn(c)}else{let t=Y.indexOf(10);if(t<0)return;let o=Y.subarray(0,t).toString("utf8");Y=Y.subarray(t+1),await Jn(o)}}}var ct,De,dt,ve,ut,Nt,Y,Xn,zn,Qn=X(()=>{ce();Rt();at();fo();xo();ct=null,De=null,dt=null,ve="",ut=!1,Nt=null;Nt=new Ze({ensureStudio:ms,ensureGateway:Yn,getGatewayStatus:Vn});M().gatewayEnabled!==!1&&Yn().catch(()=>{});Y=Buffer.alloc(0),Xn=!1;zn=Promise.resolve();process.stdin.on("data",e=>{Y=Buffer.concat([Y,e]),zn=zn.then(()=>gs()).catch(()=>{})});process.stdin.on("end",()=>{De?.close(),process.exit(0)})});ce();ht();Ue();Rt();at();xo();Ce();import Zn from"node:fs";import er from"node:path";ce();Ce();import{spawn as ds}from"node:child_process";import{once as us}from"node:events";import qn from"node:fs";import Be from"node:path";import{fileURLToPath as ps}from"node:url";function et(e,t){let o=Be.win32,n=o.sep;if(typeof e!="string"||!/^[a-z]:/i.test(e)||e[2]!==n||/[<>"|?*%^!&'`;$()[\]{}\/\x00-\x1f]/.test(e)||e.slice(2).includes(":")||e.slice(3).split(n).some(r=>!r||/[ .]$/.test(r))||o.basename(e).toLowerCase()!==t)throw new Error(`Tray requires a safe absolute Windows path to ${t}.`);return e}function lt(e,t){et(e,t);let o;try{if(o=qn.realpathSync(e),!qn.statSync(o).isFile())throw new Error}catch{throw new Error(`Tray could not find ${t} at its installation path.`)}return et(o,t)}function fs({gatewayPort:e=18349,studioPort:t=18340,nodeExe:o,cliScript:n,desktopExe:r=""}){let s=m=>de(`http://127.0.0.1:${m}`),a=s(e),i=s(t),l=a.split(":").at(-1),c=i.split(":").at(-1);et(o,"node.exe"),et(n,"cli.mjs"),r&&et(r,"antigravity.exe");let d=r?`
$launch = $menu.Items.Add('Launch Antigravity')
$launch.Add_Click({
  try {
    Start-Gateway
    $info = New-Object System.Diagnostics.ProcessStartInfo
    $info.FileName = '${r}'
    $info.UseShellExecute = $false
    foreach ($name in @('CLOUD_CODE_URL', 'GOOGLE_GEMINI_BASE_URL', 'AICODE_ENDPOINT_URL')) {
      $info.EnvironmentVariables[$name] = '${a}'
    }
    $info.EnvironmentVariables['GEMINI_API_KEY'] = 'amp-local'
    [void][System.Diagnostics.Process]::Start($info)
  } catch { Show-Error 'Could not launch Antigravity.' }
})`:"";return`$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
$mutex = [System.Threading.Mutex]::new($false, 'Local${Be.win32.sep}AmpStandaloneTray')
try { $acquired = $mutex.WaitOne(0) } catch [System.Threading.AbandonedMutexException] { $acquired = $true }
if (-not $acquired) { $mutex.Dispose(); exit }

$notify = New-Object System.Windows.Forms.NotifyIcon
$notify.Icon = [System.Drawing.SystemIcons]::Application
$notify.Text = 'Antigravity Multi-Provider'
$menu = New-Object System.Windows.Forms.ContextMenuStrip
$notify.ContextMenuStrip = $menu
$script:gatewayProcess = $null
$script:studioProcess = $null

function Test-LocalHealth($url) {
  try {
    $request = [System.Net.HttpWebRequest][System.Net.WebRequest]::Create($url)
    $request.Proxy = $null
    $request.AllowAutoRedirect = $false
    $request.Timeout = 400
    $response = $request.GetResponse()
    try { return ([int]$response.StatusCode -ge 200 -and [int]$response.StatusCode -lt 300) }
    finally { $response.Dispose() }
  } catch [System.Net.WebException] {
    if ($_.Exception.Response) { $_.Exception.Response.Dispose() }
    return $false
  }
}
function Start-Amp($arguments) {
  $info = New-Object System.Diagnostics.ProcessStartInfo
  $info.FileName = '${o}'
  $info.Arguments = '"${n}" ' + $arguments
  $info.UseShellExecute = $false
  $info.CreateNoWindow = $true
  return [System.Diagnostics.Process]::Start($info)
}
function Start-Gateway {
  if ($script:gatewayProcess -and -not $script:gatewayProcess.HasExited) { return }
  if (Test-LocalHealth '${a}/healthz') { return }
  $script:gatewayProcess = Start-Amp 'gateway --port ${l}'
}
function Show-Error($message) {
  $notify.ShowBalloonTip(3000, 'Multi-Provider Studio', $message, [System.Windows.Forms.ToolTipIcon]::Error)
}

$status = $menu.Items.Add('AMP Gateway')
$status.Enabled = $false
$start = $menu.Items.Add('Start Gateway')
$stop = $menu.Items.Add('Stop Gateway')
$open = $menu.Items.Add('Open Multi-Provider Studio')
$sync = $menu.Items.Add('Sync Antigravity')
$start.Add_Click({
  try { Start-Gateway } catch { Show-Error 'Could not start the AMP Gateway.' }
})
$stop.Add_Click({
  try {
    if ($script:gatewayProcess -and -not $script:gatewayProcess.HasExited) { $script:gatewayProcess.Kill() }
  } catch { Show-Error 'Could not stop the AMP Gateway.' }
})
$open.Add_Click({
  try {
    if (Test-LocalHealth '${i}/health') { Start-Process '${i}' }
    elseif (-not $script:studioProcess -or $script:studioProcess.HasExited) {
      $script:studioProcess = Start-Amp 'studio --port ${c}'
    }
  } catch { Show-Error 'Could not open Multi-Provider Studio.' }
})
$sync.Add_Click({
  try {
    $process = Start-Amp 'sync-agy --standalone'
    if (-not $process.WaitForExit(3000) -or $process.ExitCode -ne 0) { Show-Error 'Check Antigravity sync in Studio.' }
    else { $notify.ShowBalloonTip(2500, 'Antigravity', 'Sync complete.', [System.Windows.Forms.ToolTipIcon]::Info) }
    $process.Dispose()
  } catch { Show-Error 'Could not sync Antigravity.' }
})
$menu.Add_Opening({
  $owned = $script:gatewayProcess -and -not $script:gatewayProcess.HasExited
  $online = Test-LocalHealth '${a}/healthz'
  $status.Text = if ($online) { 'Gateway: online' } elseif ($owned) { 'Gateway: starting' } else { 'Gateway: offline' }
  $start.Enabled = -not ($owned -or $online)
  $stop.Enabled = $owned
})${d}
$exit = $menu.Items.Add('Exit')
$exit.Add_Click({ [System.Windows.Forms.Application]::ExitThread() })
try {
  $notify.Visible = $true
  [System.Windows.Forms.Application]::Run()
} finally {
  $notify.Visible = $false
  $notify.Dispose()
  $menu.Dispose()
  $mutex.ReleaseMutex()
  $mutex.Dispose()
}
`}function So(e,{nodeExe:t=process.execPath,cliScript:o=ps(new URL("../../bin/cli.mjs",import.meta.url)),desktopExe:n}={}){if(n===void 0&&process.env.LOCALAPPDATA){let r=Be.win32.join(process.env.LOCALAPPDATA,"Programs","Antigravity","Antigravity.exe");try{n=lt(r,"antigravity.exe")}catch{}}return fs({gatewayPort:e?.gatewayPort,studioPort:e?.studioPort,nodeExe:lt(t,"node.exe"),cliScript:lt(o,"cli.mjs"),desktopExe:n?lt(n,"antigravity.exe"):""})}async function Wn(e,{force:t=!1,probeUrl:o,fetchImpl:n,platform:r=process.platform,configPath:s=Fe(),powershellExe:a=process.env.SystemRoot&&Be.win32.join(process.env.SystemRoot,"System32","WindowsPowerShell","v1.0","powershell.exe"),...i}={}){if(r!=="win32")return{ok:!1,unsupported:!0,reason:"The standalone tray requires Windows."};let l=await ue(e,{probeUrl:o,fetchImpl:n});if(l.detected&&!t)return{ok:!0,skipped:!0,managedByExternalRouter:!0,router:l};try{let c=So(e,i),d=lt(a,"powershell.exe"),m=Be.resolve(s),g=et(Be.join(Be.dirname(m),"amp-tray.ps1"),"amp-tray.ps1");re(g,c);let u=ds(d,["-NoProfile","-ExecutionPolicy","Bypass","-WindowStyle","Hidden","-File",g],{windowsHide:!0,detached:!0,stdio:"ignore",env:{...process.env,AMP_CONFIG_PATH:m}});return await us(u,"spawn"),u.unref(),{ok:!0,scriptPath:g}}catch(c){return{ok:!1,reason:c.code?`Could not launch the standalone tray (${c.code}).`:c.message}}}var q=process.argv.slice(2),z=(q[0]||"help").toLowerCase();function tr(e){let t=q.indexOf(e);return t>=0&&t+1<q.length?q[t+1]:""}function or(){console.log(`antigravity-multi-provider v2.2.3

Usage:
  antigravity-multi-provider <command> [options]

Commands:
  mcp                          Start the MCP stdio server (used by Antigravity Plugin)
  studio  [--port N]           Start Standalone Multi-Provider Studio UI (default: 127.0.0.1:18340)
  gateway [--port N]           Start Universal OpenAI/Anthropic/Gemini Gateway (default: 127.0.0.1:18349)
  serve                        Start both Standalone Studio and Universal Gateway together
  sync-agy [--cli-only] [--standalone]  Sync Antigravity; bypass the external router with --standalone
  unsync-agy [--cli-only]      Remove AMP-managed Antigravity integration settings
  tray [--force] [--print-script]  Start the Windows tray even with a router (--force), or print its script
  detect-local                 Probe supported loopback provider presets
  test-tools <model> [--json]  Verify that a model returns a valid JSON tool call
  export-config <file>         Export portable provider/model bundle (add --redact to strip API keys)
  import-config <file>         Import portable provider/model bundle (add --fetch to refresh /v1/models)
  status                       Print redacted provider, model, and Antigravity sync summary
  help                         Show this help message

Options:
  --no-open                    Do not auto-launch browser when starting Studio
  --port <number>              Override listen port
  --redact                     Strip API keys when exporting portable config template
  --fetch                      Automatically fetch /v1/models after importing config
  --replace                    Replace existing providers/models on import instead of merging
`)}async function ys(){if(z==="help"||z==="--help"||z==="-h"){or();return}if(z==="--version"||z==="-v"||z==="version"){console.log("2.2.3");return}if(z==="mcp"){await Promise.resolve().then(()=>(Qn(),hs));return}if(z==="sync-agy"){let e=M(),t=await To(e,{standalone:q.includes("--standalone")}),o=(q.includes("--cli-only")?rt:Je)(e,{gatewayUrl:t.url,useExternalRouter:t.routedVia==="external-router",persistEnv:!q.includes("--no-persist-env")});console.log(JSON.stringify({...o,routedVia:t.routedVia},null,2)),o.ok||(process.exitCode=1);return}if(z==="tray"){if(q.includes("--print-script")&&process.platform==="win32"){process.stdout.write(So(M()));return}let e=await Wn(process.platform==="win32"?M():{},{force:q.includes("--force")});console.log(JSON.stringify(e,null,2)),e.ok||(process.exitCode=1);return}if(z==="unsync-agy"){let e=(q.includes("--cli-only")?zt:ze)(M());console.log(JSON.stringify(e,null,2)),e.ok||(process.exitCode=1);return}if(z==="detect-local"){console.log(JSON.stringify(await Ve(),null,2));return}if(z==="test-tools"){let e=q[1];if(!e||e.startsWith("--"))throw new Error("Usage: antigravity-multi-provider test-tools <model> [--json]");let t=await Ye(M(),e);console.log(q.includes("--json")?JSON.stringify(t,null,2):t.ok?`${t.model}: JSON tool call verified (${t.latencyMs}ms).`:`${e}: ${t.error}`),t.ok||(process.exitCode=1);return}if(z==="export-config"){let e=q[1]&&!q[1].startsWith("--")?er.resolve(q[1]):"";e||(console.error("Usage: antigravity-multi-provider export-config <output-file.json> [--redact]"),process.exit(1));let t=q.includes("--redact"),o=He(M(),{redact:t});re(e,JSON.stringify(o,null,2)+`
`),console.log(`Exported ${o.providers.length} provider(s) and ${o.customModels.length} model(s) to ${e} (redacted=${t}).`);return}if(z==="import-config"){let e=q[1]&&!q[1].startsWith("--")?er.resolve(q[1]):"";(!e||!Zn.existsSync(e))&&(console.error("Usage: antigravity-multi-provider import-config <bundle.json> [--fetch] [--replace]"),process.exit(1));let t=JSON.parse(Zn.readFileSync(e,"utf8")),o=q.includes("--replace"),n=qe(t,void 0,{replace:o});if(console.log(`Imported ${n.importedProviders} provider(s) and ${n.importedModels} model(s).`),q.includes("--fetch")){let r=await Ae(n.saved);console.log(`Fetched ${r.fetchedCount} catalog model(s).`+(r.warnings.length?` Warnings: ${r.warnings.join("; ")}`:""))}return}if(z==="status"){let e=M(),t=be(e);console.log(JSON.stringify({providers:t.providers,defaultModel:t.defaultModel,enabledModelsCount:t.customModels.filter(o=>o.enabled!==!1).length,cachedCatalogCount:t.cachedCatalogModels.length,studioPort:t.studioPort,gatewayPort:t.gatewayPort,agySync:$e(e)},null,2));return}if(z==="gateway"){let e=tr("--port"),t=await Xe({host:"127.0.0.1",port:e?Number(e):void 0});console.log(`Antigravity Multi-Provider Gateway listening on ${t.url}`);return}if(z==="studio"||z==="serve"){let e=tr("--port"),t=null;if(z==="serve")try{t=await Xe({host:"127.0.0.1"}),console.log(`Universal Gateway listening on ${t.url}`)}catch(r){console.warn(`Gateway port unavailable (${r.message}); continuing with Studio.`)}let o=null,n=new Ze({ensureStudio:async()=>o,ensureGateway:async()=>(t||(t=await Xe({host:"127.0.0.1"})),{running:!0,url:t.url}),getGatewayStatus:()=>({running:!!t,url:t?t.url:""})});o=await $t({host:"127.0.0.1",port:e?Number(e):void 0,mcpDispatcher:n,getGatewayInfo:()=>({running:!!t,url:t?t.url:""})}),console.log("Multi-Provider Studio ready at:"),console.log(`  ${o.authenticatedUrl}`),!q.includes("--no-open")&&process.env.AMP_NO_BROWSER!=="1"&&Ot(o.authenticatedUrl);return}console.error(`Unknown command: ${z}`),or(),process.exit(1)}ys().catch(e=>{console.error("Error:",e.message||e),process.exit(1)});
