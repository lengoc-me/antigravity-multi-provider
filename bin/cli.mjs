#!/usr/bin/env node
var ne=(e,t,o)=>()=>{if(o)throw o[0];try{return e&&(t=e(e=0)),t}catch(n){throw o=[n],n}};import bn from"node:crypto";function bo(){return bn.randomBytes(32).toString("hex")}function Sn(e){return it.set(e,(it.get(e)||0)+1),()=>{let t=it.get(e)-1;t>0?it.set(e,t):it.delete(e)}}function Ct(e){return e.startsWith(wn)||it.has(e)}function kn(e){let t=String(e||"").trim();if(!t)return"";if(t.length<=8)return"\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";let o=t.slice(0,Math.min(4,t.indexOf("-")>0?t.indexOf("-")+1:3)),n=t.slice(-4);return`${o}\u2022\u2022\u2022\u2022${n}`}function Ht(e,t){if(typeof e!="string"||typeof t!="string")return!1;let o=Buffer.from(e,"utf8"),n=Buffer.from(t,"utf8");return o.length===0||o.length!==n.length?!1:bn.timingSafeEqual(o,n)}function ts(e){let t={};if(!e||typeof e!="string")return t;for(let o of e.split(";")){let n=o.indexOf("=");if(n<=0)continue;let r=o.slice(0,n).trim(),s=o.slice(n+1).trim();if(r)try{t[r]=decodeURIComponent(s)}catch{t[r]=s}}return t}function An(e){return`${Kt}=${encodeURIComponent(e)}; HttpOnly; SameSite=Strict; Path=/`}function Wt(e,t,o={}){let n=o.port?String(o.port):null,r=String(e.headers?.host||"").trim().toLowerCase();if(r){let g=n?new Set([`127.0.0.1:${n}`,`localhost:${n}`,`[::1]:${n}`]):null;if(!(g?g.has(r):/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(r)))return{ok:!1,status:403,reason:"Invalid Host header (loopback required)"}}let s=String(e.headers?.origin||"").trim().toLowerCase();if(s){let g=!1;try{let p=new URL(s);g=p.protocol==="http:"&&(p.hostname==="127.0.0.1"||p.hostname==="localhost"||p.hostname==="[::1]")&&(!n||p.port===n)}catch{g=!1}if(!g)return{ok:!1,status:403,reason:"Cross-origin request forbidden"}}let i=String(e.headers?.["x-amp-token"]||"").trim(),a=String(e.headers?.authorization||"").trim(),l=a.toLowerCase().startsWith("bearer ")?a.slice(7).trim():"",c=ts(e.headers?.cookie||""),d=String(c[Kt]||"").trim(),m="";if(o.allowQueryToken)try{let g=new URL(e.url||"/","http://127.0.0.1");m=String(g.searchParams.get("token")||"").trim()}catch{m=""}let y=i||l||d||m;return!y||!Ht(y,t)?{ok:!1,status:401,reason:"Missing or invalid Studio authentication token"}:{ok:!0,status:200,usedQueryToken:!!(!i&&!l&&!d&&m)}}var Kt,wn,it,xn,lt=ne(()=>{Kt="amp_agy_session",wn="amp-studio-",it=new Map;xn=()=>wn+bo()});function fe(e){let t=typeof e=="string"&&/^http:\/\/127\.0\.0\.1:([0-9]{1,5})$/.exec(e),o=t?Number(t[1]):0;if(!o||o>65535||t[0]!==e)throw new Error("Expected a loopback HTTP URL in the form http://127.0.0.1:<port> with no path, credentials, query, or fragment.");return`http://127.0.0.1:${o}`}async function ge(e={},{probeUrl:t,fetchImpl:o=fetch,timeoutMs:n=500}={}){let r=e?.routing;if(r?.autoDetectExternalRouter===!1&&!r.externalRouterUrl&&!t)return{detected:!1,url:"",reason:"disabled"};let s;try{s=fe(t||r?.externalRouterUrl||os)}catch{return{detected:!1,url:"",reason:"invalid_url"}}try{let i=await o(`${s}/__router/api/health`,{redirect:"error",signal:AbortSignal.timeout(n)});if(!i.ok)return await i.body?.cancel(),{detected:!1,url:"",reason:"http_error"};let a=await i.json().catch(()=>null);return a?.ok!==!0||typeof a.service!="string"||!a.service.length?{detected:!1,url:"",reason:"invalid_health"}:{detected:!0,url:s,service:a.service,version:typeof a.version=="string"?a.version:"",byomEnabled:(a.byomEnabled??a.antigravityByomEnabled)===!0,nativeSplitEnabled:(a.nativeSplitEnabled??a.antigravityNativeSplitEnabled)===!0}}catch{return{detected:!1,url:"",reason:"unreachable"}}}async function _n(e={},t={}){if(t.standalone!==!0&&!t.gatewayUrl){let o=await ge(e,t);if(o.detected)return{url:o.url,routedVia:"external-router",router:o}}return{url:fe(t.gatewayUrl||`http://127.0.0.1:${e?.gatewayPort||18349}`),routedVia:"standalone"}}var os,Ne=ne(()=>{os="http://127.0.0.1:18317"});function qt(e){let t=new Set,o=[];for(let n of Array.isArray(e)?e:[]){let r=String(n||"").toLowerCase().trim();!r||t.has(r)||(t.add(r),o.push(r))}return o.sort((n,r)=>{let s=En.indexOf(n),i=En.indexOf(r);return s>=0&&i>=0?s-i:s>=0?-1:i>=0?1:0})}function xo(e){return String(e||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}function Cn(e){let t=e.match(/^(.+)-(minimal|low|medium|high|xhigh|max)$/i);return t?{id:t[1],effort:t[2].toLowerCase()}:{id:e,effort:""}}function Mt(e,t){let o=String(e||"").trim().replace(/\/+$/,"");if(!o)throw new Error("Provider baseUrl is empty");let n="/"+String(t||"").trim().replace(/^\/+/,"");return/\/(v1|openai)$/i.test(o)&&n.startsWith("/v1/")?o+n.slice(3):/\/v1beta$/i.test(o)&&n.startsWith("/v1beta/")?o+n.slice(7):/\/v1$/i.test(o)&&n.startsWith("/v1beta/")?o.replace(/\/v1$/i,"")+n:o+n}function Ve(e){let t=typeof e=="string"?{id:e}:e||{};if(t.reasoning===!1||t.supports_reasoning===!1||t.reasoning_type==="none"||t.reasoningType==="none")return{reasoningType:"none",effortLevels:[],defaultEffort:"medium"};let o=t.effortLevels||t.effort_levels||t.reasoning_efforts||t.supported_effort_levels||t.capabilities?.effort_levels;if(Array.isArray(o)&&o.length>0){let n=qt(o);if(n.length>0)return{reasoningType:"effort",effortLevels:n,defaultEffort:t.defaultEffort||t.default_effort||(n.includes("high")?"high":n[0])}}return{reasoningType:"effort",effortLevels:[...ns],defaultEffort:t.defaultEffort||"high"}}function ze(e){let t=typeof e=="string"?{id:e}:e||{},o=String(t.id||"").trim().toLowerCase(),n=Number(t.inputTokenLimit||t.contextWindow||t.context_window||t.context_length||t.max_context_length||t.max_input_tokens||t.top_provider?.context_length||t.runtime?.max_input_tokens||0),r=Number(t.autoCompactLimit||t.auto_compact_token_limit||t.runtime?.auto_compact_token_limit||0),s=Number(t.outputTokenLimit||t.maxOutputTokens||t.max_completion_tokens||t.max_output_tokens||t.top_provider?.max_completion_tokens||0),i=n>0?n:0;i<=0&&(o.includes("gemini-")||o.includes("1m")||o.includes("qwen3")&&o.includes("max")?i=1048576:o.includes("claude-opus")||o.includes("claude-sonnet")?i=2e5:o.includes("gpt-5")||o.includes("gpt-6")||o.includes("o3")||o.includes("o4")?i=272e3:o.includes("swe-2")||o.includes("qwen4")||o.includes("qwen3.6")||o.includes("kimi")||o.includes("minimax")?i=262144:o.includes("deepseek")||o.includes("llama")||o.includes("mistral")||o.includes("qwen")?i=131072:i=2e5);let a=r>0?Math.min(i,r):Math.round(i*.9),l=s>0?s:64e3;return{contextWindow:i,autoCompactLimit:a,maxOutputTokens:l}}function ss(e,t){let o=String(e?.capability||e?.mode||"").toLowerCase();return o?["chat","code","reasoning","vision","completion","responses","messages"].includes(o):!rs.test(String(t||""))}function Mn(e,t,o){let n=new Map,r=Array.isArray(t?.models)?t.models:[];for(let l of r){if(!l||!l.name)continue;let c=String(l.name).replace(/^models\//i,"").trim();c&&(n.set(c,l),n.set(c.toLowerCase(),l))}let s=[];Array.isArray(e?.data)?s=e.data:Array.isArray(e?.models)?s=e.models.map(l=>({...l,id:l.id||String(l.name||"").replace(/^models\//i,"")})):Array.isArray(e)&&(s=e);let i=new Set,a=[];for(let l of s){if(!l)continue;let c=String(l.id||l.name||"").replace(/^models\//i,"").trim();if(!c||i.has(c.toLowerCase())||!ss(l,c))continue;i.add(c.toLowerCase());let d=n.get(c)||n.get(c.toLowerCase())||null,m={...l,id:c,inputTokenLimit:d?.inputTokenLimit||l.inputTokenLimit,outputTokenLimit:d?.outputTokenLimit||l.outputTokenLimit},y=ze(m),g=Ve(m);a.push({id:c,name:String(l.display_name||d?.displayName||c).trim(),ownedBy:String(l.provider_slug||l.owned_by||(c.includes("/")?c.split("/")[0]:o.name||o.id)),providerId:o.id,providerName:o.name||o.id,contextWindow:y.contextWindow,autoCompactLimit:y.autoCompactLimit,maxOutputTokens:y.maxOutputTokens,reasoningType:g.reasoningType,effortLevels:g.effortLevels,defaultEffort:g.defaultEffort})}if(r.length>0)for(let l of r){let c=String(l?.name||"").replace(/^models\//i,"").trim();if(!c||i.has(c.toLowerCase()))continue;i.add(c.toLowerCase());let d=ze({...l,id:c}),m=Ve({...l,id:c});a.push({id:c,name:String(l.displayName||c).trim(),ownedBy:o.name||o.id,providerId:o.id,providerName:o.name||o.id,contextWindow:d.contextWindow,autoCompactLimit:d.autoCompactLimit,maxOutputTokens:d.maxOutputTokens,reasoningType:m.reasoningType,effortLevels:m.effortLevels,defaultEffort:m.defaultEffort})}return a}var ns,En,wo,rs,So=ne(()=>{ns=["low","medium","high","xhigh"],En=["minimal","low","medium","high","xhigh","max"],wo=["orchestrator","executor"];rs=/(?:^|\/|-)(?:tts|stt|whisper|embed|embedding|bge-|rerank|imagen|gpt-image|flux|veo-|sora|kling|runway|wan-|moderation|llama-guard|polyvox-|capcut-tts)/i});import ve from"node:fs";import as from"node:os";import $e from"node:path";import{randomUUID as is}from"node:crypto";function Ue(){return process.env.GEMINI_HOME&&String(process.env.GEMINI_HOME).trim()?$e.resolve(String(process.env.GEMINI_HOME).trim()):$e.join(as.homedir(),".gemini")}function Be(){return process.env.AMP_CONFIG_PATH&&String(process.env.AMP_CONFIG_PATH).trim()?$e.resolve(String(process.env.AMP_CONFIG_PATH).trim()):$e.join(Ue(),"antigravity-multi-provider.json")}function ls(){let e=String(process.env.AMP_PROVIDER_BASE_URL||"").trim(),t=String(process.env.AMP_PROVIDER_API_KEY||"").trim(),o=String(process.env.AMP_PROVIDER_NAME||"Primary Gateway").trim(),n=String(process.env.AMP_PROVIDER_PROTOCOL||"auto").trim().toLowerCase(),r=String(process.env.AMP_DEFAULT_MODEL||"").trim(),s=Number(process.env.AMP_STUDIO_PORT)||18340,i=Number(process.env.AMP_GATEWAY_PORT)||18349,a=[];e&&a.push({id:"default-provider",name:o||"Primary Gateway",baseUrl:e.replace(/\/+$/,""),apiKey:t,protocol:["auto","openai","anthropic"].includes(n)?n:"auto",enabled:!0});let l=[];if(r&&a.length>0){let c=ze(r),d=Ve(r);l.push({id:r,name:r,providerId:a[0].id,providerName:a[0].name,contextWindow:c.contextWindow,autoCompactLimit:c.autoCompactLimit,maxOutputTokens:c.maxOutputTokens,reasoningType:d.reasoningType,effortLevels:d.effortLevels,defaultEffort:d.defaultEffort,enabled:!0})}return{version:1,studioPort:s,gatewayPort:i,gatewayEnabled:!0,defaultModel:r||"",providers:a,customModels:l,cachedCatalogModels:[]}}function In(e,t=0){let o=String(e?.id||`provider-${t+1}`).trim()||`provider-${t+1}`,n=String(e?.name||o).trim(),r=String(e?.baseUrl||"").trim().replace(/\/+$/,""),s=String(e?.protocol||"auto").trim().toLowerCase();return{id:o,name:n,baseUrl:r,apiKey:typeof e?.apiKey=="string"?e.apiKey.trim():"",protocol:["auto","openai","anthropic"].includes(s)?s:"auto",enabled:e?.enabled!==!1}}function Ln(e,t){let o=String(e?.id||"").trim();if(!o)return null;let n=ze(e),r=Ve(e),s=String(e?.providerId||"").trim(),i=t.get(s)||Array.from(t.values())[0]||null;return{id:o,name:String(e?.name||o).trim(),alias:xo(e?.alias)||xo(o)||"model",roles:Array.isArray(e?.roles)?wo.filter(a=>e.roles.includes(a)):[...wo],...typeof(e?.supportsImages??e?.multimodal)=="boolean"?{supportsImages:e.supportsImages??e.multimodal}:{},providerId:i?i.id:s||"default-provider",providerName:i?i.name:String(e?.providerName||"Provider"),contextWindow:Number(e?.contextWindow)>0?Number(e.contextWindow):n.contextWindow,autoCompactLimit:Number(e?.autoCompactLimit)>0?Number(e.autoCompactLimit):n.autoCompactLimit,maxOutputTokens:Number(e?.maxOutputTokens)>0?Number(e.maxOutputTokens):n.maxOutputTokens,reasoningType:e?.reasoningType||r.reasoningType,effortLevels:Array.isArray(e?.effortLevels)?qt(e.effortLevels):r.effortLevels,defaultEffort:String(e?.defaultEffort||r.defaultEffort),placement:e?.placement==="hidden"?"hidden":"main",enabled:e?.enabled!==!1}}function ue(e){let t=ls(),o=e&&typeof e=="object"?e:{},n=Array.isArray(o.providers)?o.providers:t.providers,r=[],s=new Set;for(let f=0;f<n.length;f++){let x=In(n[f],f);!x.baseUrl&&!x.name||(s.has(x.id)&&(x.id=`${x.id}-${f+1}`),s.add(x.id),r.push(x))}let i=new Map(r.map(f=>[f.id,f])),a=Array.isArray(o.customModels)?o.customModels:t.customModels,l=[],c=new Set;for(let f of a){let x=Ln(f,i);if(!x)continue;let v=`${x.providerId}::${x.id.toLowerCase()}`;c.has(v)||(c.add(v),l.push(x))}let d=new Set,m=new Set(l.map(f=>f.alias));for(let f of l){let x=f.alias;for(let v=2;d.has(f.alias);v++){let _=`${x}-${v}`;m.has(_)||(f.alias=_)}d.add(f.alias)}let y=Array.isArray(o.cachedCatalogModels)?o.cachedCatalogModels.filter(f=>f&&f.id).map(f=>{let x=ze(f),v=Ve(f);return{id:String(f.id).trim(),name:String(f.name||f.id).trim(),ownedBy:String(f.ownedBy||f.owned_by||f.providerName||""),providerId:String(f.providerId||""),providerName:String(f.providerName||""),contextWindow:Number(f.contextWindow)>0?Number(f.contextWindow):x.contextWindow,autoCompactLimit:Number(f.autoCompactLimit)>0?Number(f.autoCompactLimit):x.autoCompactLimit,maxOutputTokens:Number(f.maxOutputTokens)>0?Number(f.maxOutputTokens):x.maxOutputTokens,reasoningType:f.reasoningType||v.reasoningType,effortLevels:Array.isArray(f.effortLevels)?qt(f.effortLevels):v.effortLevels,defaultEffort:f.defaultEffort||v.defaultEffort}}):[],g={};if(o.subModelPlacement&&typeof o.subModelPlacement=="object"&&!Array.isArray(o.subModelPlacement))for(let[f,x]of Object.entries(o.subModelPlacement)){let v=String(f||"").trim();v&&(x==="main"||x==="overflow"?g[v]="main":x==="hidden"&&(g[v]="hidden"))}let p={};if(o.subModelAcked&&typeof o.subModelAcked=="object"&&!Array.isArray(o.subModelAcked))for(let[f,x]of Object.entries(o.subModelAcked)){let v=String(f||"").trim();v&&x===!0&&(p[v]=!0)}let u=Array.isArray(o.unifiedModelOrder)?[...new Set(o.unifiedModelOrder.map(f=>String(f||"").trim()).filter(Boolean))]:[];return{version:1,studioPort:Number(o.studioPort)>0?Number(o.studioPort):t.studioPort,gatewayPort:Number(o.gatewayPort)>0?Number(o.gatewayPort):t.gatewayPort,gatewayEnabled:o.gatewayEnabled!==!1,defaultModel:String(o.defaultModel??t.defaultModel??"").trim(),...typeof o.customModelsFirst=="boolean"?{customModelsFirst:o.customModelsFirst}:{},subModelPlacement:g,subModelAcked:p,unifiedModelOrder:u,providers:r,customModels:l,cachedCatalogModels:y,routing:{backgroundModel:String(o.routing?.backgroundModel||"").trim(),multimodalModel:String(o.routing?.multimodalModel||"").trim(),promptCacheControl:o.routing?.promptCacheControl!==!1,unlockOrchestrator:o.routing?.unlockOrchestrator===!0,externalRouterUrl:o.routing?.externalRouterUrl==null||o.routing.externalRouterUrl===""?"":fe(o.routing.externalRouterUrl),autoDetectExternalRouter:o.routing?.autoDetectExternalRouter!==!1},ideSettingsPath:String(o.ideSettingsPath||"").trim(),agyCliSettingsPath:String(o.agyCliSettingsPath||"").trim(),syncedAgyModelKeys:Array.isArray(o.syncedAgyModelKeys)?o.syncedAgyModelKeys.map(f=>String(f||"").trim()).filter(Boolean):[]}}function le(e,t){let o=$e.dirname(e);ve.mkdirSync(o,{recursive:!0,mode:448});let n=`${e}.${is()}.tmp`;try{ve.writeFileSync(n,t,{mode:384,flag:"wx"}),ve.renameSync(n,e)}finally{ve.existsSync(n)&&ve.unlinkSync(n)}}function Tn(e,t){le(e,JSON.stringify(t,null,2)+`
`)}function On(e,t){if(!e?.apiKey)return"";try{let o=new URL(t);if(["http:","https:"].includes(o.protocol)&&o.origin===new URL(e.baseUrl).origin)return e.apiKey}catch{}return""}function N(e){let t=e||Be();try{if(ve.existsSync(t)){let n=JSON.parse(ve.readFileSync(t,"utf8"));if(n?.routing?.externalRouterUrl!=null&&n.routing.externalRouterUrl!=="")try{fe(n.routing.externalRouterUrl)}catch{n.routing={...n.routing,externalRouterUrl:"",autoDetectExternalRouter:!1}}return ue(n)}}catch{}let o=ue({});try{Tn(t,o)}catch{}return o}function ct(e,t){let o=t||Be(),n=N(o),r=new Map(n.providers.map(a=>[a.id,a])),s={...n,...e||{},routing:{...n.routing,...e?.routing}};Array.isArray(e?.providers)&&(s.providers=e.providers.map((a,l)=>{let c=String(a?.id||`provider-${l+1}`).trim(),d=On(r.get(c),a?.baseUrl),m=typeof a?.apiKey=="string"?a.apiKey.trim():"",y=m.includes("\u2022\u2022\u2022\u2022"),g=d;return a?.clearApiKey===!0?g="":m&&!y&&(g=m),{...a,id:c,apiKey:g}}));let i=ue(s);return Tn(o,i),i}function Rn(e){return e&&String(e).trim()?`${$e.resolve(String(e).trim())}.live-sub.json`:process.env.AMP_CONFIG_PATH&&String(process.env.AMP_CONFIG_PATH).trim()?`${$e.resolve(String(process.env.AMP_CONFIG_PATH).trim())}.live-sub.json`:$e.join(Ue(),"antigravity-live-sub-models.json")}function ko(e){if(!e||typeof e!="object"||Array.isArray(e))return[];let t=e.models;if(!t||typeof t!="object"||Array.isArray(t))return[];let o=[],n=new Set;if(Array.isArray(e.agentModelSorts)){let a=e.agentModelSorts.find(c=>c&&typeof c=="object"&&/^recommended$/i.test(c.displayName)),l=Array.isArray(a?.groups)?a.groups:[];for(let c of l)if(c&&Array.isArray(c.modelIds))for(let d of c.modelIds){let m=String(d||"").trim();m&&!/^byom\//i.test(m)&&!n.has(m)&&(n.add(m),o.push(m))}}let r=new Set,s=[],i=e.groupedModels&&typeof e.groupedModels=="object"&&!Array.isArray(e.groupedModels)?e.groupedModels:{};for(let[a,l]of Object.entries(i)){if(!a||/^byom\//i.test(a)||!l||typeof l!="object")continue;let c=Array.isArray(l.supportedThinkingLevels)?l.supportedThinkingLevels.map(p=>String(p?.thinkingSuffix||"").trim().toLowerCase()).filter(Boolean):[],d=c.map(p=>`${a}-${p}`).filter(p=>Object.hasOwn(t,p));if(Object.hasOwn(t,a)&&!d.includes(a)&&d.unshift(a),d.length===0)continue;for(let p of d)r.add(p);r.add(a);let m=t[d[0]]||{};if(String(m.modelUrl||"").includes("127.0.0.1"))continue;let y=n.size===0?m.recommended!==!1:n.has(a)||d.some(p=>n.has(p)),g=Math.min(...[a,...d].map(p=>o.indexOf(p)).filter(p=>p>=0),9999);s.push({id:a,name:String(l.displayName||m.displayName||a).trim(),memberKeys:d,contextWindow:Number(m.maxTokens)>0?Number(m.maxTokens):1048576,maxOutputTokens:Number(m.maxOutputTokens)>0?Number(m.maxOutputTokens):65536,effortLevels:c,defaultPlacement:y?"main":"hidden",_recIdx:g})}for(let[a,l]of Object.entries(t)){if(!a||r.has(a)||/^byom\//i.test(a)||!l||typeof l!="object"||String(l.modelUrl||"").includes("127.0.0.1")||a==="gemini-pro-orchestrator"&&!n.has(a))continue;let c=n.size===0?l.recommended!==!1:n.has(a),d=o.indexOf(a);s.push({id:a,name:String(l.displayName||a).trim(),memberKeys:[a],contextWindow:Number(l.maxTokens)>0?Number(l.maxTokens):1048576,maxOutputTokens:Number(l.maxOutputTokens)>0?Number(l.maxOutputTokens):65536,effortLevels:l.supportsThinking?["low","medium","high"]:[],defaultPlacement:c?"main":"hidden",_recIdx:d>=0?d:9999})}return s.sort((a,l)=>a.defaultPlacement!==l.defaultPlacement?a.defaultPlacement==="main"?-1:1:a._recIdx-l._recIdx),s.map(({_recIdx:a,...l})=>l)}function Nn(e,t){try{let o=ko(e);if(o.length===0)return[];let n=Rn(t),r=null;try{ve.existsSync(n)&&(r=JSON.parse(ve.readFileSync(n,"utf8")))}catch{}let s=!!(r&&Array.isArray(r.models)&&r.models.length>0),i=r?.seenAt&&typeof r.seenAt=="object"?r.seenAt:{},a=Date.now(),l={};for(let c of o)l[c.id]=Number(i[c.id])>0?Number(i[c.id]):s?a:a-Pn-1e3;return le(n,JSON.stringify({updatedAt:new Date(a).toISOString(),seenAt:l,models:o},null,2)+`
`),o}catch{return[]}}function cs(e,t){let o=Rn(t);try{if(!ve.existsSync(o))return[];let n=JSON.parse(ve.readFileSync(o,"utf8"));if(!n||!Array.isArray(n.models))return[];let r=n.seenAt&&typeof n.seenAt=="object"?n.seenAt:{},s=e?.subModelAcked||{},i=e?.subModelPlacement||{},a=Date.now();return n.models.filter(l=>l&&typeof l.id=="string"&&l.id.trim()).map(l=>{let c=Number(r[l.id]||0),d=c>0&&a-c<=Pn&&!s[l.id],m=l.defaultPlacement==="main"?"main":"hidden",y=i[l.id];return{...l,defaultPlacement:m,placement:y==="hidden"?"hidden":y==="main"||y==="overflow"?"main":m,isNew:d,firstSeenAt:c||void 0}})}catch{return[]}}function De(e,t){let o=ue(e),n=cs(o,t),r=new Set(n.map(a=>a.id)),s=Object.fromEntries(Object.entries(o.subModelPlacement||{}).filter(([a])=>r.size===0||r.has(a))),i=(o.unifiedModelOrder||[]).filter(a=>o.customModels.some(l=>l.id===a)||r.size===0||r.has(a));return{...o,subModelPlacement:s,unifiedModelOrder:i,builtinModels:n,providers:o.providers.map(a=>{let l=!!(a.apiKey&&a.apiKey.length>0);return{id:a.id,name:a.name,baseUrl:a.baseUrl,protocol:a.protocol,enabled:a.enabled,hasApiKey:l,apiKeyMasked:l?kn(a.apiKey):""}})}}function dt(e,{redact:t=!1}={}){let o=ue(e);return{format:"antigravity-multi-provider-bundle",version:1,exportedAt:new Date().toISOString(),redacted:!!t,defaultModel:o.defaultModel,routing:o.routing,providers:o.providers.map(n=>({id:n.id,name:n.name,baseUrl:n.baseUrl,apiKey:t?"":n.apiKey||"",protocol:n.protocol,enabled:n.enabled!==!1})),customModels:o.customModels.map(n=>({id:n.id,name:n.name,alias:n.alias,roles:n.roles,...n.supportsImages!==void 0?{supportsImages:n.supportsImages}:{},providerId:n.providerId,providerName:n.providerName,contextWindow:n.contextWindow,autoCompactLimit:n.autoCompactLimit,maxOutputTokens:n.maxOutputTokens,reasoningType:n.reasoningType,effortLevels:n.effortLevels,defaultEffort:n.defaultEffort,enabled:n.enabled!==!1}))}}function ut(e,t,{replace:o=!1}={}){if(!e||typeof e!="object")throw new Error("Invalid config bundle: expected JSON object");let n=Array.isArray(e.providers)?e.providers:[],r=Array.isArray(e.customModels)?e.customModels:[];if(n.length===0&&r.length===0)throw new Error("Config bundle contains no providers or customModels");for(let y of n){let g=String(y?.baseUrl||"").trim();if(!g)throw new Error(`Provider '${y?.name||y?.id||"unknown"}' is missing baseUrl`);let p;try{p=new URL(g)}catch{throw new Error(`Invalid provider baseUrl: ${g}`)}if(p.protocol!=="http:"&&p.protocol!=="https:")throw new Error(`Provider baseUrl must use http:// or https://: ${g}`)}let s=N(t),i=new Map(s.providers.map(y=>[y.id,y])),a=new Map(o?[]:i);for(let y=0;y<n.length;y++){let g=In(n[y],y),p=n[y]?.clearApiKey===!0?"":g.apiKey&&!g.apiKey.includes("\u2022\u2022\u2022\u2022")?g.apiKey:On(i.get(g.id),g.baseUrl);a.set(g.id,{...g,apiKey:p,clearApiKey:!p})}let l=Array.from(a.values()),c=y=>`${String(y.providerId||"").toLowerCase()}::${String(y.id||"").toLowerCase()}`,d=new Map(o?[]:s.customModels.map(y=>[c(y),y]));for(let y of r){let g=Ln(y,a);g&&d.set(c(g),g)}return{saved:ct({providers:l,customModels:Array.from(d.values()),routing:e.routing,defaultModel:String(e.defaultModel||s.defaultModel||"").trim()},t),importedProviders:n.length,importedModels:r.length}}function Pt(e){return String(e||"").trim().replace(/^gemini-api:\/\//i,"").replace(/^https?:\/{1,2}(?:127\.0\.0\.1|localhost)(?::\d+)?\//i,"").replace(/^(?:v1(?:beta|alpha|internal)\/)?models\//i,"")}function pt(e,t,o=""){let n=ue(e),r=n.providers.filter(_=>_.enabled!==!1&&_.baseUrl);if(r.length===0)throw new Error("No enabled LLM providers configured. Open Multi-Provider Studio or call amp_configure_provider first.");let s=Pt(t||n.defaultModel);if(s||(s=n.customModels.find(S=>S.enabled&&r.some(b=>b.id===S.providerId))?.id||n.cachedCatalogModels.find(S=>r.some(b=>b.id===S.providerId))?.id||""),!s)throw new Error("No target model specified and no default model configured.");let i=/^byom\//i.test(s);i&&(s=s.slice(5));let a=_=>r.some(S=>S.id===_.providerId)&&(!o||_.providerId===o),l=_=>!o||_.providerId===o,c=n.customModels.filter(l),d=n.cachedCatalogModels.filter(l),m=_=>_.find(S=>S.enabled!==!1&&a(S))||_[0],y=_=>{let S=_.toLowerCase();return i?c.find(b=>b.alias===S)||m(c.filter(b=>b.id.toLowerCase()===S)):m(c.filter(b=>b.id.toLowerCase()===S))||c.find(b=>b.alias===S)||m(d.filter(b=>b.id.toLowerCase()===S))},g=Cn(s),p=y(s),u=p||g.effort&&y(g.id);if(i&&!u||u&&(u.enabled===!1||!a(u))||o&&!r.some(_=>_.id===o))throw new Error("Requested model or provider is not enabled.");let f=o||u?.providerId||"",x=r.find(_=>_.id===f)||r[0],v=u||{id:s,name:s,providerId:x.id,providerName:x.name,...ze(s),...Ve(s)};return{modelId:u?.id||s,provider:x,modelMeta:v,effort:!p&&u?g.effort:""}}var Pn,he=ne(()=>{lt();Ne();So();Pn=72*3600*1e3});import{isDeepStrictEqual as ds}from"node:util";function Ao(e){let t=(e||"").replace(/^\uFEFF/,"").match($n)?.filter(n=>!Un(n))||[];if(!t.length)return{};let o=JSON.parse(t.filter((n,r)=>n!==","||!["}","]"].includes(t[r+1])).join(" "));if(!o||typeof o!="object"||Array.isArray(o))throw new Error("Settings must contain a JSON object.");return o}function us(e){let t=[...e.matchAll($n)].filter(([r])=>!Un(r)),o=[],n=1;for(;t[n]?.[0]!=="}";){let r=t[n++];n++;let s=t[n++];if(s[0]==="{"||s[0]==="["){let l=1;for(;l;){let[c]=t[n++];(c==="{"||c==="[")&&l++,(c==="}"||c==="]")&&l--}}let i=t[n-1].index+t[n-1][0].length,a=t[n]?.[0]===","?t[n++].index:null;o.push({name:JSON.parse(r[0]),start:r.index,value:s.index,end:i,comma:a})}return{entries:o,open:t[0].index}}function se(e,t,o,n){let r=Ao(e),s=/^[\s\uFEFF]*$/.test(e||"")?`{}
`:e,i=/^\s*(?:\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|\s)*$/.test(s)?`${s}
{}
`:s,{entries:a,open:l}=us(i),c=a.filter(f=>f.name===t);if(c.length>1)throw new Error("Duplicate AMP-owned setting.");if(!n&&ds(r[t],o))return e;let d=c[0];if(d){if(o!==void 0||n){let v=i.slice(d.value,d.end);return i.slice(0,d.value)+(n?n(v):JSON.stringify(o))+i.slice(d.end)}let f=d.comma??a[a.indexOf(d)-1]?.comma;return[[d.start,d.end],...f==null?[]:[[f,f+1]]].sort((v,_)=>_[0]-v[0]).reduce((v,[_,S])=>v.slice(0,_)+v.slice(S),i)}if(o===void 0&&!n)return e;let m=a[0],y=m?i.lastIndexOf(`
`,m.start-1)+1:-1,g=m&&/^[ \t]*$/.test(i.slice(y,m.start))?i.slice(y,m.start):"  ",p=i.includes(`\r
`)?`\r
`:`
`,u=`${p}${g}${JSON.stringify(t)}: ${n?n("{}"):JSON.stringify(o)}${m?",":p}`;return i.slice(0,l+1)+u+i.slice(l+1)}var $n,Un,Bn=ne(()=>{$n=/"(?:\\[\s\S]|[^"\\])*"|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|[{}[\]:,]|[^\s{}[\]:,"/]+|\S/g,Un=e=>e.startsWith("//")||e.startsWith("/*")});import{execFileSync as Ae}from"node:child_process";import ie from"node:fs";import ps from"node:os";import z from"node:path";import{fileURLToPath as _o}from"node:url";import{isDeepStrictEqual as Dn}from"node:util";function de(e){try{return ie.readFileSync(e,"utf8")}catch(t){if(t.code==="ENOENT")return null;throw t}}function _e(e){try{return Ao(e)}catch{throw new Error("Settings contain invalid JSON or JSONC and were left unchanged.")}}function je(e,t,o,n=!1){if(t===o)return!1;if(n){ie.mkdirSync(z.dirname(e),{recursive:!0,mode:448});try{ie.writeFileSync(`${e}.bak-amp`,t??`{}
`,{flag:"wx",mode:384})}catch(r){if(r.code!=="EEXIST")throw r}}return le(e,o),!0}function Fe(e,t){return fe(t.gatewayUrl||t.externalRouterUrl||`http://127.0.0.1:${e?.gatewayPort||18349}`)}function fs(e="",t=Ue()){let o=e||process.env.AMP_AGY_CLI_SETTINGS_PATH||process.env.AGY_CLI_SETTINGS_PATH;return o?z.resolve(o):z.join(t,"antigravity-cli","settings.json")}function ms(e="",t=process.platform){let o=e||process.env.AMP_IDE_SETTINGS_PATH;if(o)return z.resolve(o);let n=ps.homedir(),r=t==="win32"?process.env.APPDATA||z.join(n,"AppData","Roaming"):t==="darwin"?z.join(n,"Library","Application Support"):process.env.XDG_CONFIG_HOME||z.join(n,".config");return z.join(r,"Antigravity IDE","User","settings.json")}function Fn(e,t){return`gemini-api://${t}/models/${encodeURIComponent(e)}`}function gs(e,{gatewayUrl:t="http://127.0.0.1:18349"}={}){let o=String(e.name||e.id).trim(),n=String(e.providerName||"").trim();return{modelName:Fn(e.id,t),label:n&&!o.toLowerCase().includes(n.toLowerCase())?`${o} (${n})`:o}}function Kn(e){return Array.isArray(e)?e.map(t=>({entry:t})):ye(e)?Object.entries(e).map(([t,o])=>({legacyKey:t,entry:ye(o)?{...o,modelName:o.modelName||`gemini-api://${t}`,label:o.label||t}:{modelName:typeof o=="string"?o:`gemini-api://${t}`,label:t}})):[]}function Hn(e,t){let o=new Map;for(let n of e.syncedAgyModelKeys){for(let r of[n,Fn(n,t),`gemini-api://${n}`])o.set(r,n);if(n.startsWith("gemini-api://"))try{o.set(n,decodeURIComponent(new URL(n.slice(13)).pathname.slice(8)))}catch{}}return o}function Wn(e,t,o){let n=ue(e),r=jn(n,t),s=Fe(n,t),i=de(r),a=_e(i),l=`${r}.amp-pending-ownership.json`,c=de(l),d=c===null?[]:JSON.parse(c)?.modelNames;if(!Array.isArray(d)||d.some(w=>typeof w!="string"||!/^gemini-api:\/\/http:\/\/127\.0\.0\.1(?::\d+)?\/models\/[^/?#]+$/.test(w)))throw new Error("Invalid AMP CLI pending ownership record.");let m=ye(a.customModelsConfig)?a.customModelsConfig:{},y=Kn(m.customModels),g=Hn(n,s),p=new Set(d),u=y.filter(({legacyKey:w,entry:A})=>!g.has(w)&&!g.has(A?.modelName)&&!p.has(A?.modelName)).map(({entry:w})=>w),f=y.length-u.length,x=new Set(n.providers.filter(w=>w.enabled&&w.baseUrl).map(w=>w.id)),v=new Set(u.map(w=>w?.modelName)),_=[],S=[];if(!o)for(let w of n.customModels.filter(A=>A.enabled&&x.has(A.providerId))){let A=gs(w,{gatewayUrl:s});v.has(A.modelName)||(v.add(A.modelName),u.push(A),_.push(w.id),S.push(A.modelName))}let b=f>0||_.length>0||!o&&ye(m.customModels),I=Eo({...a,customModelsConfig:{...m,customModels:u}}),k=b&&je(r,i,I,!0);try{Dn(S,n.syncedAgyModelKeys)||ct({syncedAgyModelKeys:S},t.configPath)}catch{if(k)try{if(de(r)!==I)throw new Error("Settings changed concurrently.");i===null?ie.unlinkSync(r):le(r,i)}catch{let A={ok:!1,settingsPath:r,gatewayUrl:s,settingsChanged:!0};try{return le(l,Eo({modelNames:[...new Set([...d,...S])]})),{...A,recoveryPath:l,error:"Could not save CLI ownership tracking or restore settings. Pending ownership was saved for recovery."}}catch{return{...A,error:"Could not save CLI ownership tracking, restore settings, or write a recovery record. The original backup was retained."}}}return{ok:!1,settingsPath:r,gatewayUrl:s,settingsChanged:!1,error:"Could not save CLI ownership tracking; CLI settings were left unchanged."}}if(c!==null)try{ie.unlinkSync(l)}catch{return{ok:!1,settingsPath:r,gatewayUrl:s,settingsChanged:k,recoveryPath:l,error:"CLI ownership tracking was saved, but the pending ownership record could not be removed."}}return{ok:!0,settingsPath:r,gatewayUrl:s,settingsChanged:k,...o?{removedCount:f}:{syncedCount:_.length,syncedKeys:_}}}function hs(e,t={}){let o=ue(e),n=jn(o,t),r=Fe(o,t),s=Hn(o,r),i=de(n),a=[],l;try{let c=_e(i);a=Kn(c.customModelsConfig?.customModels).map(({legacyKey:d,entry:m})=>s.get(d)??s.get(m?.modelName)).filter(Boolean)}catch(c){l=c.message}return{settingsPath:n,gatewayUrl:r,syncedCount:a.length,syncedKeys:a,envSnippet:`GOOGLE_GEMINI_BASE_URL=${r} GEMINI_API_KEY=${ce} agy models`,...l?{error:l}:{}}}function Ye(e,t,o,n){return{settingsPath:e,gatewayUrl:t,installed:n!==null||ie.existsSync(z.dirname(e)),backupExists:ie.existsSync(`${e}.bak-amp`),inSync:o[Ge]===t&&o[Je]===!0&&o[pe]?.[be]===t&&o[pe]?.[te]===ce}}function ys(e,t={}){let o=Po(e,t),n=Fe(e,t),r=de(o);try{return Ye(o,n,_e(r),r)}catch(s){return{...Ye(o,n,{},r),error:s.message}}}function Lo(e,t={}){let o=Po(e,t),n=Fe(e,t),r=de(o),s=_e(r),i=Ye(o,n,s,r);if(i.inSync)return{...i,ok:!0,settingsChanged:!1};let a=`${o}.install-amp`,l=de(a),c=qn(l),d={cloud:s[Ge],oneLs:s[Je],base:s[pe]?.[be],key:s[pe]?.[te]},m={cloud:n,oneLs:!0,base:n,key:ce},y=Object.fromEntries(Object.entries(d).map(([v,_])=>[v,c&&Dn(_,c.applied[v])?c.original[v]:_]));c&&d.key===ce&&d.base!==c.applied.base&&!Gn(d.base,c.original.base)&&delete y.key,c&&d.base===c.applied.base&&d.key!==ce&&(y.base=d.base),ye(s[pe])?c&&(y.env=c.original.env):y.env=s[pe];let g=!!(ye(s[pe])&&(c?.envWasObject??!0)),p=se(r,Ge,m.cloud);p=se(p,Je,m.oneLs);let u=v=>se(se(v,be,m.base),te,m.key);p=ye(s[pe])?se(p,pe,void 0,u):se(p,pe,{[be]:n,[te]:ce});let f=_e(p);le(a,Eo({original:y,applied:m,envWasObject:g}));let x;try{x=je(o,r,p,!0)}catch(v){throw l===null?ie.unlinkSync(a):le(a,l),v}return{...Ye(o,n,f,p),ok:!0,settingsChanged:x}}function qn(e){if(e===null)return null;let t=_e(e);if(!ye(t.original)||!ye(t.applied)||t.applied.key!==ce||typeof t.envWasObject!="boolean")throw new Error("Invalid AMP IDE install snapshot.");return t}function vs(e,t={}){let o=Po(e,t),n=Fe(e,t),r=de(o),s=_e(r),i=`${o}.install-amp`,a=qn(de(i)),l=s[pe];if(!a){let v=Ye(o,n,s,r);if(!v.backupExists||r===null)return{...v,ok:!0,settingsChanged:!1};let _=A=>typeof A=="string"&&/^http:\/\/127\.0\.0\.1(?::\d+)?$/.test(A),S=ye(l)&&l[te]!==void 0&&l[te]!==ce,b=!S&&(l?.[be]===n||l?.[te]===ce&&_(l?.[be])),I=!S&&(s[Ge]===n||b&&s[Ge]===l[be]),k=r;I&&(k=se(k,Ge,void 0)),(b||I)&&s[Je]===!0&&(k=se(k,Je,void 0)),ye(l)&&(b||l[te]===ce)&&(k=se(k,pe,void 0,A=>(b&&(A=se(A,be,void 0)),l[te]===ce?se(A,te,void 0):A)));let w=je(o,r,k);return{...Ye(o,n,_e(k),k),ok:!0,settingsChanged:w}}let{original:c,applied:d,envWasObject:m}=a,y=r;s[Ge]===d.cloud&&(y=se(y,Ge,c.cloud)),s[Je]===d.oneLs&&(y=se(y,Je,c.oneLs));let g=ye(l)&&l[te]===d.key,p=ye(l)&&l[be]===d.base,u=g&&!p&&!Gn(l[be],c.base)&&c.key!==void 0&&c.key!==ce;if(g||p&&l[te]===void 0&&c.key===void 0){let _=se(y,pe,void 0,S=>(p&&(S=se(S,be,c.base)),g&&(S=se(S,te,u?void 0:c.key)),S));y=!m&&!Object.keys(_e(_)[pe]).length?se(y,pe,c.env):_}let f=r!==null&&je(o,r,y),x;try{ie.unlinkSync(i)}catch{x="IDE settings were restored, but the AMP install snapshot could not be removed."}return{...Ye(o,n,_e(y),y),ok:!x,settingsChanged:f,...x?{error:x}:{},...u?{credentialRestoreSkipped:u,warning:"The Gemini base URL changed while synced; the saved API key was not restored."}:{}}}function To(e,t){let o=n=>typeof n=="string"&&/^[a-z]:\\(?:[^<>:"/|?*%^!&'\x00-\x1f]+\\)*[^<>:"/|?*%^!&'\x00-\x1f]+$/i.test(n)&&z.win32.basename(n).toLowerCase()===t;for(let n of e)if(o(n))try{let r=ie.realpathSync(n);if(o(r)&&ie.statSync(r).isFile())return r}catch{}return null}function bs(e){let t=e.desktopExecutablePaths??[process.env.LOCALAPPDATA&&z.win32.join(process.env.LOCALAPPDATA,"Programs","Antigravity","Antigravity.exe"),...[process.env.ProgramFiles,process.env["ProgramFiles(x86)"]].map(o=>o&&z.win32.join(o,"Antigravity","Antigravity.exe"))];return To(t,"antigravity.exe")}function Vt(e=18349,t={}){if((t.platform||process.platform)!=="win32")return!1;let o=Oo(t),n=Ro(t),r=Number(e);if(!o||!n||!Number.isInteger(r)||r<1024||r>65535)return!1;let i=["$si = New-CimInstance -ClassName Win32_ProcessStartup -ClientOnly -Property @{ ShowWindow = [uint16]0 };",`$r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = '${`"${o}" "${n}" gateway --port ${r}`.replace(/'/g,"''")}'; ProcessStartupInformation = $si };`,"if ($r -and $r.ReturnValue -eq 0) { Write-Output 'OK' } else { exit 1 }"].join(" ");try{return Ae("powershell.exe",["-NoProfile","-NonInteractive","-ExecutionPolicy","Bypass","-Command",i],{encoding:"utf8",windowsHide:!0,timeout:5e3,stdio:["ignore","pipe","ignore"]}).includes("OK")}catch{return!1}}function Ro(e){let t=e.cliScriptPath!==void 0?[e.cliScriptPath]:[_o(new URL("./cli.mjs",import.meta.url)),_o(new URL("../bin/cli.mjs",import.meta.url)),_o(new URL("../../bin/cli.mjs",import.meta.url))];return To(t,"cli.mjs")}function Co(e,{remove:t=!1}={}){try{Ae("schtasks.exe",["/Query","/TN","\\LncAmpGatewayDaemon"],{stdio:"ignore",windowsHide:!0,timeout:3e3})}catch{return}try{if(t||!e){Ae("schtasks.exe",["/Delete","/TN","\\LncAmpGatewayDaemon","/F"],{stdio:"ignore",windowsHide:!0,timeout:4e3});return}let n=`$a = New-ScheduledTaskAction -Execute 'wscript.exe' -Argument '${`//B //NoLogo "${e}"`.replace(/'/g,"''")}'; Set-ScheduledTask -TaskName 'LncAmpGatewayDaemon' -Action $a | Out-Null`;Ae("powershell.exe",["-NoProfile","-NonInteractive","-ExecutionPolicy","Bypass","-Command",n],{stdio:"ignore",windowsHide:!0,timeout:6e3})}catch{}}function No(e,t){let o=(t.platform||process.platform)==="win32",n=z.resolve(t.launcherPath||z.join(t.geminiHome||Ue(),o?"launch-antigravity-amp.cmd":"env-amp.sh")),r=o?/\.cmd$/i.test(n)?n.replace(/\.cmd$/i,".vbs"):`${n}.vbs`:"",s=Fe(e,t),i=fe(`http://127.0.0.1:${e?.gatewayPort||18349}`).split(":").at(-1),a=`http://127.0.0.1:${i}/healthz`,l=`fetch('${a}',{redirect:'error',signal:AbortSignal.timeout(800)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))`,c={CLOUD_CODE_URL:s,GOOGLE_GEMINI_BASE_URL:s,AICODE_ENDPOINT_URL:s,GEMINI_API_KEY:ce},d="Generated by antigravity-multi-provider",m=o?bs(t):null,y=o?Oo(t):null,g=o?Ro(t):null,p=y&&g?[`"${y}" -e "${l}" >nul 2>&1`,"if errorlevel 1 (",`  "${y}" -e "require('node:child_process').spawn(process.execPath,process.argv.slice(1),{windowsHide:true,detached:true,stdio:'ignore'}).unref()" "${g}" gateway --port ${i} >nul 2>&1`,`  "${y}" -e "(async()=>{for(let i=0;i<25;i++){try{const r=await fetch('${a}',{redirect:'error',signal:AbortSignal.timeout(400)});if(r.ok)process.exit(0)}catch{}await new Promise(r=>setTimeout(r,200))}process.exit(1)})()" >nul 2>&1`,")"]:[],u=o?m&&["@echo off",`REM ${d}`,"setlocal DisableDelayedExpansion",...Object.entries(c).map(([A,P])=>`set "${A}=${P}"`),`if not exist "${m}" (`,"  >&2 echo Antigravity executable not found. Run AMP sync again after installing it.","  exit /b 1",")",...p,`start "" "${m}"`]:[`# ${d}`,...Object.entries(c).map(([A,P])=>`export ${A}="${P}"`)],f=u?[...u,""].join(o?`\r
`:`
`):null,x=o&&m?[`' ${d}`,"Option Explicit","Dim sh, fs, env, exePath, nodePath, cliPath, cmdLine, i",'Set sh = CreateObject("WScript.Shell")','Set fs = CreateObject("Scripting.FileSystemObject")','Set env = sh.Environment("Process")',...Object.entries(c).map(([A,P])=>`env("${A}") = "${P}"`),`exePath = "${m}"`,"If Not fs.FileExists(exePath) Then WScript.Quit 1",...y&&g?[`nodePath = "${y}"`,`cliPath = "${g}"`,"If fs.FileExists(nodePath) And fs.FileExists(cliPath) Then",`  cmdLine = """" & nodePath & """ -e ""${l}"""`,"  If sh.Run(cmdLine, 0, True) <> 0 Then",`    sh.Run """" & nodePath & """ """ & cliPath & """ gateway --port ${i}", 0, False`,"    For i = 1 To 25","      WScript.Sleep 200","      If sh.Run(cmdLine, 0, True) = 0 Then Exit For","    Next","  End If","End If"]:[],'sh.Run """" & exePath & """", 1, False']:null,v=x?[...x,""].join(`\r
`):null,_=de(n),S=r?de(r):null,b=(A,P)=>A?.split(/\r?\n/).some(T=>T===`${P} ${d}`)===!0,I=b(_,o?"REM":"#"),k=r?b(S,"'"):!1;return{raw:_,text:f,rawVbs:S,vbsText:v,vbsFile:r,vbsInstalled:k,status:{installed:I,inSync:f!==null&&_===f&&(!v||S===v),envFile:n,launcherPath:n,...r?{silentLauncherPath:r}:{}}}}function $o(){let e="HKCU\\Environment",t=(o,n)=>{let r=new RegExp(`^\\s*${n}\\s+REG_(?:EXPAND_)?SZ\\s+(.*)$`,"i"),s=o.split(/\r?\n/).find(i=>r.test(i));return s?s.match(r)[1].trim():null};return{getAll(){try{let o=Ae("reg.exe",["query",e],{encoding:"utf8",stdio:["ignore","pipe","ignore"],windowsHide:!0}),n={};for(let r of o.split(/\r?\n/)){let s=/^\s*([^\s]+)\s+REG_(?:EXPAND_)?SZ\s*(.*)$/i.exec(r);s&&(n[s[1].toUpperCase()]=s[2].trim())}return n}catch{return{}}},get(o){try{let n=Ae("reg.exe",["query",e,"/v",o],{encoding:"utf8",stdio:["ignore","pipe","ignore"],windowsHide:!0});return t(n,o)}catch{return null}},set(o,n){Ae("reg.exe",["add",e,"/v",o,"/t","REG_SZ","/d",n,"/f"],{stdio:"ignore",windowsHide:!0})},remove(o){try{Ae("reg.exe",["delete",e,"/v",o,"/f"],{stdio:"ignore",windowsHide:!0})}catch{}},broadcast(){try{Ae("powershell.exe",["-NoProfile","-NonInteractive","-Command",`Add-Type -Namespace Win32 -Name Native -MemberDefinition '[DllImport("user32.dll",SetLastError=true,CharSet=CharSet.Auto)] public static extern IntPtr SendMessageTimeout(IntPtr hWnd,uint Msg,UIntPtr wParam,string lParam,uint fuFlags,uint uTimeout,out UIntPtr lpdwResult);' -ErrorAction SilentlyContinue; $r=[UIntPtr]::Zero; [void][Win32.Native]::SendMessageTimeout([IntPtr]0xffff,0x1A,[UIntPtr]::Zero,'Environment',2,1000,[ref]$r)`],{stdio:"ignore",windowsHide:!0,timeout:4e3})}catch{}}}}function ws(e=""){try{let t=Ae("schtasks.exe",["/Query","/TN","\\LncAmpGatewayDaemon","/XML"],{encoding:"utf8",stdio:["ignore","pipe","ignore"],windowsHide:!0,timeout:3e3}),o=(/<Command>([^<]*)<\/Command>/i.exec(t)?.[1]||"").trim(),n=(/<Arguments>([^<]*)<\/Arguments>/i.exec(t)?.[1]||"").replace(/&quot;/g,'"').replace(/&amp;/g,"&").trim(),r=/(?:^|\s)\/\/B(?:\s|$)/i.test(n),s=/"([^"]+\.vbs)"/i.exec(n)||/([A-Za-z]:\\[^\s"]+\.vbs)/i.exec(n),i=s?s[1]:"",a=!!(i&&ie.existsSync(i)),l=!e||i&&z.win32.resolve(i).toLowerCase()===z.win32.resolve(e).toLowerCase();return{registered:!0,command:o,silent:r,targetExists:a,matchesStartupPath:l,healthy:!!(r&&a&&l)}}catch{return{registered:!1,silent:!1,targetExists:!1,matchesStartupPath:!0,healthy:!0}}}function xs(e,t){let o=t&&!e.geminiHome&&!e.launcherPath&&!e.platform&&!e.startupDir;if(!t||!e.envStore&&!o)return null;let n=e.envStore||$o();if(typeof n.getAll=="function"){let r=n.getAll(),s=i=>Object.hasOwn(r,i.toUpperCase())?r[i.toUpperCase()]:null;return{CLOUD_CODE_URL:s("CLOUD_CODE_URL"),GOOGLE_GEMINI_BASE_URL:s("GOOGLE_GEMINI_BASE_URL"),AICODE_ENDPOINT_URL:s("AICODE_ENDPOINT_URL"),GEMINI_API_KEY:s("GEMINI_API_KEY")}}return{CLOUD_CODE_URL:n.get("CLOUD_CODE_URL"),GOOGLE_GEMINI_BASE_URL:n.get("GOOGLE_GEMINI_BASE_URL"),AICODE_ENDPOINT_URL:n.get("AICODE_ENDPOINT_URL"),GEMINI_API_KEY:n.get("GEMINI_API_KEY")}}function Uo(e){return e.startupDir?z.resolve(e.startupDir):process.env.APPDATA?z.win32.join(process.env.APPDATA,"Microsoft","Windows","Start Menu","Programs","Startup"):""}function Vn(e,t){return t?e.persistEnv!==void 0?!!e.persistEnv:e.envStore||e.startupDir?!0:!e.geminiHome&&!e.launcherPath&&!e.platform:!1}function zn(e){let t=de(e);if(!t)return null;try{let o=JSON.parse(t);return o?.managedBy==="antigravity-multi-provider"?o:null}catch{return null}}function Bo(e,t={}){let{raw:o,text:n,rawVbs:r,vbsText:s,vbsFile:i,vbsInstalled:a,status:l}=No(e,t);if(o!==null&&!l.installed)throw new Error("Launcher path already contains a file not managed by AMP.");if(r!==null&&!a)throw new Error("Silent launcher path already contains a file not managed by AMP.");if(n===null)throw new Error("Antigravity executable not found at a safe absolute installation path.");let c=je(l.envFile,o,n),d=s!==null&&i?je(i,r,s):!1,m=(t.platform||process.platform)==="win32",y=Fe(e,t),g=z.join(t.geminiHome||Ue(),"amp-user-env.json"),p=!1,u=!1,f=!1,x=!1,v=!!t.useExternalRouter,_=m?Uo(t):"",S=_?z.join(_,Mo):"";if(Vn(t,m)){let b=t.envStore||$o();for(let P of ft)b.get(P)!==y&&(b.set(P,y),p=!0);b.get(te)||(b.set(te,ce),p=!0);let k=JSON.stringify({managedBy:"antigravity-multi-provider",gatewayUrl:y,vars:[...ft,te]},null,2)+`
`;je(g,de(g),k)&&(p=!0),(p||t.forceBroadcast===!0)&&typeof b.broadcast=="function"&&b.broadcast(),f=!0;let w=S?de(S):null,A=!!(w&&w.includes("Generated by antigravity-multi-provider"));if(v)A&&S&&(ie.unlinkSync(S),u=!0),t.startupDir||Co(S,{remove:!0}),x=!1;else if(S){let P=Oo(t),T=Ro(t),$=fe(`http://127.0.0.1:${e?.gatewayPort||18349}`).split(":").at(-1);if(P&&T){let W=`fetch('${`http://127.0.0.1:${$}/healthz`}',{redirect:'error',signal:AbortSignal.timeout(800)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))`,H=["' Generated by antigravity-multi-provider","Option Explicit","Dim sh, fs, nodePath, cliPath, cmdLine",'Set sh = CreateObject("WScript.Shell")','Set fs = CreateObject("Scripting.FileSystemObject")',`nodePath = "${P}"`,`cliPath = "${T}"`,"If fs.FileExists(nodePath) And fs.FileExists(cliPath) Then",`  cmdLine = """" & nodePath & """ -e ""${W}"""`,"  If sh.Run(cmdLine, 0, True) <> 0 Then",`    sh.Run """" & nodePath & """ """ & cliPath & """ gateway --port ${$}", 0, False`,"  End If","End If",""].join(`\r
`);if(w!==null&&!A)throw new Error("Startup gateway path already contains a file not managed by AMP.");u=je(S,w,H),x=!0,t.startupDir||Co(S,{remove:!1})}}}return{...l,installed:!0,inSync:!0,ok:!0,persistentEnv:{enabled:f,gatewayUrl:f?y:"",inSync:f},startupGateway:{installed:x,inSync:x&&!v,path:S||""},envChanged:p,startupChanged:u,settingsChanged:c||d||p||u}}function ks(e,t={}){let{status:o,vbsFile:n,vbsInstalled:r}=No(e,t);o.installed&&ie.unlinkSync(o.envFile),r&&n&&ie.unlinkSync(n);let s=(t.platform||process.platform)==="win32",i=z.join(t.geminiHome||Ue(),"amp-user-env.json"),a=zn(i),l=s?Uo(t):"",c=l?z.join(l,Mo):"",d=c?de(c):null,m=!!(d&&d.includes("Generated by antigravity-multi-provider")),y=!1,g=!1;if(s&&a&&(Vn(t,s)||t.envStore)){let p=t.envStore||$o();for(let u of ft){let f=p.get(u);f&&f===a.gatewayUrl&&(p.remove(u),y=!0)}p.get(te)===ce&&(p.remove(te),y=!0);try{ie.unlinkSync(i),y=!0}catch{}y&&typeof p.broadcast=="function"&&p.broadcast()}return s&&m&&c&&(ie.unlinkSync(c),g=!0),s&&!t.startupDir&&Co(c,{remove:!0}),{...o,installed:!1,inSync:!1,ok:!0,persistentEnv:{enabled:!1,gatewayUrl:"",inSync:!1},startupGateway:{installed:!1,path:c||""},settingsChanged:o.installed||r||y||g}}function Do(e,t,o,n,r){let s={...t,settingsPath:void 0},i=(d,m)=>{try{return d(e,m)}catch(y){return{ok:!1,error:y.message,settingsChanged:!1}}},a=i(o,t),l=i(n,s),c=i(r,s);return{...a,ok:a.ok!==!1&&l.ok!==!1&&c.ok!==!1,cli:a,ide:l,desktop:c,settingsChanged:!!(a.settingsChanged||l.settingsChanged||c.settingsChanged)}}var Ge,pe,Je,be,te,ce,ft,Mo,ye,Gn,Eo,jn,Po,Xe,Io,Oo,Ss,mt,gt,Le,ht=ne(()=>{he();Bn();Ne();Ge="jetski.cloudCodeUrl",pe="codeiumDev.languageServerEnv",Je="codeiumDev.disableOneLS",be="GOOGLE_GEMINI_BASE_URL",te="GEMINI_API_KEY",ce="amp-local",ft=["CLOUD_CODE_URL","GOOGLE_GEMINI_BASE_URL","AICODE_ENDPOINT_URL"],Mo="antigravity-multi-provider-gateway.vbs",ye=e=>e&&typeof e=="object"&&!Array.isArray(e),Gn=(e,t)=>typeof t=="string"&&t.trim()!==""&&e===t;Eo=e=>JSON.stringify(e,null,2)+`
`;jn=(e,t)=>fs(t.cliSettingsPath||t.settingsPath||e?.agyCliSettingsPath,t.geminiHome);Po=(e,t)=>ms(t.ideSettingsPath||t.settingsPath||e?.ideSettingsPath,t.platform);Xe=(e,t={})=>Wn(e,t,!1),Io=(e,t={})=>Wn(e,t,!0);Oo=e=>To(e.nodeExecutable!==void 0?[e.nodeExecutable]:[process.execPath,process.env.ProgramFiles&&z.win32.join(process.env.ProgramFiles,"nodejs","node.exe"),process.env.LOCALAPPDATA&&z.win32.join(process.env.LOCALAPPDATA,"Programs","nodejs","node.exe"),"C:\\Program Files\\nodejs\\node.exe"],"node.exe");Ss=(e,t={})=>{let o=No(e,t),n=Fe(e,t),r=fe(`http://127.0.0.1:${e?.gatewayPort||18349}`).split(":").at(-1),s=(t.platform||process.platform)==="win32",i=z.join(t.geminiHome||Ue(),"amp-user-env.json"),a=zn(i),l=s?Uo(t):"",c=l?z.join(l,Mo):"",d=c?de(c):null,m=!!(d&&d.includes("Generated by antigravity-multi-provider")),y=!!(m&&d.includes(`http://127.0.0.1:${r}/healthz`)),g=xs(t,s),p=g?!!g.GEMINI_API_KEY:!!a?.vars?.includes(te),u=g?g.GEMINI_API_KEY===ce:!1,f=g?ft.filter(b=>g[b]===n).length:null,x=g?f!==ft.length:!1,v=!!(a&&a.gatewayUrl===n&&Array.isArray(a.vars)&&a.vars.includes(te)),_=g?!!(v&&!x&&p):v,S=t.scheduledTaskStatus!==void 0?t.scheduledTaskStatus:s&&!t.startupDir&&!t.geminiHome&&!t.launcherPath&&!t.platform&&!t.envStore?ws(c):null;return{...o.status,persistentEnv:{enabled:!!a,gatewayUrl:a?.gatewayUrl||"",inSync:_,markerInSync:v,checkedLiveEnv:!!g,hasApiKey:p,apiKeyManaged:u,urlDrift:x,...f!==null?{matchedUrlVars:f,expectedUrlVars:ft.length}:{}},startupGateway:{installed:m,inSync:y,path:c||""},...S?{scheduledTask:S}:{}}};mt=(e,t={})=>Do(e,t,Xe,Lo,Bo),gt=(e,t={})=>Do(e,t,Io,vs,ks),Le=(e,t={})=>Do(e,t,hs,ys,Ss)});var U,Te=ne(()=>{U="2.3.6"});import Go from"node:fs";import As from"node:net";import{createHmac as Yn,randomBytes as _s}from"node:crypto";function Ko(e){let t=Go.lstatSync(e);return!t.isFile()||t.size!==64||process.getuid&&(t.uid!==process.getuid()||t.mode&63)?"":Go.readFileSync(e,"utf8")}function Zn(e){let t=Fo(),o=new Map,n;return{sign:r=>It(r)?Xn(t,r):null,verifyShutdown:(r,s,i)=>{let a=Number(r);if(!Number.isFinite(a)||Math.abs(Date.now()-a)>Jn||!It(s)||!It(i))return!1;let l=Date.now();for(let[d,m]of o)m<=l&&o.delete(d);if(o.has(s))return!1;let c=Qn(t,String(r),s);if(!Ht(i,c))return!1;if(o.size>=Es){let d=o.keys().next().value;d&&o.delete(d)}return o.set(s,l+Jn),!0},publish(r){try{let s=jo(e,r);le(s,t),n=s}catch{}},remove(){try{n&&Ko(n)===t&&Go.unlinkSync(n)}catch{}}}}async function Ee(e,t){try{let o=Ko(jo(e,t));if(!It(o))return!1;let n=Fo(),r=await fetch(`http://127.0.0.1:${t}/healthz/ownership?challenge=${n}`,{signal:AbortSignal.timeout(1e3),redirect:"error"}),s=r.headers.get("x-amp-gateway-proof");return await r.body?.cancel(),r.ok&&Ht(s,Xn(o,n))}catch{return!1}}function yt(e,{timeoutMs:t=400}={}){let o=Number(e);return!Number.isInteger(o)||o<1||o>65535?Promise.resolve(!1):new Promise(n=>{let r=!1,s=a=>{r||(r=!0,i.destroy(),n(a))},i=As.connect({host:"127.0.0.1",port:o});i.setTimeout(t),i.once("connect",()=>s(!0)),i.once("timeout",()=>s(!1)),i.once("error",()=>s(!1))})}async function Qe(e,{timeoutMs:t=1e3}={}){let o=Number(e);if(!Number.isInteger(o)||o<1||o>65535)return{reachable:!1,ok:!1,isAmpService:!1,version:"",expectedVersion:U,versionMismatch:!1};try{let n=await fetch(`http://127.0.0.1:${o}/healthz`,{signal:AbortSignal.timeout(t),redirect:"error"});if(!n.ok)return await n.body?.cancel(),{reachable:!0,ok:!1,isAmpService:!1,status:n.status,version:"",expectedVersion:U,versionMismatch:!1};let r=await n.json().catch(()=>null),s=r?.service==="antigravity-multi-provider-gateway"&&r?.ok===!0,i=s&&typeof r?.version=="string"?r.version.trim():"";return{reachable:!0,ok:s,isAmpService:s,version:i,expectedVersion:U,versionMismatch:!!(s&&i&&i!==U),uptimeSec:Number.isFinite(Number(r?.uptimeSec))?Number(r.uptimeSec):null,inFlightRequests:Number.isFinite(Number(r?.inFlightRequests))?Number(r.inFlightRequests):0,port:o}}catch{return{reachable:!1,ok:!1,isAmpService:!1,version:"",expectedVersion:U,versionMismatch:!1,port:o}}}async function zt(e,t,{timeoutMs:o=1500}={}){let n=Number(t);if(!await Ee(e,n))return{ok:!1,reason:"unverified"};let r="";try{r=Ko(jo(e,n))}catch{return{ok:!1,reason:"unverified"}}if(!It(r))return{ok:!1,reason:"unverified"};let s=String(Date.now()),i=Fo(),a=Qn(r,s,i);try{let l=await fetch(`http://127.0.0.1:${n}/__amp/admin/shutdown`,{method:"POST",headers:{"X-AMP-Timestamp":s,"X-AMP-Nonce":i,"X-AMP-Shutdown-Proof":a},signal:AbortSignal.timeout(o),redirect:"error"}),c=await l.json().catch(()=>null);return l.ok?{ok:!0,shuttingDown:!0,data:c}:l.status===409?{ok:!1,reason:"busy",status:409,data:c}:l.status===404?{ok:!1,reason:"unsupported",status:404}:{ok:!1,reason:"http_error",status:l.status,data:c}}catch{return{ok:!1,reason:"unreachable"}}}async function Jt(e,t=3e3){let o=Date.now()+t;for(;Date.now()<o;){if(!await yt(e,{timeoutMs:250}))return!0;await new Promise(n=>setTimeout(n,100))}return!await yt(e,{timeoutMs:250})}var jo,Fo,It,Xn,Qn,Jn,Es,Lt=ne(()=>{he();lt();Te();jo=(e,t)=>`${e||Be()}.gateway-${t}.runtime`,Fo=()=>_s(32).toString("hex"),It=e=>typeof e=="string"&&/^[a-f0-9]{64}$/.test(e),Xn=(e,t)=>Yn("sha256",e).update(`amp-gateway:${t}`).digest("hex"),Qn=(e,t,o)=>Yn("sha256",e).update(`amp-shutdown:${t}:${o}`).digest("hex"),Jn=3e4,Es=128});import er from"node:fs";function we(e){let o=String(e||"").replace(/\s+/g," ").trim().replace(/\bsk-[A-Za-z0-9_-]{10,}\b/g,"sk-***").replace(/\bAIza[0-9A-Za-z_-]{10,}\b/g,"AIza***").replace(/\bgh[pousr]_[A-Za-z0-9]{10,}\b/g,"gh***");return o.length>240?`${o.slice(0,237)}...`:o}function Wo(e){try{let t=tr(e);if(!er.existsSync(t))return{lastModelTests:[],lastRepair:null};let o=JSON.parse(er.readFileSync(t,"utf8"));return{lastModelTests:Array.isArray(o?.lastModelTests)?o.lastModelTests.slice(0,Ho):[],lastRepair:o?.lastRepair&&typeof o.lastRepair=="object"?o.lastRepair:null}}catch{return{lastModelTests:[],lastRepair:null}}}function or(e,t){try{le(tr(e),JSON.stringify({lastModelTests:Array.isArray(t.lastModelTests)?t.lastModelTests.slice(0,Ho):[],lastRepair:t.lastRepair||null},null,2)+`
`)}catch{}}function Ke(e,t={}){let o=String(t.model||"").trim();if(!o)return null;let n=String(t.providerId||"").trim(),r={model:o,providerId:n,providerName:String(t.providerName||"").trim(),kind:t.kind==="tools"?"tools":"chat",ok:!!t.ok,status:Number.isFinite(Number(t.status))?Number(t.status):t.ok?200:0,latencyMs:Number.isFinite(Number(t.latencyMs))?Math.max(0,Math.round(Number(t.latencyMs))):0,error:t.ok?"":we(t.error||"Test failed"),testedAt:new Date().toISOString()},s=Wo(e),i=l=>`${l.providerId||""}::${l.model.toLowerCase()}::${l.kind}`,a=s.lastModelTests.filter(l=>i(l)!==i(r));return a.unshift(r),or(e,{...s,lastModelTests:a.slice(0,Ho)}),r}function Cs(e,t){let o=Wo(e);or(e,{...o,lastRepair:t})}function Ms(e,t,o,n){return o?.url?o.url:n?.url?n.url:fe(`http://127.0.0.1:${e?.gatewayPort||18349}`)}async function xe(e,t={}){let o=ue(e),n=t.configPath,r=(t.platform||process.platform)==="win32",s=Number(o.gatewayPort)||18349,i=o.gatewayEnabled!==!1,a=t.externalRouter||await ge(o),l=t.gatewayInfo||null,c=Wo(n),d=!!l?.running,m=l?.url||"",y=!!(l?.ownershipVerified??(d&&!l?.ownershipConflict)),g=!!l?.ownershipConflict,p=typeof l?.version=="string"?l.version:"",u=Number.isFinite(Number(l?.inFlightRequests))?Number(l.inFlightRequests):0,f=l?.updateDeferred||"",x=l?.lastError?we(l.lastError):"";if(i&&t.probeGateway!==!1){let C=await Qe(s,{timeoutMs:t.timeoutMs||800});if(C.reachable)await Ee(n,s)&&C.isAmpService?(d=!0,m=`http://127.0.0.1:${s}`,y=!0,g=!1,p=C.version||p,u=C.inFlightRequests||0):l?.running||(d=!1,y=!1,g=!0);else if(!l?.running){let F=await yt(s,{timeoutMs:250});d=!1,y=!1,g=F}}let v=!!(d&&p&&p!==U),_=Ms(o,t,a,{url:m}),S=!!((n||process.env.AMP_CONFIG_PATH||t.envStore)&&!t.ideSettingsPath&&!o.ideSettingsPath),b=Le(o,{...t,configPath:n,gatewayUrl:_}),I=b.desktop||{},k=b.cli||{},w=S?{installed:!1,inSync:!1,isolated:!0}:b.ide||{},A=I.persistentEnv||{},P=I.startupGateway||{},T=I.scheduledTask||null,$=!!(A.enabled||I.installed||P.installed||o.syncedAgyModelKeys.length>0||w.inSync),j=t.env||process.env,W=!!(t.checkProcessEnv||t.inHostContext||process.env.ANTIGRAVITY_SIDECAR_WEB_PORT),H=typeof j.GOOGLE_GEMINI_BASE_URL=="string"?j.GOOGLE_GEMINI_BASE_URL.trim():"",D=!!(typeof j.GEMINI_API_KEY=="string"&&j.GEMINI_API_KEY.trim()),G=H===_,O={checked:W,hasBaseUrl:!!H,matchesTargetUrl:G,hasApiKey:D},E=[],B=!1,L="",h=C=>{B=!0,L||(L=C)};i&&g?E.push({code:"GATEWAY_OWNERSHIP_CONFLICT",severity:"error",message:`Port ${s} is occupied by a listener whose AMP ownership could not be verified.`,action:"check-port"}):i&&!d&&!a.detected&&E.push({code:"GATEWAY_OFFLINE",severity:$?"error":"warning",message:x||`Local AMP gateway on 127.0.0.1:${s} is offline.`,action:"repair"}),v&&E.push({code:"GATEWAY_VERSION_MISMATCH",severity:"warning",message:f==="busy"?`Gateway v${p} is running (plugin v${U}); restart deferred while a request is active.`:`Gateway v${p} is running while plugin v${U} is installed.`,action:"restart-gateway"}),$&&r&&(A.enabled&&!A.hasApiKey?E.push({code:"DESKTOP_ENV_MISSING_KEY",severity:"error",message:"Windows User Environment is missing GEMINI_API_KEY (causes 'api key is required' errors).",action:"repair"}):A.enabled&&A.urlDrift&&E.push({code:"DESKTOP_ENV_URL_DRIFT",severity:"warning",message:"Windows User Environment gateway URLs are out of sync.",action:"repair"}),I.inSync===!1&&E.push({code:"LAUNCHER_OUT_OF_SYNC",severity:"warning",message:"Antigravity Desktop launcher scripts are missing or outdated.",action:"repair"}),!a.detected&&!P.inSync&&E.push({code:"STARTUP_GATEWAY_MISSING",severity:"warning",message:"Windows Startup gateway auto-start script is missing or outdated.",action:"repair"}),T?.registered&&!T.healthy&&E.push({code:"SCHEDULED_TASK_BROKEN",severity:"warning",message:"Legacy Windows Scheduled Task LncAmpGatewayDaemon needs silent path repair.",action:"repair"})),k.error&&E.push({code:"CLI_SYNC_ERROR",severity:"error",message:we(k.error),action:"check-cli"}),w.error?E.push({code:"IDE_SYNC_ERROR",severity:"error",message:we(w.error),action:"check-ide"}):$&&w.installed&&!w.inSync&&E.push({code:"IDE_OUT_OF_SYNC",severity:"warning",message:"Antigravity IDE settings are out of sync.",action:"repair"}),W&&$&&A.enabled&&(D?G||(E.push({code:"RESTART_REQUIRED_ENV_DRIFT",severity:"warning",message:`Antigravity process environment points to ${H||"(unset)"} instead of ${_}. Restart Antigravity.`,action:"restart-antigravity"}),h("Restart Antigravity so the running process picks up the updated gateway URL.")):(E.push({code:"RESTART_REQUIRED_MISSING_ENV",severity:"error",message:"Antigravity is running without GEMINI_API_KEY in its process environment. Restart Antigravity.",action:"restart-antigravity"}),h("Restart Antigravity so the running process picks up GEMINI_API_KEY=amp-local."))),t.settingsChanged?h("Configuration changed. Restart Antigravity to apply the updated environment."):!B&&c.lastRepair?.restartRequired&&(W&&D&&G||h(c.lastRepair.restartReason||"Restart Antigravity to apply recent AMP repairs."));let M=o.providers.filter(C=>C.enabled!==!1),R=o.customModels.filter(C=>C.enabled!==!1&&M.some(F=>F.id===C.providerId));return{ok:!E.some(C=>C.severity==="error"),checkedAt:new Date().toISOString(),pluginVersion:U,optedIn:$,externalRouter:a,targetUrl:_,gateway:{enabled:i,running:d,url:m||(i?`http://127.0.0.1:${s}`:""),version:p,expectedVersion:U,versionMismatch:v,ownershipVerified:y,ownershipConflict:g,inFlightRequests:u,updateDeferred:f,lastError:x},desktop:{launcherInstalled:!!I.installed,launcherInSync:!!I.inSync,persistentEnvEnabled:!!A.enabled,persistentEnvInSync:!!A.inSync,checkedLiveEnv:!!A.checkedLiveEnv,hasApiKey:!!A.hasApiKey,apiKeyManaged:!!A.apiKeyManaged,urlDrift:!!A.urlDrift,startupGatewayInstalled:!!P.installed,startupGatewayInSync:!!P.inSync,scheduledTask:T,processEnv:O},cli:{syncedCount:Number(k.syncedCount||0),error:k.error?we(k.error):""},ide:{installed:!!w.installed,inSync:!!w.inSync,error:w.error?we(w.error):""},providers:{total:o.providers.length,enabled:M.length,withKeyCount:M.filter(C=>!!C.apiKey).length,enabledModels:R.length},lastModelTests:c.lastModelTests,lastRepair:c.lastRepair,restartRequired:B,restartReason:L,issues:E}}async function Oe(e,t={}){let o=ue(e),n=t.configPath,r=t.force===!0;if(!r&&!t.envStore&&(n||process.env.AMP_CONFIG_PATH)){let f=await xe(o,t);return{ok:f.ok,skipped:!0,reason:"isolated-config",repaired:!1,actions:[],errors:[],restartRequired:f.restartRequired,before:f,after:f}}let s=await xe(o,t);if(!r&&!s.optedIn)return{ok:s.ok,skipped:!0,reason:"not-opted-in",repaired:!1,actions:[],errors:[],restartRequired:s.restartRequired,before:s,after:s};if(s.gateway.ownershipConflict)return{ok:!1,skipped:!0,reason:"ownership-conflict",repaired:!1,actions:[],errors:["Gateway port ownership could not be verified; repair aborted."],restartRequired:s.restartRequired,before:s,after:s};let i=[],a=[],l=null,c=!1,d=Number(o.gatewayPort)||18349;if(o.gatewayEnabled!==!1&&t.allowGatewayRestart!==!1){if(s.gateway.versionMismatch&&s.gateway.ownershipVerified){let f=await zt(n,d);if(l=f,f.ok){let x=await Jt(d,3e3);x&&typeof t.ensureGateway=="function"?(await t.ensureGateway(),i.push(`Restarted gateway from v${s.gateway.version} to v${U}`)):x||a.push("Gateway shutdown was accepted but the port did not close in time.")}else f.reason==="busy"?i.push(`Deferred gateway restart (v${s.gateway.version} -> v${U}): active request in flight.`):f.reason==="unsupported"&&a.push(`Running gateway v${s.gateway.version} predates safe remote restart. Restart the gateway once to load v${U}.`)}else if(!s.gateway.running&&!s.externalRouter.detected&&typeof t.ensureGateway=="function")try{await t.ensureGateway(),i.push("Started local AMP gateway")}catch(f){a.push(we(f?.message||f))}}let m=(t.platform||process.platform)==="win32",y=s.targetUrl,g={...t,configPath:n,gatewayUrl:y,useExternalRouter:!!s.externalRouter.url};if(m&&(r||!s.desktop.launcherInSync||s.desktop.persistentEnvEnabled&&!s.desktop.persistentEnvInSync||!s.externalRouter.detected&&!s.desktop.startupGatewayInSync||s.desktop.scheduledTask?.registered&&!s.desktop.scheduledTask?.healthy))try{let x=Bo(o,{...g,forceBroadcast:!!(r||s.desktop.urlDrift||!s.desktop.hasApiKey)});x.settingsChanged&&(x.envChanged&&(c=!0),i.push(x.envChanged?"Repaired Windows Desktop env, launcher & Startup gateway":"Repaired Windows Desktop launcher / Startup gateway"))}catch(x){a.push(`Desktop repair: ${we(x?.message||x)}`)}if(!s.ide.isolated&&!s.ide.error&&s.ide.installed&&(r||!s.ide.inSync))try{Lo(o,{...g,settingsPath:void 0}).settingsChanged&&(c=!0,i.push("Repaired Antigravity IDE settings"))}catch(f){a.push(`IDE repair: ${we(f?.message||f)}`)}if(!s.cli.error&&(r||o.syncedAgyModelKeys.length>0))try{let f=Xe(o,g);f.ok===!1?a.push(`CLI repair: ${we(f.error||"failed")}`):f.settingsChanged&&(c=!0,i.push("Repaired Antigravity CLI custom models"))}catch(f){a.push(`CLI repair: ${we(f?.message||f)}`)}let p=i.length>0||c,u=await xe(o,{...t,settingsChanged:c,gatewayInfo:l?.reason==="busy"?{...t.gatewayInfo||s.gateway,updateDeferred:"busy"}:t.gatewayInfo||(p?void 0:s.gateway)});return(i.length>0||a.length>0||c)&&Cs(n,{at:new Date().toISOString(),actions:i,errors:a,restartRequired:u.restartRequired,restartReason:u.restartReason}),{ok:a.length===0&&u.ok,skipped:!1,repaired:p,settingsChanged:c,actions:i,errors:a,gatewayRestart:l,restartRequired:u.restartRequired,restartReason:u.restartReason,before:s,after:u}}var Ho,tr,Tt=ne(()=>{he();ht();Ne();Lt();Te();Ho=20,tr=e=>`${e||Be()}.diagnostics.json`});function nr(e){let t=e?.generateContentRequest||e?.generate_content_request||e?.request||e,o=t?.contents||t?.messages||t?.input||[];return[...Yt(t?.systemInstruction?.parts||t?.system_instruction?.parts),...Yt(t?.system),...Array.isArray(o)?o.flatMap(n=>{let r=n?.parts||n?.content;return typeof r=="string"?[{text:r}]:Array.isArray(r)?r:n?.type?[n]:[]}):[]]}function Yt(e){return Array.isArray(e)?e:[]}function rr(e){return nr(e).some(t=>t&&(t.inlineData||t.inline_data||t.fileData||t.file_data||t.image_url||t.image||["image","image_url","input_image","video","video_url","input_video","file","input_file","document","input_audio","audio"].includes(t.type)))}function Qt(e){let t=e?.generateContentRequest||e?.generate_content_request||e?.request||e;return Math.ceil(Buffer.byteLength(JSON.stringify({contents:t?.contents??t?.messages??t?.input??t?.prompt,system:t?.systemInstruction??t?.system_instruction??t?.system??t?.instructions,tools:t?.tools??t?.functionDeclarations??t?.function_declarations}))/4)}function Ps(e,t){let o=e?.generateContentRequest||e?.generate_content_request||e?.request||e,n=o?.contents||o?.messages||o?.input,r=c=>Array.isArray(c)?c.length>0:!!c;if([o?.tools,o?.functionDeclarations,o?.function_declarations,o?.functions].some(r)||rr(e)||Qt(e)>4e3||Array.isArray(n)&&n.some(c=>r(c?.tool_calls)||c?.role==="tool")||nr(e).some(c=>c?.functionCall||c?.functionResponse||c?.function_call||c?.function_response))return!1;let s=Yt(n).filter(c=>c?.role==="user").at(-1),i=s?s.parts??s.content:typeof n=="string"?n:n===void 0?o?.prompt:void 0,a=[t,e?.model,o?.model,e?.tier,e?.metadata?.tier,e?.metadata?.requestType];return e?.metadata?.utility===!0||a.some(c=>typeof c=="string"&&/\bflash[-_]lite\b/i.test(c))?!0:[...a,...typeof i=="string"?[i]:Yt(i).filter(c=>!c?.role&&!c?.thought).map(c=>c?.text)].some(c=>typeof c=="string"&&(/^\s*\/compact(?:\s|$)/i.test(c)||/^\s*(?:(?:please\s+)?(?:generate|create|write|provide|suggest)\s+(?:only\s+)?(?:a\s+)?(?:short\s+|brief\s+|concise\s+)?(?:conversation\s+|chat\s+|session\s+)?title\b|title[-_ ]generation\b|you are a title generator\b)/i.test(c)))}function sr(e,{enabled:t=!0,skipCache:o=!1}={}){if(!t||o)return e;let n=structuredClone(e);typeof n.system=="string"&&n.system&&(n.system=[{type:"text",text:n.system}]);let r=n.messages||[],s=r.filter(c=>c.role==="user").slice(-2);for(let c of s)typeof c.content=="string"&&c.content&&(c.content=[{type:"text",text:c.content}]);let i=[n.system?.at?.(-1),n.tools?.at(-1),...s.map(c=>c.content?.at?.(-1))],l=4-[n,...Array.isArray(n.system)?n.system:[],...n.tools||[],...r.flatMap(c=>Array.isArray(c.content)?c.content:[])].filter(c=>c?.cache_control).length;for(let c of i)l>0&&c&&typeof c=="object"&&!c.cache_control&&(c.cache_control={type:"ephemeral"},l--);return n}var qo,Xt,Vo=ne(()=>{he();qo=class{#e=new Map;constructor({threshold:t=3,cooldownMs:o=3e4,now:n=Date.now}={}){this.threshold=t,this.cooldownMs=o,this.now=n}acquire(t){let o=this.#e.get(t)||{failures:0,openedAt:null,probe:!1,generation:0,lastStatus:503};if(o.openedAt!==null){if(o.probe||this.now()-o.openedAt<this.cooldownMs)return null;o.probe=!0}this.#e.set(t,o);let n=o.generation,r=!1;return s=>{r||n!==o.generation||(r=!0,s===429||s>=500&&s<600?(o.lastStatus=s,(++o.failures>=this.threshold||o.probe)&&(o.openedAt=this.now(),o.generation++)):(o.failures=0,o.probe&&o.generation++,o.openedAt=null),o.probe=!1)}}lastStatus(t){return this.#e.get(t)?.lastStatus||503}};Xt=class{constructor({circuitBreaker:t=new qo}={}){this.circuitBreaker=t}route(t,o,n){let r=pt(t,o),s=t.routing?.backgroundModel&&Ps(n,o);return s&&(r=pt(t,t.routing.backgroundModel)),(r.modelMeta.supportsImages===!1||r.modelMeta.supportsImages!==!0&&!/(?:gemini|claude|gpt-4o|gpt-[56]|vision|[/-]vl\b)/i.test(r.modelId))&&t.routing?.multimodalModel&&rr(n)&&(r=pt(t,t.routing.multimodalModel)),{target:r,effort:s?"minimal":r.effort,skipCache:!!s}}}});function ar(e){return typeof e=="string"&&/^(?:amp-|agy-openai-reasoning-v1:|agy-anthropic-sig-v1:|agy-raw-sig-v1:)/.test(e)}var eo,Zt,to=ne(()=>{eo="c2tpcF90aG91Z2h0X3NpZ25hdHVyZV92YWxpZGF0b3I=";Zt=class{#e=new Map;#t=0;#o=0;constructor({maxEntries:t=500,ttlMs:o=18e5,now:n=Date.now}={}){this.maxEntries=Number.isSafeInteger(t)&&t>0?t:500,this.ttlMs=Number.isFinite(o)&&o>0?o:18e5,this.now=n}set(t,o){for(this.prune(),this.#e.delete(t),this.#e.set(t,{value:o,expires:this.now()+this.ttlMs});this.#e.size>this.maxEntries;)this.#e.delete(this.#e.keys().next().value);return this}get(t){let o=this.#e.get(t);if(this.#e.delete(t),!o||o.expires<=this.now()){this.#o++;return}return this.#e.set(t,o),this.#t++,o.value}delete(t){return this.#e.delete(t)}prune(){let t=this.#e.size,o=this.now();for(let[n,r]of this.#e)r.expires<=o&&this.#e.delete(n);return t-this.#e.size}stats(){return this.prune(),{size:this.#e.size,maxEntries:this.maxEntries,ttlMs:this.ttlMs,hits:this.#t,misses:this.#o}}}});import Is from"node:http";import Ls from"node:https";import He from"node:crypto";function no(e,{method:t="GET",headers:o={},body:n=null,timeoutMs:r=45e3,signal:s,onEvent:i}={}){return new Promise((a,l)=>{let c;try{c=new URL(e)}catch(p){return l(new Error(`Invalid upstream URL "${e}": ${p.message}`))}let d=c.protocol==="https:"?Ls:Is,m=n==null?null:Buffer.isBuffer(n)?n:Buffer.from(typeof n=="string"?n:JSON.stringify(n),"utf8"),y={...o};m&&!y["Content-Length"]&&!y["content-length"]&&(y["Content-Length"]=String(m.length));let g=d.request(c,{method:t,headers:y,timeout:r,signal:s},p=>{if(i&&p.statusCode>=200&&p.statusCode<300&&/^text\/event-stream\b/i.test(p.headers["content-type"]||""))return Ts(p,i).then(x=>a({status:p.statusCode,headers:p.headers,data:x}),l);let u=[],f=0;p.on("error",l),p.on("data",x=>{if(f+=x.length,f>32*1024*1024)return p.destroy(new Error("Provider response exceeds limit"));u.push(x)}),p.on("end",()=>{let x=Buffer.concat(u).toString("utf8"),v=null;try{v=x?JSON.parse(x):null}catch{v=null}a({status:p.statusCode||200,headers:p.headers,data:v,rawText:x})})});g.on("error",l),g.on("timeout",()=>g.destroy(new Error(`Request timed out after ${r}ms`))),m&&m.length>0&&g.write(m),g.end()})}async function Ts(e,t){e.setEncoding("utf8");let o="",n=0,r=async s=>{let i=s.split(/\r?\n/).filter(l=>l.startsWith("data:")).map(l=>l.slice(5).trimStart()).join(`
`);if(!i||i==="[DONE]")return;let a=JSON.parse(i);if(!Ze(a))throw new Error("Invalid provider stream event.");if(a?.error||a?.type==="error")throw new Error("Provider returned a streaming error.");await t(a)};for await(let s of e){if(n+=Buffer.byteLength(s),n>32*1024*1024)throw new Error("Provider response exceeds limit");o+=s;let i;for(;i=/\r?\n\r?\n/.exec(o);)await r(o.slice(0,i.index)),o=o.slice(i.index+i[0].length)}return o.trim()&&await r(o),t.result()}function ir(e,t,o,n){let r=new Map,s=new Map,i={},a={},l=!1,c=!1,d=new Set,m=async(g,p)=>{let u=l&&!d.has(g)?`
`:"";d.add(g),l=!0,await t({index:0,text:u+p,usage:a})},y=async g=>{let p=await o?.(e,g);if(e==="openai"){i.id=g.id||i.id,i.model=g.model||i.model,g.usage&&(a=g.usage);for(let[u,f]of Y(g.choices).entries()){let x=f.index??u,v=r.get(x)||{index:x,message:{role:"assistant",content:"",reasoning_content:""},calls:new Map};r.set(x,v);let _=f.delta||f.message||{};typeof _.content=="string"&&_.content&&(v.message.content+=_.content,p||await t({index:x,text:_.content,usage:a})),v.message.reasoning_content+=_.reasoning_content||"";for(let S of Y(_.tool_calls)){let b=S.index??0,I=v.calls.get(b)||Ot("","","");I.id||=S.id,I.function.name+=S.function?.name||"",I.function.arguments+=S.function?.arguments||"",v.calls.set(b,I),!p&&n&&I.id&&I.function.name&&await n({index:x,usage:a,id:I.id,...I.function})}v.finish_reason=f.finish_reason||v.finish_reason}return}if(g.type==="message_start")i=g.message||{},a={...i.usage};else if(g.type==="content_block_start"){let u=g.content_block;if(!u)return;s.set(g.index,{...u}),!p&&u.type==="text"&&u.text&&await m(g.index,u.text),!p&&u.type==="tool_use"&&await n?.({index:0,usage:a,id:u.id,name:u.name,arguments:""})}else if(g.type==="content_block_delta"){let u=s.get(g.index);if(!u)return;let f=g.delta;f?.type==="text_delta"&&f.text?(u.text=(u.text||"")+f.text,p||await m(g.index,f.text)):f?.type==="input_json_delta"?(u.partial=(u.partial||"")+f.partial_json,p||await n?.({index:0,usage:a,id:u.id,name:u.name,arguments:u.partial})):f?.type==="thinking_delta"&&(u.thinking=(u.thinking||"")+f.thinking)}else g.type==="message_delta"?(i.stop_reason=g.delta?.stop_reason,a={...a,...g.usage}):g.type==="message_stop"&&(c=!0)};return y.result=()=>{if(e==="anthropic"){if(!c||!i.stop_reason)throw Object.assign(new Error("Truncated Anthropic stream: missing message_stop or stop reason."),{code:"AMP_TRUNCATED_MESSAGES_STREAM"});return{...i,usage:a,content:[...s.values()].map(({partial:g,...p})=>g!==void 0?{...p,input:Ze(g)}:p)}}if(!r.size||[...r.values()].some(g=>!g.finish_reason))throw new Error("Incomplete OpenAI stream.");return{...i,object:"chat.completion",usage:a,choices:[...r.values()].map(({calls:g,...p})=>(g.size&&(p.message.tool_calls=[...g.values()]),p))}},y}function Ze(e){try{let t=typeof e=="string"?JSON.parse(e):e;return t&&typeof t=="object"&&!Array.isArray(t)?t:null}catch{return null}}function so(e,t,o){return{type:"function",function:{name:e,...t?{description:t}:{},parameters:o||cr}}}function Ot(e,t,o){return{id:e,type:"function",function:{name:t,arguments:typeof o=="string"?o:JSON.stringify(o??{})}}}function ro(e){return{type:"image_url",image_url:{url:e}}}function Os(e){return e?.type==="url"&&e.url?ro(e.url):e?.type==="base64"&&e.data?ro(`data:${e.media_type};base64,${e.data}`):null}function lr(e){return typeof e=="string"?e?[{type:"text",text:e}]:[]:Y(e).flatMap(t=>{if(t?.type==="text"&&t.text)return[{type:"text",text:t.text}];if(t?.type==="image_url"){let o=t.image_url?.url||t.image_url,n=typeof o=="string"&&o.match(/^data:(image\/[^;,]+);base64,(.+)$/s);if(n)return[{type:"image",source:{type:"base64",media_type:n[1],data:n[2]}}];if(typeof o=="string"&&/^https?:\/\//i.test(o))return[{type:"image",source:{type:"url",url:o}}];throw new Error("Anthropic requires an inline image or HTTP(S) image URL.")}if(t?.type==="file"){if(t.file?.file_data&&/^data:application\/pdf;base64,/i.test(t.file.file_data))return[{type:"document",source:{type:"base64",media_type:"application/pdf",data:t.file.file_data.split(",")[1]}}];if(/^https?:\/\//i.test(t.file?.file_url||""))return[{type:"document",source:{type:"url",url:t.file.file_url}}];throw new Error("Anthropic requires an inline PDF or HTTP(S) document URL.")}if(t?.type==="video_url"||t?.type==="input_audio")throw new Error("This Anthropic adapter cannot translate video or audio.");return[]})}function Yo(e){return e.every(t=>t.type==="text")?e.map(t=>t.text).join(`
`):e}function et(e={}){e||={};let t=Number(e.cached_tokens??e.cache_read_input_tokens??e.prompt_tokens_details?.cached_tokens??e.input_tokens_details?.cached_tokens)||0,o=Number(e.prompt_tokens??(Number(e.input_tokens)||0)+(Number(e.cache_read_input_tokens)||0)+(Number(e.cache_creation_input_tokens)||0))||0,n=Number(e.completion_tokens??e.output_tokens)||0;return{...e,prompt_tokens:o,completion_tokens:n,cached_tokens:t,total_tokens:Number(e.total_tokens)||o+n}}function dr(e){let t=e.inlineData||e.inline_data,o=e.fileData||e.file_data;if(!t&&!o)return null;let n=(t||o).mimeType||(t||o).mime_type||"",r=t?`data:${n};base64,${t.data}`:o.fileUri||o.file_uri;if(!r)throw new Error("Media part is missing its data or URI.");return/^image\//i.test(n)?ro(r):/^video\//i.test(n)?{type:"video_url",video_url:{url:r}}:t&&/^audio\/(?:mpeg|mp3|wav)$/i.test(n)?{type:"input_audio",input_audio:{data:t.data,format:/wav$/i.test(n)?"wav":"mp3"}}:{type:"file",file:t?{file_data:r,filename:n==="application/pdf"?"input.pdf":"input"}:{file_url:r}}}function oo(e){return Array.isArray(e)?e.map(oo):!e||typeof e!="object"?e:Object.fromEntries(Object.entries(e).map(([t,o])=>[t,t==="type"&&typeof o=="string"&&/^(?:OBJECT|ARRAY|STRING|NUMBER|INTEGER|BOOLEAN|NULL)$/.test(o)?o.toLowerCase():t==="properties"&&o&&typeof o=="object"?Object.fromEntries(Object.entries(o).map(([n,r])=>[n,oo(r)])):oo(o)]))}function Rs(e){let t=e.response,o=Y(e.parts),n=[],r=[];for(let i of o){if(!i||typeof i!="object")continue;if(typeof i.text=="string"){n.push(i.text);continue}let a=dr(i);if(a){r.push(a);continue}try{n.push(JSON.stringify(i))}catch{n.push(String(i))}}let s;return t!=null?typeof t=="string"?s=[t,...n].filter(Boolean).join(`
`):typeof t=="object"&&!Array.isArray(t)&&Object.keys(t).length===0&&n.length>0?s=n.join(`
`):n.length>0?s=typeof t=="object"&&!Array.isArray(t)?JSON.stringify({...t,partsText:n.join(`
`)}):JSON.stringify({response:t,partsText:n.join(`
`)}):s=JSON.stringify(t):n.length>0?s=n.join(`
`):e.output!==void 0?s=typeof e.output=="string"?e.output:JSON.stringify(e.output):e.result!==void 0?s=typeof e.result=="string"?e.result:JSON.stringify(e.result):r.length>0?s="[Tool returned media attachment]":s="{}",{text:s||"{}",media:r}}function ur(e,{replayCache:t,replayScope:o=""}={}){let n=[],r=e?.systemInstruction||e?.system_instruction,s=Y(r?.parts).map(u=>u?.text).filter(u=>typeof u=="string").join(`
`);s&&n.push({role:"system",content:s});let i=[],a=null,l=()=>{if(!i.length)return;let u=a||n.at(-1),f=i.filter(x=>x.result);if(u){f.length?u.tool_calls=f.map(v=>v.chat):delete u.tool_calls;let x=i.filter(v=>!v.result).map(v=>`[Earlier tool call ${v.chat.function.name}]`).join(`
`);x&&(u.content=`${u.content||""}
${x}`.trimStart())}n.push(...f.map(x=>x.result)),i=[],a=null};for(let u of Y(e?.contents)){let f=u.role==="model"?"assistant":"user",x=[],v=[],_=[],S=[];for(let b of Y(u.parts)){if(!b||typeof b!="object")continue;let I=b.functionCall||b.function_call,k=b.functionResponse||b.function_response;if(I?.name&&f==="assistant"){let w=typeof I.id=="string"&&I.id.length<=100&&t?.get(`${o}:${I.id}`),A=w?.name===I.name?w.upstreamId:I.id||`call_${He.randomUUID().replace(/-/g,"")}`;v.push({chat:Ot(A,I.name,I.args),externalId:I.id})}else if(k&&typeof k=="object")S.push(k);else if(typeof b.text=="string"&&!b.thought)x.push({type:"text",text:b.text});else{let w=dr(b);w&&x.push(w)}}if(!(!x.length&&!v.length&&!S.length)){if(S.length){for(let b of S){let I=-1;b.id&&(I=i.findIndex(A=>!A.result&&(A.externalId===b.id||A.chat.id===b.id)&&(!b.name||A.chat.function.name===b.name))),I<0&&b.name&&(I=i.findIndex(A=>!A.result&&A.chat.function.name===b.name&&(!b.id||!A.externalId||b.id===A.externalId||b.id===A.chat.id))),I<0&&b.name&&(I=i.findIndex(A=>!A.result&&A.chat.function.name===b.name)),I<0&&!b.name&&(I=i.findIndex(A=>!A.result));let{text:k,media:w}=Rs(b);I>=0?i[I].result={role:"tool",tool_call_id:i[I].chat.id,content:k}:_.push({type:"text",text:`[Earlier tool result ${b.name||b.id||"tool"}] ${k}`}),x.push(...w)}if(x.length===0&&_.length===0&&v.length===0&&i.some(b=>!b.result))continue;l()}else l();if(x.length||v.length||_.length){let b={role:f,content:Yo([...x,..._])||(v.length?null:""),...v.length?{tool_calls:v.map(I=>I.chat)}:{}};n.push(b),v.length&&(i=v,a=b)}}}l();let c=[...Y(e?.tools).flatMap(u=>Y(u?.functionDeclarations||u?.function_declarations)),...Y(e?.functionDeclarations||e?.function_declarations)].filter(u=>u?.name).map(u=>so(u.name,u.description,u.parametersJsonSchema||u.parameters_json_schema||oo(u.parameters))),d=e?.toolConfig?.functionCallingConfig||e?.tool_config?.function_calling_config,m=String(d?.mode||"").toUpperCase(),y=Y(d?.allowedFunctionNames||d?.allowed_function_names),g=m==="ANY"||m==="VALIDATED"?m==="ANY"?"required":"auto":m==="NONE"?"none":"auto",p=e?.generationConfig||e?.generation_config||{};return{messages:n,tools:(m==="ANY"||m==="VALIDATED")&&y.length?c.filter(u=>y.includes(u.function.name)):c,toolChoice:g,maxTokens:Number(p.maxOutputTokens??p.max_output_tokens)||4096,temperature:p.temperature,effort:String(p.thinkingConfig?.thinkingLevel||p.thinking_config?.thinking_level||"").toLowerCase()}}function pr(e,t,{replayCache:o,replayScope:n="",estimatedPromptTokens:r=0}={}){let s=et(e?.usage),i=Number(r)>0?Math.round(Number(r)):0,a=s.prompt_tokens<=0||i>=4096&&s.prompt_tokens<Math.floor(i*.5)?i:s.prompt_tokens,l=s.completion_tokens,c=a===s.prompt_tokens?s.total_tokens:a+l;return{candidates:Y(e?.choices).map((d,m)=>{let y=[],g=d.message||{};typeof g.content=="string"&&g.content&&y.push({text:g.content});for(let p of Y(g.tool_calls)){let u=Ze(p?.function?.arguments);if(!p?.function?.name||!u)continue;let f=p.id;if(o&&typeof f=="string"&&f.length<=512){let x=`amp-${He.randomUUID()}`;o.set(`${n}:${x}`,{upstreamId:f,name:p.function.name}),f=x}y.push({functionCall:{...f?{id:f}:{},name:p.function.name,args:u},thoughtSignature:eo})}return y.length||y.push({text:""}),{index:d.index??m,content:{role:"model",parts:y},finishReason:d.finish_reason==="length"?"MAX_TOKENS":d.finish_reason==="content_filter"?"SAFETY":"STOP"}}),usageMetadata:{promptTokenCount:a,candidatesTokenCount:l,totalTokenCount:c,cachedContentTokenCount:s.cached_tokens},modelVersion:t}}function fr(e){let t=String(e?.baseUrl||"").toLowerCase(),o=String(e?.id||"").toLowerCase();return t.includes("agents-hub.lengoc.me")||t.includes(":8380")||o==="lnc-agents-hub"}function Jo(e,t={}){let o={Accept:"application/json",...t},n=String(e?.apiKey||"").trim();return n&&(o.Authorization=`Bearer ${n}`,o["x-api-key"]=n),fr(e)&&(o["X-LNC-App-Id"]||(o["X-LNC-App-Id"]="antigravity-mp"),o["X-LNC-Client"]||(o["X-LNC-Client"]="antigravity-multi-provider")),o}function Ns(e){let t=String(e?.protocol||"auto").toLowerCase();if(t==="openai"||t==="anthropic")return t;let o=String(e?.baseUrl||"").toLowerCase();return zo.has(o)?zo.get(o):o.includes("api.anthropic.com")||o.endsWith("/anthropic")?"anthropic":"openai"}function Xo(e){return typeof e=="string"?e:Array.isArray(e)?e.map(t=>typeof t=="string"?t:typeof t?.text=="string"?t.text:"").filter(Boolean).join(`
`):""}function mr(e,t){let o=[];typeof e?.instructions=="string"&&e.instructions.trim()&&o.push({role:"system",content:e.instructions.trim()});let n=e?.input;if(typeof n=="string")o.push({role:"user",content:n});else if(Array.isArray(n)){for(let s of n)if(s){if(s.type==="function_call"&&s.name){let i=Ot(s.call_id||s.id||`call_${He.randomUUID()}`,s.name,s.arguments),a=o.at(-1);a?.role==="assistant"&&a.tool_calls?a.tool_calls.push(i):o.push({role:"assistant",content:null,tool_calls:[i]})}else if(s.type==="function_call_output"&&s.call_id)o.push({role:"tool",tool_call_id:s.call_id,content:typeof s.output=="string"?s.output:JSON.stringify(s.output??{})});else if(s.role){let i=Array.isArray(s.content)?Yo(s.content.flatMap(a=>a?.type==="input_image"&&a.image_url?[ro(a.image_url)]:typeof a?.text=="string"?[{type:"text",text:a.text}]:typeof a=="string"?[{type:"text",text:a}]:[])):Xo(s.content);o.push({role:s.role==="developer"?"system":s.role,content:i})}}}o.length===0&&o.push({role:"user",content:""});let r={model:t,messages:o,stream:!!e?.stream,tools:Y(e?.tools).filter(s=>s?.type==="function"&&s.name).map(s=>so(s.name,s.description,s.parameters)),tool_choice:e?.tool_choice?.type==="function"?{type:"function",function:{name:e.tool_choice.name}}:e?.tool_choice};if(Number(e?.max_output_tokens)>0&&(r.max_tokens=Number(e.max_output_tokens)),typeof e?.temperature=="number"&&(r.temperature=e.temperature),e?.reasoning?.effort){let s=String(e.reasoning.effort).toLowerCase();r.reasoning_effort=s}return r}function gr(e,t){let o=[];if(typeof e?.system=="string"&&e.system.trim())o.push({role:"system",content:e.system.trim()});else if(Array.isArray(e?.system)){let n=Xo(e.system).trim();n&&o.push({role:"system",content:n})}for(let n of Y(e?.messages)){if(!n||!n.role)continue;let r=n.role==="assistant"?"assistant":"user";if(typeof n.content=="string"){o.push({role:r,content:n.content});continue}let s=[],i=[];for(let a of Y(n.content)){if(a?.type==="text"&&s.push({type:"text",text:a.text}),a?.type==="image"){let l=Os(a.source);l&&s.push(l)}if(a?.type==="tool_use"&&i.push(Ot(a.id,a.name,a.input)),a?.type==="tool_result"){let l=typeof a.content=="string"?a.content:JSON.stringify(a.content??"");o.push({role:"tool",tool_call_id:a.tool_use_id,content:l})}}(s.length||i.length)&&o.push({role:r,content:Yo(s)||null,...i.length?{tool_calls:i}:{}})}return o.length===0&&o.push({role:"user",content:""}),{model:t,messages:o,max_tokens:Number(e?.max_tokens)>0?Number(e.max_tokens):4096,temperature:e?.temperature,reasoning_effort:e?.output_config?.effort||"",tools:Y(e?.tools).filter(n=>n?.name).map(n=>so(n.name,n.description,n.input_schema)),tool_choice:{auto:"auto",any:"required",none:"none",tool:{type:"function",function:{name:e?.tool_choice?.name}}}[e?.tool_choice?.type]}}function $s(e,t,o){let n=[],r=[];for(let a of e?.messages||[]){if(!a||!a.role)continue;if(a.role==="system"||a.role==="developer"){let d=Xo(a.content).trim();d&&n.push(d);continue}let l=a.role==="assistant"?"assistant":"user",c=a.role==="tool"?[{type:"tool_result",tool_use_id:a.tool_call_id,content:typeof a.content=="string"?a.content:lr(a.content)}]:lr(a.content);for(let d of Y(a.tool_calls)){let m=Ze(d?.function?.arguments);m&&d.id&&d.function.name&&c.push({type:"tool_use",id:d.id,name:d.function.name,input:m})}c.length&&(r.at(-1)?.role===l?r.at(-1).content.push(...c):r.push({role:l,content:c}))}for(let a=0;a<r.length;a++){let l=r[a];if(l.role==="assistant"){let c=new Set(Y(r[a+1]?.content).filter(d=>d.type==="tool_result").map(d=>d.tool_use_id));l.content=l.content.map(d=>d.type==="tool_use"&&!c.has(d.id)?{type:"text",text:`[Earlier tool call ${d.name}]`}:d)}else{let c=new Set(Y(r[a-1]?.content).filter(m=>m.type==="tool_use").map(m=>m.id)),d=l.content.filter(m=>m.type==="tool_result"&&c.has(m.tool_use_id));l.content=[...d,...l.content.filter(m=>!d.includes(m)).map(m=>m.type==="tool_result"?{type:"text",text:`[Earlier tool result] ${typeof m.content=="string"?m.content:JSON.stringify(m.content)}`}:m)]}}r.length===0&&r.push({role:"user",content:"Hello"});let s={model:t,max_tokens:Number(e?.max_tokens)>0?Number(e.max_tokens):4096,messages:r,stream:!!e?.stream};if(n.length>0&&(s.system=n.join(`

`)),typeof e?.temperature=="number"&&(s.temperature=e.temperature),e?.reasoning_effort){let a=String(e.reasoning_effort).toLowerCase();s.output_config={effort:{minimal:"low",xhigh:"max"}[a]||a}}let i=Y(e?.tools).filter(a=>a?.function?.name);if(i.length){s.tools=i.map(({function:l})=>({name:l.name,...l.description?{description:l.description}:{},input_schema:l.parameters||cr}));let a=e.tool_choice;typeof a=="string"&&["auto","required","none"].includes(a)?s.tool_choice={type:a==="required"?"any":a}:a?.function?.name&&(s.tool_choice={type:"tool",name:a.function.name})}return sr(s,o)}function Us(e,t){let o=Array.isArray(e?.content)?e.content:[],n=[],r=[];for(let a of o)a&&(a.type==="text"&&typeof a.text=="string"&&a.text?n.push(a.text):a.type==="thinking"&&typeof a.thinking=="string"&&r.push(a.thinking));let s={role:"assistant",content:n.join(`
`)};r.length>0&&(s.reasoning_content=r.join(`
`));let i=o.filter(a=>a?.type==="tool_use"&&a.name&&Ze(a.input)).map(a=>Ot(a.id,a.name,a.input));return i.length&&(s.tool_calls=i,s.content||(s.content=null)),{id:e?.id?String(e.id).replace(/^msg_/,"chatcmpl-"):`chatcmpl-${He.randomBytes(8).toString("hex")}`,object:"chat.completion",created:Math.floor(Date.now()/1e3),model:t||e?.model||"external-model",choices:[{index:0,message:s,finish_reason:i.length?"tool_calls":e?.stop_reason==="max_tokens"?"length":"stop"}],usage:et(e?.usage)}}function ao(e,t){let o=Array.isArray(e?.choices)?e.choices[0]:null,n=o?.message||{},r=[];n.reasoning_content&&r.push({type:"thinking",thinking:String(n.reasoning_content)}),n.content&&r.push({type:"text",text:n.content});for(let i of Y(n.tool_calls)){let a=Ze(i?.function?.arguments);a&&i.function.name&&r.push({type:"tool_use",id:i.id,name:i.function.name,input:a})}let s=et(e?.usage);return r.length||r.push({type:"text",text:""}),{id:`msg_${He.randomBytes(10).toString("hex")}`,type:"message",role:"assistant",model:t||e?.model||"external-model",content:r,stop_reason:r.some(i=>i.type==="tool_use")?"tool_use":o?.finish_reason==="length"?"max_tokens":"end_turn",stop_sequence:null,usage:{input_tokens:s.input_tokens??Math.max(0,s.prompt_tokens-s.cached_tokens),output_tokens:s.completion_tokens,cache_read_input_tokens:s.cached_tokens,...s.cache_creation_input_tokens!==void 0?{cache_creation_input_tokens:s.cache_creation_input_tokens}:{}}}}function io(e,t){let o=`resp_${He.randomBytes(10).toString("hex")}`,n=`msg_${He.randomBytes(10).toString("hex")}`,s=(Array.isArray(e?.choices)?e.choices[0]:null)?.message||{},i=typeof s.content=="string"?s.content:"",{prompt_tokens:a,completion_tokens:l,cached_tokens:c,total_tokens:d}=et(e?.usage),m=Y(s.tool_calls).map(y=>({id:`fc_${He.randomUUID().replace(/-/g,"")}`,type:"function_call",status:"completed",call_id:y.id,name:y.function?.name,arguments:y.function?.arguments}));return{id:o,object:"response",created_at:Math.floor(Date.now()/1e3),status:"completed",model:t||e?.model||"external-model",output:[...i||!m.length?[{id:n,type:"message",status:"completed",role:"assistant",content:[{type:"output_text",text:i,annotations:[]}]}]:[],...m],output_text:i,usage:{input_tokens:a,output_tokens:l,total_tokens:d,input_tokens_details:{cached_tokens:c}}}}async function hr(e,t=2e4){let o=Jo(e),n=fr(e),r=Mt(e.baseUrl,n?"/v1/models?capability=chat&model_format=bare":"/v1/models"),s=Mt(e.baseUrl,"/v1beta/models"),[i,a]=await Promise.all([no(r,{method:"GET",headers:o,timeoutMs:t}).catch(l=>({status:0,data:null,error:l.message})),n?Promise.resolve({status:0,data:null}):no(s,{method:"GET",headers:o,timeoutMs:8e3}).catch(()=>({status:0,data:null}))]);if((i.status<200||i.status>=300)&&(a.status<200||a.status>=300)){let l=i.data?.error?.message||i.error||i.rawText?.slice(0,200)||`HTTP ${i.status}`,c=e.apiKey?String(l).split(e.apiKey).join("[redacted]"):l;throw new Error(`Failed to fetch models from ${e.name||e.baseUrl}: ${c}`)}return{status:i.status||a.status||200,models:Mn(i.data,a.data,e)}}async function Ce(e,{model:t,providerId:o="",messages:n=null,prompt:r="",system:s="",effort:i="",maxTokens:a=4096,temperature:l=void 0,timeoutMs:c=9e4,tools:d=[],toolChoice:m,skipCache:y=!1,onDelta:g,onProviderEvent:p,onToolDelta:u,signal:f}={}){let{modelId:x,provider:v,effort:_}=pt(e,t,o),S=[];s&&S.push({role:"system",content:String(s)}),Array.isArray(n)&&n.length>0?S.push(...n):S.push({role:"user",content:String(r||"")});let b={model:x,messages:S,max_tokens:Number(a)>0?Number(a):4096};g&&(b.stream=!0),typeof l=="number"&&(b.temperature=l),(i||_)&&(b.reasoning_effort=String(i||_).toLowerCase()),d.length&&(b.tools=d,m&&(b.tool_choice=m));let I=Ns(v),k=Date.now(),w={max:"xhigh",xhigh:"high"},A=async(L=b.reasoning_effort,h=!0)=>{let M=Mt(v.baseUrl,"/v1/chat/completions"),R={...b};L?R.reasoning_effort=L:delete R.reasoning_effort,g&&h&&(R.stream_options={include_usage:!0});let C=await no(M,{method:"POST",headers:Jo(v,{"Content-Type":"application/json",...g?{Accept:"text/event-stream, application/json"}:{}}),body:R,timeoutMs:c,signal:f,onEvent:g&&ir("openai",g,p,u)}).catch(()=>({status:502,data:null,transportFailed:!0}));if(C.status===400){let F=String(C.data?.error?.message||C.rawText||"");if(R.stream_options&&/stream_options|include_usage/i.test(F))return A(L,!1);if(L){let K=w[String(L).toLowerCase()]||"";return A(K,h)}}return{res:C,protocolUsed:"openai"}},P=async()=>{let L=Mt(v.baseUrl,"/v1/messages"),h=e.routing?.promptCacheControl!==!1&&!y,M=$s(b,x,{enabled:e.routing?.promptCacheControl!==!1,skipCache:y});return{res:await no(L,{method:"POST",headers:Jo(v,{"Content-Type":"application/json","anthropic-version":"2023-06-01",...h?{"anthropic-beta":"prompt-caching-2024-07-31"}:{},...g?{Accept:"text/event-stream, application/json"}:{}}),body:M,timeoutMs:c,signal:f,onEvent:g&&ir("anthropic",g,p,u)}).catch(C=>({status:502,data:null,transportFailed:!0,truncatedStream:C.code==="AMP_TRUNCATED_MESSAGES_STREAM"})),protocolUsed:"anthropic"}},T;I==="anthropic"?(T=await P(),(T.res.status===404||T.res.status===405||T.res.status===501)&&v.protocol==="auto"&&(T=await A())):(T=await A(),(T.res.status===404||T.res.status===405||T.res.status===501)&&v.protocol==="auto"&&(T=await P()));let $=Date.now()-k,{res:j,protocolUsed:W}=T,H=j.status>=200&&j.status<300,D=j.data,G=L=>!!(L&&typeof L=="object"&&!Array.isArray(L)),O=G(D)&&!D.error&&(W==="anthropic"?Array.isArray(D.content)&&D.content.length&&D.content.every(L=>G(L)&&typeof L.type=="string"&&(L.type!=="text"||typeof L.text=="string")&&(L.type!=="tool_use"||typeof L.id=="string"&&L.id.length>0&&typeof L.name=="string"&&L.name.length>0&&G(L.input))):Array.isArray(D.choices)&&D.choices.length&&D.choices.every(L=>{let h=G(L?.message)?L.message:null;if(!h)return!1;let M=h.tool_calls;return M!=null&&(!Array.isArray(M)||!M.every(R=>G(R)&&typeof R.function?.name=="string"&&R.function.name.length>0&&typeof R.function?.arguments=="string"))?!1:typeof h.content=="string"&&h.content.length>0||Array.isArray(M)&&M.length>0||typeof h.reasoning_content=="string"&&h.reasoning_content.length>0||typeof h.refusal=="string"&&h.refusal.length>0||(h.content===null||h.content==="")&&L.finish_reason==="content_filter"}));if(H&&O){v.protocol==="auto"&&zo.set(v.baseUrl.toLowerCase(),W);let L=W==="anthropic"?Us(j.data,x):{...j.data,usage:et(j.data.usage)},M=(Array.isArray(L.choices)?L.choices[0]:null)?.message||{},R=typeof M.content=="string"?M.content.trim():"",C=String(M.reasoning_content||M.reasoning||"").trim();return{ok:!0,status:j.status,model:x,providerId:v.id,providerName:v.name,protocol:W,latencyMs:$,text:R,thinking:C,chatCompletion:L,usage:{input_tokens:Number(L.usage?.prompt_tokens)||0,output_tokens:Number(L.usage?.completion_tokens)||0,cached_tokens:L.usage.cached_tokens,total_tokens:L.usage.total_tokens}}}let E=H?"Provider returned an invalid success response.":j.truncatedStream?"Truncated Anthropic stream: missing message_stop or stop reason.":j.transportFailed?"Provider request failed.":j.data?.error?.message||(typeof j.data?.error=="string"?j.data.error:"")||j.rawText?.slice(0,400)||`Upstream returned HTTP ${j.status}`,B=L=>e.providers.reduce((h,M)=>M?.apiKey?h.split(M.apiKey).join("[redacted]"):h,String(L));return{ok:!1,status:H?502:j.status||502,model:x,providerId:v.id,providerName:v.name,protocol:W,latencyMs:$,error:B(E),...j.truncatedStream?{truncatedStream:!0}:{}}}async function vt({timeoutMs:e=750,fetchImpl:t=globalThis.fetch}={}){return Promise.all(Qo.map(async o=>{try{let n=await t(`${o.baseUrl}/models`,{signal:AbortSignal.timeout(e),redirect:"error",headers:{Accept:"application/json"}});if(n.status===401||n.status===403)return await n.body?.cancel(),{...o,detected:!0,requiresAuth:!0,status:n.status};if(n.ok){let r=await n.json();if(Array.isArray(r?.data)||Array.isArray(r?.models))return{...o,detected:!0,requiresAuth:!1,status:n.status}}else await n.body?.cancel();return{...o,detected:!1,status:n.status}}catch{return{...o,detected:!1,status:0}}}))}async function bt(e,t,{providerId:o="",timeoutMs:n=25e3}={}){let r="amp_echo",s="amp-tool-check",i=[so(r,"Echo a supplied diagnostic string.",{type:"object",properties:{value:{type:"string"}},required:["value"],additionalProperties:!1})];try{let a=await Ce(e,{model:t,providerId:o,timeoutMs:n,maxTokens:256,skipCache:!0,tools:i,prompt:`Call ${r} with value "${s}". Do not answer with text.`}),l=Y(a.chatCompletion?.choices?.[0]?.message?.tool_calls),c=a.ok&&l.some(d=>d?.type==="function"&&typeof d.id=="string"&&d.id&&d.function?.name===r&&Ze(d.function.arguments)?.value===s);return{ok:!!c,supported:!!c,model:a.model,providerId:a.providerId,protocol:a.protocol,status:a.status,latencyMs:a.latencyMs,...c?{}:{error:a.ok?"Model did not return the expected JSON tool call.":a.error}}}catch{return{ok:!1,supported:!1,error:"Tool probe could not reach a configured model."}}}var zo,Y,cr,Qo,tt=ne(()=>{So();he();Vo();to();zo=new Map;Y=e=>Array.isArray(e)?e:[],cr={type:"object",properties:{}};Qo=[{id:"ollama",name:"Ollama",port:11434},{id:"lm-studio",name:"LM Studio",port:1234},{id:"vllm",name:"vLLM",port:8e3},{id:"llama-cpp",name:"llama.cpp",port:8080},{id:"cliproxyapi",name:"CLIProxyAPI (CPA)",port:8317},{id:"litellm",name:"LiteLLM Proxy",port:4e3}].map(e=>({...e,baseUrl:`http://127.0.0.1:${e.port}/v1`,protocol:"openai"}))});import Sr from"node:https";import{pipeline as Bs}from"node:stream/promises";import{brotliDecompressSync as Ds,gunzipSync as Gs,inflateSync as js}from"node:zlib";function vr(e,t){let o={maxOutputLength:kr};switch(String(t||"").trim().toLowerCase()){case"gzip":return Gs(e,o);case"br":return Ds(e,o);case"deflate":return js(e,o);case"":case"identity":return e;default:throw new Error("Unsupported content encoding")}}function*en(e,t=0){if(re(e)){if(t>Er)throw Object.assign(new Error("Generation envelope is too deeply nested"),{status:400});yield e;for(let o of _r)yield*en(e[o],t+1)}}function qs(e,t){let o=!1;for(let n of en(e))for(let r of[n,n?.cachedContent,n?.cached_content])for(let s of[...yr(r?.contents),r?.systemInstruction,r?.system_instruction])for(let i of yr(s?.parts))if(!(!re(i)||!Ws.some(a=>Object.hasOwn(i,a))))for(let a of["thoughtSignature","thought_signature"])ar(i[a])&&(Object.hasOwn(i,"functionCall")||Object.hasOwn(i,"function_call")?i[a]=eo:delete i[a],o=!0);if(o)return{body:Buffer.from(JSON.stringify(e)),modified:o,strippedEncoding:!!t}}function Se(e,t,o,n){return Object.hasOwn(e,t)||(e[t]=o),n(e[t])?e[t]:void 0}function tn(e){let t=ue(e),o=new Set(t.providers.filter(n=>n.enabled&&n.baseUrl).map(n=>n.id));return t.customModels.filter(n=>n.enabled&&o.has(n.providerId))}function Vs(e,t){let o=ue(t),n=tn(o),r=o.subModelPlacement||{},s=Object.keys(r).length>0,i=n.some(h=>h.placement==="hidden"),a=o.unifiedModelOrder&&o.unifiedModelOrder.length>0||typeof o.customModelsFirst=="boolean";if(!re(e)||!n.length&&!s&&!a)return e;let l=Se(e,"models",{},re);if(!l)return e;let c=s||a?ko(e):[],d=new Set(Object.values(l).map(h=>h?.model)),m=n.filter(h=>h.placement!=="hidden"),y=new Set(m.map(h=>`byom/${h.alias}`)),g=334,p=[],u=new Map,f=new Map;function x(h,M,R,C,F=h){if(Object.hasOwn(l,h))return h==="gemini-pro-orchestrator"&&re(l[h])&&(l[h].modelUrl=`gemini-api://http://127.0.0.1:${t?.gatewayPort||18349}/models/${F}`),!1;for(;g<=365&&d.has(`MODEL_PLACEHOLDER_M${g}`);)g++;if(g>365)return!1;let K=M.reasoningType!=="none",Z=M.supportsImages!==!1||!!t?.routing?.multimodalModel;return l[h]={model:`MODEL_PLACEHOLDER_M${g++}`,displayName:R,modelUrl:`gemini-api://http://127.0.0.1:${t?.gatewayPort||18349}/models/${F}`,maxTokens:M.autoCompactLimit>0?Math.min(M.contextWindow,M.autoCompactLimit):M.contextWindow,maxOutputTokens:M.maxOutputTokens,recommended:h!=="gemini-pro-orchestrator",supportsThinking:K,supportsThoughtCirculation:K,supportsImages:Z,supportedMimeTypes:{"text/plain":!0,...Z?{"image/png":!0,"image/jpeg":!0,"image/webp":!0,"image/gif":!0}:{}},apiProvider:"API_PROVIDER_GOOGLE_GEMINI",modelProvider:"MODEL_PROVIDER_GOOGLE",toolFormatterType:"TOOL_FORMATTER_TYPE_NONE",quotaInfo:{remainingFraction:1},...K?{thinkingLevel:Zo[C]||Zo.high}:{}},p.push(h),h!=="gemini-pro-orchestrator"&&(u.has(M.id)||u.set(M.id,[]),u.get(M.id).push(h),f.set(h,M.placement||"main")),!0}for(let h of m){let M=`byom/${h.alias}`,R=h.reasoningType!=="none"?[...new Set(h.effortLevels.length?h.effortLevels:[h.defaultEffort])].filter(C=>Object.hasOwn(Zo,C)).sort((C,F)=>br[C]-br[F]):[];if(R.length>1&&!Object.hasOwn(l,M)){let C=[],F=!1;for(let K of R){let Z=`${M}-${K}`,me=K==="xhigh"?"Extra High":K[0].toUpperCase()+K.slice(1),Pe=Object.hasOwn(l,Z);!y.has(Z)&&(x(Z,h,`${h.name} (${me})`,K)||Pe)&&(F=!0,C.push({thinkingSuffix:K,thinkingDisplayName:me}),Pe&&(u.has(h.id)||u.set(h.id,[]),u.get(h.id).includes(Z)||u.get(h.id).push(Z),f.set(Z,h.placement||"main")))}if(C.length){let K=Se(e,"groupedModels",{},re);if(K&&!Object.hasOwn(K,M)){let Z=C.find(me=>me.thinkingSuffix===h.defaultEffort)?.thinkingSuffix||C[0].thinkingSuffix;K[M]={displayName:h.name,defaultThinkingSuffix:Z,supportedThinkingLevels:C}}}else F||x(M,h,h.name,h.defaultEffort)}else{let C=Object.hasOwn(l,M);x(M,h,h.name,h.defaultEffort),C&&(u.has(h.id)||u.set(h.id,[]),u.get(h.id).includes(M)||u.get(h.id).push(M),f.set(M,h.placement||"main"))}}let v=m.find(h=>h.roles.includes("orchestrator"));if(t?.routing?.unlockOrchestrator&&v&&x("gemini-pro-orchestrator",v,"Orchestrator",v.defaultEffort,`byom/${v.alias}`),!s&&!i&&!a){if(p.length){let h=Se(e,"agentModelSorts",[],Array.isArray);if(!h)return e;let M=h.find(K=>re(K)&&/^recommended$/i.test(K.displayName));M||h.push(M={displayName:"Recommended"});let R=Se(M,"groups",[],Array.isArray);if(!R)return e;let C=R.find(re);C||R.push(C={displayName:"Models"});let F=Se(C,"modelIds",[],Array.isArray);F&&(C.modelIds=[...new Set([...F,...p])])}return e}let _=new Set,S=new Map,b=new Map;for(let h of c){let R=(r[h.id]||h.defaultPlacement||"main")==="hidden"?"hidden":"main";b.set(h.id,R);for(let C of[h.id,...h.memberKeys||[]])S.set(C,h.id),R==="hidden"&&_.add(C);if(R==="hidden"&&(r[h.id]==="hidden"||h.defaultPlacement==="main")){for(let C of h.memberKeys||[])delete l[C];re(e.groupedModels)&&delete e.groupedModels[h.id]}}let I=Se(e,"agentModelSorts",[],Array.isArray);if(!I)return e;let k=I.find(h=>re(h)&&/^recommended$/i.test(h.displayName));k||I.push(k={displayName:"Recommended"});let w=Se(k,"groups",[],Array.isArray);if(!w)return e;let A=w.find(re);A||w.push(A={displayName:"Models"});let P=w.findIndex((h,M)=>M>0&&re(h)&&/^more models$/i.test(h.displayName||"")),T=[...Array.isArray(A.modelIds)?A.modelIds:[],...P>=0&&Array.isArray(w[P].modelIds)?w[P].modelIds:[]].filter(h=>!_.has(h)),$=[];for(let h of c){if(b.get(h.id)!=="main")continue;let M=re(e.groupedModels)&&Object.hasOwn(e.groupedModels,h.id)?`${h.id}-${e.groupedModels[h.id]?.defaultThinkingSuffix||h.effortLevels?.[0]||"high"}`:h.memberKeys?.[0]||h.id;Object.hasOwn(l,M)?$.push(M):h.memberKeys?.[0]&&Object.hasOwn(l,h.memberKeys[0])&&$.push(h.memberKeys[0])}let j=[...new Set([...T,...$,...p.filter(h=>h!=="gemini-pro-orchestrator")])],W=o.customModelsFirst===!0,H=o.unifiedModelOrder||[],D=new Map(H.map((h,M)=>[h,M])),G=h=>{if(S.has(h))return S.get(h);for(let[M,R]of u.entries())if(R.includes(h))return M;return h},O=h=>/^byom\//i.test(h)||f.has(h),E=h=>{if(f.has(h))return f.get(h);let M=S.get(h);return M&&b.has(M)?b.get(M):"main"},L=(h=>h.slice().sort((M,R)=>{let C=G(M),F=G(R),K=D.has(C)?D.get(C):99999,Z=D.has(F)?D.get(F):99999;if(K!==Z)return K-Z;let me=O(M),Pe=O(R);return me!==Pe&&typeof o.customModelsFirst=="boolean"?W?me?-1:1:me?1:-1:0}))(j.filter(h=>E(h)!=="hidden"));return p.includes("gemini-pro-orchestrator")&&!L.includes("gemini-pro-orchestrator")&&L.push("gemini-pro-orchestrator"),A.modelIds=L,P>=0&&w.splice(P,1),e}function Cr(e,t,o){let n="orchestrator-model-roles",r=e.find(l=>l?.name===n),s={};if(r&&Object.hasOwn(r,"stringValue")){if(typeof r.stringValue!="string")return;try{s=JSON.parse(r.stringValue)}catch{return e}if(!re(s))return e}else if(r&&Object.keys(r).some(l=>/Value$/.test(l)))return;let i=JSON.stringify(s);for(let l of["orchestrator","executor"]){let c=Se(s,`${l}s`,[],Array.isArray);if(!c)continue;let d=o.filter(m=>m.roles.includes(l)).map(m=>`byom/${m.alias}`);s[`${l}s`]=[...new Set(t?.routing?.unlockOrchestrator?[...d,...c]:[...c,...d])]}let a=JSON.stringify(s);r?i!==a&&(r.stringValue=a):e.push({name:n,stringValue:a})}function zs(e,t){let o=tn(t).filter(n=>n.roles.length);if(re(e)&&o.length){let n=Se(e,"flags",[],Array.isArray);n&&Cr(n,t,o)}return e}function Js(e,t){let o=tn(t).filter(n=>n.roles.length);if(re(e)&&o.length){let n=Se(e,"experimentConfig",{},re),r=n&&Se(n,"experimentFlags",[],Array.isArray);r&&Cr(r,t,o)}return e}function Rt(e,t=[]){let o=new Set(["host","connection","keep-alive","transfer-encoding","te","trailer","upgrade","proxy-authorization","proxy-authenticate",...String(e.connection||"").toLowerCase().split(/\s*,\s*/),...t]);return Object.fromEntries(Object.entries(e).filter(([n,r])=>r!==void 0&&!o.has(n)))}async function Ut(e,t=kr){let o=[],n=0;for await(let r of e.iterator({destroyOnReturn:!1})){if(n+=r.length,n>t)throw e.resume(),Object.assign(new Error("Payload too large"),{status:413});o.push(r)}return Buffer.concat(o)}function Ys(e,t,o){return new Promise((n,r)=>{let s=Sr.request(e,t,n);s.on("error",r),s.setTimeout(9e4,()=>s.destroy(new Error("Upstream timed out"))),s.end(o)})}function ot(e,t,o){e.writeHead(t,{"Content-Type":"application/json; charset=utf-8"}),e.end(JSON.stringify(o))}function wr(e){let t=typeof e=="string"?Pt(e):"";if(!t||!/^[\w.@-]+(?:\/[\w.@-]+)*$/.test(t)||/^(?:models|byom)$/i.test(t)||/^models\//i.test(t))throw Object.assign(new Error("Invalid generation model"),{status:422});return t}function Xs(e){let t=/"(?:\\[\s\S]|[^"\\])*"|[{}\[\],]/g,o=[],n=!0;for(let r;r=t.exec(e);){let[s]=r;if(s==="{"||s==="[")o.push(n&&s==="{"&&o.length<=Er?new Set:null),n=!1;else if(s==="}"||s==="]")o.pop(),n=!1;else if(s===",")n=!1;else if(o.at(-1)){let i=t.lastIndex;for(;/\s/.test(e[i]||"");)i++;if(e[i]!==":")continue;let a=JSON.parse(s);if(n=_r.includes(a),a!=="model"&&!n)continue;let l=o.at(-1);if(l.has(a))throw Object.assign(new Error("Duplicate generation routing field"),{status:422});l.add(a)}}}function Qs(e,t){if(!re(t))throw Object.assign(new Error("Expected a JSON request object"),{status:400});let o=[];for(let i of en(t))Object.hasOwn(i,"model")&&o.push(wr(i.model));if(o.some(i=>i!==o[0]))throw Object.assign(new Error("Conflicting generation models in request body"),{status:400});let n=t;for(;;){let i=Ar.filter(l=>Object.hasOwn(n,l));if(!i.length)break;let a=n[i[0]];if(i.length>1||!re(a)||Hs.some(l=>Object.hasOwn(n,l)))throw Object.assign(new Error("Ambiguous generation envelope"),{status:422});n=a}let r=e.match(/^\/v1(?:internal|alpha|beta|main)\/models\/(.+):[^/:]+$/)?.[1];if(!r&&!/^\/v1(?:internal|alpha|beta|main):[^/:]+$/.test(e))throw Object.assign(new Error("Invalid generation path"),{status:422});let s=[...r?[wr(r)]:[],...o];if(!s[0]||s.some(i=>i!==s[0]))throw Object.assign(new Error("Missing or conflicting generation model"),{status:422});return{input:n,model:s[0]}}function Mr(e){let t=o=>{let n=String(o).trim().replace(/^bearer\s+/i,"");return/^amp-local$/i.test(n)||Ct(n)};for(let o of Object.keys(e))(o.startsWith("x-amp-")||String(e[o]).split(",").some(t))&&delete e[o];if(e.cookie){let o=e.cookie.split(";").map(n=>n.trim()).filter(n=>{let r=n.indexOf("="),s=n.slice(0,r).trim().toLowerCase(),i=n.slice(r+1).trim().replace(/^"|"$/g,"");try{i=decodeURIComponent(i)}catch{}return r>0&&s!==Kt&&!/^amp[-_]/.test(s)&&!t(i)});o.length?e.cookie=o.join("; "):delete e.cookie}}function Pr(e){if(!e.search)return"";let t=e.search.slice(1).split("&").filter(Boolean).filter(o=>{let n=new URLSearchParams(o),[r="",s=""]=[...n.entries()][0]||[];if(/^(?:token$|(?:x[-_])?amp[-_])/i.test(r))return!1;let i=String(s).trim();return!(/^(?:key|api[_-]?key)$/i.test(r)&&(/^amp-local$/i.test(i)||Ct(i)))}).join("&");return t?`?${t}`:""}function xr(e,t){return new Promise((o,n)=>{let r=Sr.request(e,t);r.once("upgrade",(s,i,a)=>o({upgraded:!0,res:s,socket:i,head:a})),r.once("response",s=>o({upgraded:!1,res:s})),r.once("error",n),r.setTimeout(3e4,()=>r.destroy(new Error("Upstream WebSocket handshake timed out"))),r.end()})}async function Ir(e,t,o,{cloudCodeUpstreams:n=Nt,aiCodeUpstreams:r=lo,geminiApiUpstreams:s=$t,upgradeTransport:i=xr,onDiagnostic:a}={}){let l=Date.now(),c;try{c=new URL(e.url||"/","http://127.0.0.1")}catch{t.end(`HTTP/1.1 400 Bad Request\r
Connection: close\r
\r
`);return}let d=c.pathname,m=Pr(c),y=Rt(e.headers,["content-length","origin"]);Mr(y),y.connection="Upgrade",y.upgrade=e.headers.upgrade||"websocket";let p=/^\/ws\/google\.ai\.generativelanguage\./.test(d)||wt(d)?[{list:s,allowed:$t}]:uo(d)?[{list:r,allowed:lo},{list:n,allowed:Nt}]:[{list:n,allowed:Nt},{list:s,allowed:$t}],u=[];for(let _ of p){let S=Array.isArray(_.list)?_.list:[_.list];for(let b of S)u.push({base:b,allowed:_.allowed})}let f=502,x="Upstream WebSocket unavailable";for(let _=0;_<u.length;_++){let{base:S,allowed:b}=u[_],I;try{I=new URL(S)}catch{continue}if(!(i===xr&&!b.includes(I.origin)||I.username||I.password||I.pathname!=="/"||I.search||I.hash)){I.pathname=d,I.search=m;try{let w=await i(I,{method:e.method||"GET",headers:y});if(w.upgraded){let{res:T,socket:$,head:j}=w,W=T.statusMessage||"Switching Protocols",H=[`HTTP/1.1 ${T.statusCode||101} ${W}`],D=Array.isArray(T.rawHeaders)?T.rawHeaders:[];if(D.length)for(let O=0;O<D.length;O+=2){let E=String(D[O]||""),B=String(D[O+1]??"");!E||/[\r\n]/.test(E)||/[\r\n]/.test(B)||H.push(`${E}: ${B}`)}else for(let[O,E]of Object.entries(T.headers||{})){if(E===void 0||/[\r\n]/.test(O))continue;let B=Array.isArray(E)?E:[E];for(let L of B)/[\r\n]/.test(String(L))||H.push(`${O}: ${L}`)}H.push("",""),t.setNoDelay?.(!0),$.setNoDelay?.(!0),t.write(H.join(`\r
`)),o&&o.length&&$.write(o),j&&j.length&&t.write(j),$.pipe(t),t.pipe($);let G=()=>{$.destroyed||$.destroy(),t.destroyed||t.destroy()};$.on("error",G),t.on("error",G),$.on("close",G),t.on("close",G),a?.({kind:"ws-upgrade",method:e.method||"GET",path:d,upstream:I.host,status:101,latencyMs:Date.now()-l});return}let A=w.res;f=A?.statusCode||502;let P=Buffer.alloc(0);try{P=await Ut(A,64*1024)}catch{}if(x=P.toString("utf8").slice(0,512)||`Upstream returned HTTP ${f}`,A?.destroy?.(),(f===404||f>=500)&&_+1<u.length)continue;break}catch(w){f=502,x=w?.message||"WebSocket upstream connection failed"}}}a?.({kind:"ws-upgrade-error",method:e.method||"GET",path:d,status:f,detail:x.slice(0,200),latencyMs:Date.now()-l});let v=JSON.stringify({error:{code:f,message:x}});t.destroyed||t.end(`HTTP/1.1 ${f} WebSocket Upgrade Failed\r
Content-Type: application/json; charset=utf-8\r
Content-Length: ${Buffer.byteLength(v)}\r
Connection: close\r
\r
`+v)}async function on(e,t,{cfg:o,cloudCodeUpstreams:n=Nt,aiCodeUpstreams:r=lo,geminiApiUpstreams:s=$t,handleByom:i,transport:a=Ys,onDiagnostic:l}={}){let c=new URL(e.url,"http://127.0.0.1"),d=c.pathname,m;try{m=decodeURIComponent(d)}catch{return ot(t,400,{error:{message:"Invalid request path"}})}let y=m.match(Fs)?.[1],g={"/v1internal:fetchAvailableModels":Vs,"/v1internal:listExperiments":zs,"/v1alpha:fetchConfig":Js}[d],p=new AbortController,u=()=>p.abort();t.once("close",u);let f;try{let x=await Ut(e),v=Rt(e.headers,["content-length"]);if(Mr(v),y){if(e.method!=="POST")return ot(t,400,{error:{message:"Generation requires POST"}});let A,P;try{P=Ks.decode(vr(x,e.headers["content-encoding"])),A=JSON.parse(P)}catch(W){return ot(t,W.code==="ERR_BUFFER_TOO_LARGE"?413:400,{error:{message:"Invalid generation body"}})}Xs(P);let{input:T,model:$}=Qs(m,A);if(/^byom\//i.test($))return typeof i!="function"?ot(t,503,{error:{message:"BYOM handler unavailable"}}):await i(T,$,y);e.headers["content-encoding"]&&(v["content-encoding"]=e.headers["content-encoding"]);let j=qs(A,v["content-encoding"]);if(j){x=j.body,j.strippedEncoding&&delete v["content-encoding"];for(let W of["content-md5","digest","content-digest"])delete v[W]}}g&&(v["accept-encoding"]="identity"),(x.length||e.headers["content-length"]!==void 0)&&(v["content-length"]=x.length);let _=co(d),S=!_&&wt(d),b=_?n:S?s:r,I=_?Nt:S?$t:lo,k=g&&["GET","POST"].includes(e.method),w=Array.isArray(b)?b:[b];for(let A of k?w:w.slice(0,1)){let P=new URL(A);if(!I.includes(P.origin)||P.username||P.password||P.pathname!=="/"||P.search||P.hash)return ot(t,502,{error:{message:"CloudCode upstream origin is not allowed"}});P.pathname=d,P.search=Pr(c);try{let T=await a(P,{method:e.method,headers:v,signal:p.signal},x);if(f?.destroy(),f=T,!k||!([401,403,404].includes(T.statusCode)||T.statusCode>=500))break}catch{if(p.signal.aborted)return}}if(!f)return l?.({kind:"http-proxy-error",method:e.method,path:d,status:502,detail:"Upstream unavailable"}),ot(t,502,{error:{message:"CloudCode upstream unavailable"}});if(f.statusCode>=400&&l?.({kind:"http-proxy-status",method:e.method,path:d,status:f.statusCode}),g&&f.statusCode===200){let A=await Ut(f),P;try{let T=JSON.parse(vr(A,f.headers["content-encoding"]).toString("utf8"));d==="/v1internal:fetchAvailableModels"&&o?._recordLiveSub!==!1&&Nn(T,o?._configPath);let $=JSON.stringify(T);g(T,{...o,gatewayPort:t.socket?.localPort||o?.gatewayPort});let j=JSON.stringify(T);j!==$&&(P=Buffer.from(j))}catch{}return P?(t.writeHead(200,{...Rt(f.headers,["content-encoding","content-length","content-md5","digest","content-digest","etag"]),"content-type":"application/json; charset=utf-8","content-length":P.length}),t.end(P)):(t.writeHead(200,Rt(f.headers)),t.end(A))}t.writeHead(f.statusCode,Rt(f.headers)),await Bs(f,t)}catch(x){if(!t.headersSent&&!t.destroyed){let v=[400,413,422].includes(x.status)?x.status:502;ot(t,v,{error:{message:v===502?"CloudCode proxy request failed":x.message}})}else t.writableEnded||t.destroy()}finally{t.off("close",u),f&&!f.complete&&f.destroy(),t.destroyed&&!t.writableEnded&&p.abort()}}var Nt,lo,$t,kr,Fs,Ks,re,yr,Ar,_r,Er,Hs,Ws,co,wt,uo,Zo,br,Lr=ne(()=>{he();to();lt();Nt=["https://daily-cloudcode-pa.googleapis.com","https://cloudcode-pa.googleapis.com"],lo=["https://aicode.googleapis.com"],$t=["https://generativelanguage.googleapis.com"],kr=32*1024*1024,Fs=/:(generateContent|streamGenerateContent|countTokens)\/*$/,Ks=new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0}),re=e=>e&&typeof e=="object"&&!Array.isArray(e),yr=e=>Array.isArray(e)?e:[],Ar=["request","generateContentRequest","generate_content_request","body","payload"],_r=[...Ar,"generationConfig","generation_config"],Er=6,Hs=["contents","systemInstruction","system_instruction","cachedContent","cached_content","generationConfig","generation_config","tools","toolConfig","tool_config"],Ws=["text","functionCall","function_call","functionResponse","function_response","inlineData","inline_data","fileData","file_data","executableCode","executable_code","codeExecutionResult","code_execution_result"],co=e=>/^\/(?:v1internal[:/]|exa\.|google\.internal\.cloud\.code)/.test(e),wt=e=>/^\/(?:(?:upload\/)?v1(?:alpha|beta)\/(?:auth_tokens|models|files|cachedContents|corpora|tunedModels)(?:\/|:|$)|\$rpc\/google\.ai\.generativelanguage\.|ws\/google\.ai\.generativelanguage\.)/.test(e),uo=e=>!wt(e)&&/^\/(?:v1alpha[:/]|v1beta:|v1main[:/])/.test(e);Zo={minimal:1,low:1,medium:2,high:3,xhigh:4,max:4},br={minimal:0,low:1,medium:2,high:3,xhigh:4,max:5}});import{randomUUID as Tr}from"node:crypto";import{once as Zs}from"node:events";function Or(e,t,o,n){let r=Tr().replace(/-/g,""),s={chat:`chatcmpl-${r}`,responses:`resp_${r}`,messages:`msg_${r}`}[t],i=`msg_${r}`,a=Math.floor(Date.now()/1e3),l={id:s,object:"chat.completion.chunk",created:a,model:o},c={id:s,object:"response",created_at:a,model:o},d={id:i,type:"message",status:"in_progress",role:"assistant",content:[]},m={type:"output_text",text:"",annotations:[]},y=new Set,g=new Map,p=0,u,f="",x=!1,v,_=!1,S=!1,b=!1,I,k=0,w,A=async(O,E)=>{if(e.destroyed||n.aborted)throw new Error("Client disconnected.");e.headersSent||e.writeHead(200,{"Content-Type":"text/event-stream; charset=utf-8","Cache-Control":"no-cache, no-transform"});let B=O==="[DONE]"?O:JSON.stringify(O);e.write(`${E?`event: ${E}
`:""}data: ${B}

`)||await Zs(e,"drain",{signal:n})},P=(O,E)=>A({type:O,...t==="responses"?{sequence_number:k++}:{},...E},O),T=(O,E,B=null)=>A({...l,choices:[{index:O,delta:E,finish_reason:B}]});async function $(O){if(!_){if(_=!0,t==="responses"){let E={...c,status:"in_progress",output:[],usage:null};await P("response.created",{response:E}),await P("response.in_progress",{response:E})}else if(t==="messages"){let E=et(O);await P("message_start",{message:{id:s,type:"message",role:"assistant",model:o,content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:E.input_tokens??Math.max(0,E.prompt_tokens-E.cached_tokens),output_tokens:0,cache_read_input_tokens:E.cached_tokens,...E.cache_creation_input_tokens!==void 0?{cache_creation_input_tokens:E.cache_creation_input_tokens}:{}}}})}}}async function j({index:O,text:E,usage:B}){if(t==="chat"){y.has(O)||await T(O,{role:"assistant"}),y.add(O),E&&await T(O,{content:E});return}I??=O,O===I&&(await $(B),!(t==="messages"&&v)&&(S||(S=!0,u=p++,t==="messages"?await P("content_block_start",{index:u,content_block:{type:"text",text:""}}):(await P("response.output_item.added",{output_index:u,item:d}),await P("response.content_part.added",{item_id:i,output_index:u,content_index:0,part:m}))),E&&(f+=E,t==="messages"?await P("content_block_delta",{index:u,delta:{type:"text_delta",text:E}}):await P("response.output_text.delta",{item_id:i,output_index:u,content_index:0,delta:E,logprobs:[]}))))}async function W({index:O,usage:E,id:B,name:L,arguments:h}){if(t==="chat"||!B||!L||(I??=O,O!==I||t==="messages"&&v&&v.callId!==B))return;await $(E);let M=g.get(B);M||(M={callId:B,id:`fc_${Tr().replace(/-/g,"")}`,index:p++,length:0},g.set(B,M),t==="messages"?(S&&!x&&(await P("content_block_stop",{index:u}),x=!0),v=M,await P("content_block_start",{index:M.index,content_block:{type:"tool_use",id:B,name:L,input:{}}})):await P("response.output_item.added",{output_index:M.index,item:{id:M.id,type:"function_call",status:"in_progress",call_id:B,name:L,arguments:""}}));let R=h.slice(M.length);R&&(M.length=h.length,t==="messages"?await P("content_block_delta",{index:M.index,delta:{type:"input_json_delta",partial_json:R}}):await P("response.function_call_arguments.delta",{item_id:M.id,output_index:M.index,delta:R}))}async function H(O){if(b)return t==="chat"&&await A("[DONE]"),t==="messages"&&await A(w,"message_stop"),e.end();if(t==="chat"){for(let[E,B]of O.choices.entries()){let L=B.index??E,{content:h,tool_calls:M,reasoning_content:R,refusal:C}=B.message;y.has(L)||await j({index:L,text:h}),R&&await T(L,{reasoning_content:R}),C&&await T(L,{refusal:C}),M?.length&&await T(L,{tool_calls:M.map((F,K)=>({index:K,...F}))}),await T(L,{},B.finish_reason||"stop")}await A({...l,choices:[],usage:O.usage}),await A("[DONE]")}else{let E=O.choices,B=E.find((h,M)=>(h.index??M)===I)||E[0],L={...O,choices:[B]};if(await $(O.usage),t==="messages"){let h=ao(L,o),M=h.content;S&&!x&&await P("content_block_stop",{index:u}),v&&await P("content_block_stop",{index:v.index});let R=M.flatMap(C=>{if(C.type==="tool_use"&&g.has(C.id))return[];if(C.type!=="text"||!S)return[C];let F=C.text.slice(f.length);return F?[{...C,text:F}]:[]});for(let C of R){let F=p++,[K,Z,me]=C.type==="tool_use"?["input","input_json_delta",JSON.stringify(C.input)]:C.type==="thinking"?["thinking","thinking_delta",C.thinking]:["text","text_delta",C.text];await P("content_block_start",{index:F,content_block:{...C,[K]:C.type==="tool_use"?{}:""}}),me&&await P("content_block_delta",{index:F,delta:{type:Z,[C.type==="tool_use"?"partial_json":K]:me}}),await P("content_block_stop",{index:F})}await P("message_delta",{delta:{stop_reason:h.stop_reason,stop_sequence:null},usage:h.usage}),await P("message_stop",{})}else{let h={...io(L,o),...c},M=[];for(let R of h.output){let C;if(R.type==="message"){R.id=i;let F=R.content[0];S||await j({index:B.index??0,text:F.text}),C=u;let K={item_id:i,output_index:C,content_index:0};await P("response.output_text.done",{...K,text:F.text,logprobs:[]}),await P("response.content_part.done",{...K,part:F})}else{let F=g.get(R.call_id);C=F?.index??p++,F?R.id=F.id:await P("response.output_item.added",{output_index:C,item:{...R,arguments:"",status:"in_progress"}});let K={item_id:R.id,output_index:C},Z=R.arguments?.slice(F?.length||0);Z&&await P("response.function_call_arguments.delta",{...K,delta:Z}),await P("response.function_call_arguments.done",{...K,arguments:R.arguments,name:R.name})}await P("response.output_item.done",{output_index:C,item:R}),M[C]=R}h.output=M.filter(Boolean),await P("response.completed",{response:h})}}e.end()}async function D(O,E){return t==="chat"&&O==="openai"&&(Array.isArray(E?.choices)||E?.usage)?(b=!0,await A(E)):t==="messages"&&O==="anthropic"&&/^(?:message_(?:start|delta|stop)|content_block_(?:start|delta|stop)|ping)$/.test(E?.type)&&(b=!0,E.type==="message_stop"?w=E:await A(E,E.type)),b}async function G(O){await P("error",{error:{type:"api_error",message:O}}),e.end()}return{delta:j,finish:H,providerEvent:D,toolDelta:W,failTruncatedMessages:G}}var Rr=ne(()=>{tt()});import ea from"node:http";function nt(e){po.unshift({time:new Date().toISOString(),...e}),po.length>xt&&(po.length=xt)}function ta(){return[...po]}function Re(e){Bt.unshift({time:new Date().toISOString(),model:e.model||"unknown",provider:e.provider||"unknown",protocol:e.protocol||"auto",surface:e.surface||"gateway",status:e.status||200,latencyMs:Number(e.latencyMs)||0,tokens:Number(e.tokens??e.usage?.total_tokens)||0,cachedTokens:Number(e.cachedTokens??e.usage?.cached_tokens)||0,cacheHit:!!(e.cacheHit??(e.cachedTokens??e.usage?.cached_tokens)>0)}),Bt.length>xt&&(Bt.length=xt)}function oa(){return[...Bt]}function na(e=Bt){return e.reduce((t,o)=>({requests:t.requests+1,tokens:t.tokens+o.tokens,cachedTokens:t.cachedTokens+o.cachedTokens,cacheHits:t.cacheHits+Number(o.cacheHit)}),{requests:0,tokens:0,cachedTokens:0,cacheHits:0})}async function We(e){let t=oa();if(e?.shared&&/^http:\/\/127\.0\.0\.1:\d+$/.test(e.url||""))try{let o=await fetch(`${e.url}/usage`,{redirect:"error",signal:AbortSignal.timeout(600)});if(o.ok){let n=await o.json();n.service==="antigravity-multi-provider-gateway"&&Array.isArray(n.logs)&&(t=[...t,...n.logs.slice(0,xt)].sort((r,s)=>s.time.localeCompare(r.time)).slice(0,xt))}else await o.body?.cancel()}catch{}return{logs:t,usage:na(t),diagnostics:ta()}}function Nr(e,t){return!e||e===`http://${t}`||e==="null"?!0:/^(?:vscode-file|vscode-webview|file|app):\/\//i.test(String(e))}function nn(e){let t=String(e||"").trim().replace(/^bearer\s+/i,"");return!t||/^amp-local$/i.test(t)||Ct(t)}function $r(e,t){if(e.headers?.authorization&&!nn(e.headers.authorization)||e.headers?.["x-goog-api-key"]&&!nn(e.headers["x-goog-api-key"]))return!0;let o=t?.searchParams?.get("key")||t?.searchParams?.get("api_key")||"";return!!(o&&!nn(o)||t?.searchParams?.get("access_token"))}function ra(e,t){let o=Pt(String(t||""));if(!o)return!1;if(/^byom\//i.test(o)||/^byom\//i.test(String(t||"")))return!0;let n=o.toLowerCase();return Array.isArray(e?.customModels)&&e.customModels.some(r=>{if(!r||r.enabled===!1)return!1;let s=String(r.id||"").toLowerCase(),i=String(r.alias||"").toLowerCase();return s===n||i===n?!0:!!(i&&n.startsWith(`${i}-`))})}async function Ur(e){let t=(await Ut(e)).toString("utf8");try{let o=t.trim()?JSON.parse(t):{};if(!o||typeof o!="object"||Array.isArray(o))throw new Error;return o}catch{throw new Error("Malformed JSON payload")}}function X(e,t,o){e.writeHead(t,{"Content-Type":"application/json; charset=utf-8"}),e.end(JSON.stringify(o))}function Br(e){return e===400?"INVALID_ARGUMENT":e===401?"UNAUTHENTICATED":e===403?"PERMISSION_DENIED":e===404?"NOT_FOUND":e===429?"RESOURCE_EXHAUSTED":e===503?"UNAVAILABLE":e===504?"DEADLINE_EXCEEDED":e>=500?"INTERNAL":"INVALID_ARGUMENT"}function sa(e,t,o={}){return e!==429?[]:[{"@type":"type.googleapis.com/google.rpc.ErrorInfo",reason:/quota|insufficient|balance|credit|billing|exhaust/i.test(String(t||""))?"QUOTA_EXHAUSTED":"RATE_LIMIT_EXCEEDED",domain:"cloudcode-pa.googleapis.com",metadata:{...o.model?{model:String(o.model)}:{},...o.provider?{provider:String(o.provider)}:{}}}]}async function St({host:e="127.0.0.1",port:t,configPath:o,cloudCodeUpstreams:n,aiCodeUpstreams:r,geminiApiUpstreams:s,cloudCodeTransport:i,wsUpgradeTransport:a,smartRouter:l=new Xt,replayCache:c=new Zt}={}){if(e!=="127.0.0.1")throw new Error("Gateway must bind to 127.0.0.1.");let d=N(o),m=Number(t!==void 0?t:d.gatewayPort||18349),y=Date.now(),g=Zn(o),p=0;async function u(k,w,A,P,T,$,j=!1,W=!0){let H=(J,Ie,Zr=Br(J),es={})=>{let vn=sa(J,Ie,es);return X(T,J,{error:{code:J,message:Ie,status:Zr,...vn.length?{details:vn}:{}}})},D,G,O;try{if(D=l.route(k,A,w),P==="countTokens"){let J=Qt(w);return X(T,200,{totalTokens:J})}O=JSON.stringify([D.target.provider.id,D.target.provider.baseUrl,D.target.modelId]),G=ur(w,{replayCache:c,replayScope:O})}catch(J){return H(400,J.message,"INVALID_ARGUMENT")}let E=D.target.provider,B=`${E.id}::${D.target.modelId.toLowerCase()}`,L=l.circuitBreaker.acquire(B);if(!L){let J=l.circuitBreaker.lastStatus?.(B)===429?429:503;return Re({model:D.target.modelId,provider:E.name,surface:$,status:J}),J===429?H(429,`Model quota exhausted or rate-limited (${D.target.modelId} on ${E.name}). Switch models or wait for quota reset.`,"RESOURCE_EXHAUSTED",{model:D.target.modelId,provider:E.name}):H(503,`Model ${D.target.modelId} on ${E.name} is cooling down after repeated errors.`,"UNAVAILABLE",{model:D.target.modelId,provider:E.name})}let h,M=Date.now(),R=P==="streamGenerateContent",C=new AbortController,F=()=>C.abort();T.once("close",F);let K=new Set,Z=J=>{if(T.destroyed)return;let Ie=JSON.stringify(j?{response:J}:J);T.headersSent?W||T.write(","):(T.writeHead(200,{"Content-Type":W?"text/event-stream; charset=utf-8":"application/json; charset=utf-8","Cache-Control":"no-cache, no-transform"}),W||T.write("[")),T.write(W?`data: ${Ie}

`:Ie)};try{h=await Ce(k,{...G,model:D.target.modelId,providerId:E.id,effort:D.effort||G.effort,skipCache:D.skipCache,signal:C.signal,onDelta:R?({index:J,text:Ie})=>{K.add(J),Z({candidates:[{index:J,content:{role:"model",parts:[{text:Ie}]}}],modelVersion:D.target.modelId})}:void 0})}catch{h={status:502,latencyMs:Date.now()-M,error:"Provider request failed."}}finally{T.off("close",F),L(C.signal.aborted?499:h?.status||502)}if(Re({model:D.target.modelId,provider:E.name,protocol:h.protocol,surface:$,status:h.status,latencyMs:h.latencyMs,usage:h.usage}),T.destroyed)return;if(!h.ok){if(T.headersSent)return T.destroy();let J=h.status||502;return H(J,h.error,Br(J),{model:D.target.modelId,provider:E.name})}let me=Qt(w),Pe=pr(h.chatCompletion,h.model,{replayCache:c,replayScope:O,estimatedPromptTokens:me});if(!R)return X(T,200,j?{response:Pe}:Pe);for(let J of Pe.candidates)K.has(J.index)&&(J.content.parts=J.content.parts.filter(Ie=>Ie.functionCall));Z(Pe),T.end(W?"":"]")}async function f(k,w){let A=b.address()?.port||m;if(!new Set([`127.0.0.1:${A}`,`localhost:${A}`,...A===80?["127.0.0.1","localhost"]:[]]).has(k.headers.host))return nt({kind:"host-rejected",method:k.method,path:k.url||"/",status:403}),X(w,403,{error:{message:"Invalid gateway host or origin."}});let T;try{T=new URL(k.url||"/",`http://${e}`)}catch{return X(w,400,{error:{message:"Invalid request URL."}})}let $=T.pathname,j=co($)||uo($)||wt($),W=!k.headers.origin||k.headers.origin===`http://${k.headers.host}`;if(!W&&!(j&&Nr(k.headers.origin,k.headers.host)))return nt({kind:"origin-rejected",method:k.method,path:$,origin:k.headers.origin,status:403}),X(w,403,{error:{message:"Invalid gateway host or origin."}});if(k.method==="GET"&&$==="/healthz/ownership"){if(!W)return X(w,403,{error:{message:"Invalid gateway host or origin."}});let G=g.sign(T.searchParams.get("challenge"));return G?(w.writeHead(204,{"X-AMP-Gateway-Proof":G,"Cache-Control":"no-store"}),w.end()):X(w,400,{error:"Invalid challenge"})}if(k.method==="GET"&&($==="/health"||$==="/healthz")){let G=N(o);return X(w,200,{ok:!0,service:"antigravity-multi-provider-gateway",version:U,host:e,port:b.address()?.port||m,uptimeSec:Math.round((Date.now()-y)/1e3),rssMb:Math.round(process.memoryUsage().rss/(1024*1024)*10)/10,inFlightRequests:p,providersCount:G.providers.filter(O=>O.enabled!==!1).length,enabledModelsCount:G.customModels.filter(O=>O.enabled!==!1).length})}if(k.method==="POST"&&$==="/__amp/admin/shutdown")return k.headers.origin?X(w,403,{error:{message:"Cross-origin shutdown rejected."}}):g.verifyShutdown(k.headers["x-amp-timestamp"],k.headers["x-amp-nonce"],k.headers["x-amp-shutdown-proof"])?p>0?X(w,409,{ok:!1,busy:!0,inFlightRequests:p,version:U}):(w.once("finish",()=>{setTimeout(()=>{S()},25).unref?.()}),X(w,200,{ok:!0,shuttingDown:!0,version:U})):X(w,403,{ok:!1,error:"Invalid shutdown proof."});if(k.method==="GET"&&$==="/usage")return X(w,200,{service:"antigravity-multi-provider-gateway",...await We()});if(co($)||uo($)){let G=N(o);return on(k,w,{cfg:{...G,_configPath:o},cloudCodeUpstreams:n,aiCodeUpstreams:r,geminiApiUpstreams:s,transport:i,onDiagnostic:nt,handleByom:(O,E,B)=>u(G,O,E,B,w,`gateway:${$}`,!0,!0)})}if(k.method==="GET"&&$==="/v1/models"){let O=N(o).customModels.filter(E=>E.enabled!==!1).map(E=>({id:E.id,object:"model",created:Math.floor(y/1e3),owned_by:E.providerName||"multi-provider",context_window:E.contextWindow,auto_compact_token_limit:E.autoCompactLimit}));return X(w,200,{object:"list",data:O})}let H={"/v1/chat/completions":"chat","/v1/responses":"responses","/v1/messages":"messages"}[$];if(k.method==="POST"&&H){let G=(B,L)=>X(w,B,{...H==="messages"?{type:"error"}:{},error:{...H==="messages"?{type:B<500?"invalid_request_error":"api_error"}:{},message:L}}),O=new AbortController,E=()=>O.abort();w.once("close",E);try{let B=await Ur(k);if(H!=="responses"&&!Array.isArray(B.messages))return G(400,"`messages` must be an array.");let L=N(o),h=B.model||L.defaultModel,M=H==="responses"?mr(B,h):H==="messages"?gr(B,h):B,R=B.stream===!0?Or(w,H,h,O.signal):null,C=await Ce(L,{model:h,messages:M.messages,maxTokens:M.max_tokens||M.max_completion_tokens||4096,temperature:M.temperature,effort:M.reasoning_effort,tools:Array.isArray(M.tools)?M.tools:[],toolChoice:M.tool_choice,signal:O.signal,onDelta:R?.delta,onProviderEvent:R?.providerEvent,onToolDelta:R?.toolDelta});if(Re({model:C.model,provider:C.providerName,protocol:C.protocol,surface:`gateway:${$}`,status:C.status,latencyMs:C.latencyMs,usage:C.usage}),w.destroyed)return;if(!C.ok)return w.headersSent&&H==="messages"&&C.truncatedStream?await R.failTruncatedMessages(C.error):w.headersSent?w.destroy():G(C.status||502,C.error);if(R)return await R.finish(C.chatCompletion);let F=H==="responses"?io(C.chatCompletion,C.model):H==="messages"?ao(C.chatCompletion,C.model):C.chatCompletion;return X(w,200,F)}catch(B){return w.destroyed?void 0:w.headersSent?w.destroy():G(B.status||400,B.message)}finally{w.off("close",E)}}if(k.method==="GET"&&$==="/v1beta/models"&&!$r(k,T)){if(!W)return X(w,403,{error:{message:"Invalid gateway host or origin."}});let O=N(o).customModels.filter(E=>E.enabled!==!1).map(E=>({name:`models/${E.id}`,displayName:E.name||E.id,inputTokenLimit:E.contextWindow||131072,outputTokenLimit:E.maxOutputTokens||8192,supportedGenerationMethods:["generateContent","streamGenerateContent","countTokens"]}));return X(w,200,{models:O})}let D=$.match(/^\/(?:v1beta\/)?models\/(.+):(generateContent|streamGenerateContent|countTokens)$/);if(k.method==="POST"&&D){let G=N(o),O="";try{O=decodeURIComponent(D[1])}catch{return X(w,400,{error:{code:400,message:"Malformed model name",status:"INVALID_ARGUMENT"}})}let E=D[2];if(ra(G,O)||!$r(k,T)){if(!W)return X(w,403,{error:{message:"Invalid gateway host or origin."}});try{let L=await Ur(k);return await u(G,L,O,E,w,`gateway:/v1beta/models/${E}`,!1,T.searchParams.get("alt")!=="json")}catch(L){let h=L.status||400;return w.headersSent?w.destroy():X(w,h,{error:{code:h,message:L.message,status:"INVALID_ARGUMENT"}})}}}if(wt($)){let G=N(o);return on(k,w,{cfg:{...G,_configPath:o},cloudCodeUpstreams:n,aiCodeUpstreams:r,geminiApiUpstreams:s,transport:i,onDiagnostic:nt,handleByom:(O,E,B)=>u(G,O,E,B,w,`gateway:${$}`,!1,!0)})}return nt({kind:"route-not-found",method:k.method,path:$,status:404}),X(w,404,{error:{message:`Route not found: ${k.method} ${$}`}})}let x=new Set,v=k=>{try{let w=new URL(k||"/",`http://${e}`).pathname;return w!=="/health"&&w!=="/healthz"&&w!=="/healthz/ownership"&&w!=="/__amp/admin/shutdown"&&w!=="/usage"}catch{return!1}},_=null,S=()=>(_||(_=new Promise(k=>{g.remove();for(let w of x)w.destroyed||w.destroy();x.clear(),b.close(()=>k()),b.closeIdleConnections?.()})),_),b=ea.createServer((k,w)=>{let A=v(k.url);A&&p++,f(k,w).catch(()=>{w.destroyed||w.writableEnded||(w.headersSent?w.destroy():X(w,500,{error:{message:"Gateway request failed."}}))}).finally(()=>{A&&p>0&&p--})});b.on("upgrade",(k,w,A)=>{x.add(w),w.once("close",()=>x.delete(w));let P=b.address()?.port||m;if(!new Set([`127.0.0.1:${P}`,`localhost:${P}`,...P===80?["127.0.0.1","localhost"]:[]]).has(k.headers.host)||!Nr(k.headers.origin,k.headers.host)){nt({kind:"ws-origin-rejected",path:k.url||"/",origin:k.headers.origin||"",status:403}),w.end(`HTTP/1.1 403 Forbidden\r
Connection: close\r
\r
`);return}Ir(k,w,A,{cloudCodeUpstreams:n,aiCodeUpstreams:r,geminiApiUpstreams:s,upgradeTransport:a,onDiagnostic:nt}).catch(()=>{w.destroyed||w.destroy()})}),await new Promise((k,w)=>{b.once("error",w),b.listen(m,e,()=>{b.removeListener("error",w),g.publish(b.address().port),k()})});let I=b.address().port;return{server:b,host:e,port:I,url:`http://${e}:${I}`,close:S}}var Bt,po,xt,Dt=ne(()=>{he();Lr();lt();Vo();to();Rr();Lt();Te();tt();Bt=[],po=[],xt=50});import ln from"node:fs";function Dr(e){return e.find(t=>ln.existsSync(t))||null}function aa(){if(sn===null){let e=Dr([new URL("./mcp-app-sdk.min.js",import.meta.url),new URL("../dist/mcp-app-sdk.min.js",import.meta.url)]);sn=e?ln.readFileSync(e,"utf8"):""}return sn}function ia(){if(an===null){let e=Dr([new URL("../../assets/logo.svg",import.meta.url),new URL("../assets/logo.svg",import.meta.url)]);an=e?"data:image/svg+xml;base64,"+ln.readFileSync(e).toString("base64"):""}return an}function fo({mode:e="standalone",initialTab:t="providers",csrfToken:o="",cspNonce:n="",gatewayPort:r=18349}={}){let s=e==="sidecar",i=e==="mcp-app",a=["providers","catalog","integration","usage"].includes(t)?t:"providers",l=String(o||"").replace(/[^a-zA-Z0-9_-]/g,""),c=String(n||"").replace(/[^a-zA-Z0-9_-]/g,""),d=Number(r)||18349,m=s?'<script src="/preload.js"></script>':i?`<script>${aa()}</script>`:"",y=i?ia():"/favicon.svg";return`<!DOCTYPE html>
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
              <span class="pill mono compact version-pill" id="appVersionPill" title="Plugin version">v${rn}</span>
            </div>
            <div class="brand-sub">${i?"Antigravity Native MCP App":s?"Antigravity Aux-Pane Sidecar":"Antigravity Plugin &amp; Universal Gateway"}</div>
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
    const IS_SIDECAR = ${s?"true":"false"};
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
        const app = new sdk.App({ name: "Multi-Provider Studio", version: "${rn}" }, {});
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
      ...${JSON.stringify(Qo)},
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
            ? ("\u25B2 Gateway " + gwUrl + " (v" + (state.gatewayVersion || state.ampHealth?.gateway?.version || "?") + " \u2192 v${rn})")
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
</html>`}var rn,sn,an,cn=ne(()=>{tt();Te();rn=U,sn=null,an=null});import{execFile as dn}from"node:child_process";import un from"node:fs";import la from"node:http";import{fileURLToPath as ca}from"node:url";function kt(e,t=8*1024*1024){return new Promise((o,n)=>{let r=[],s=0;e.on("data",i=>{if(s+=i.length,s>t)return e.destroy(new Error("Payload too large")),n(new Error("Payload too large"));r.push(i)}),e.on("end",()=>{let i=Buffer.concat(r).toString("utf8").trim();if(!i)return o({});try{o(JSON.parse(i))}catch{n(new Error("Malformed JSON request body"))}}),e.on("error",n)})}function Gr(e){let t=[new URL(`../../assets/${e}`,import.meta.url),new URL(`../assets/${e}`,import.meta.url)].find(o=>un.existsSync(o));return t?ca(t):""}function V(e,t,o,n={}){let r=Buffer.from(JSON.stringify(o),"utf8");e.writeHead(t,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Length":String(r.length),...n}),e.end(r)}function mo(e){try{let t=new URL(e);return t.protocol!=="http:"&&t.protocol!=="https:"?!1:(process.platform==="win32"?dn("rundll32.exe",["url.dll,FileProtocolHandler",t.toString()],{windowsHide:!0},()=>{}):process.platform==="darwin"?dn("open",[t.toString()],()=>{}):dn("xdg-open",[t.toString()],()=>{}),!0)}catch{return!1}}async function pn(e,{configPath:t=void 0,getGatewayInfo:o=()=>({running:!1,url:""})}={}){if(Array.isArray(e?.providers))for(let s of e.providers){if(!s||!String(s.baseUrl||"").trim()){let i=new Error("Each provider must have a non-empty Base URL");throw i.statusCode=400,i}try{let i=new URL(String(s.baseUrl).trim());if(i.protocol!=="http:"&&i.protocol!=="https:"){let a=new Error("Provider Base URL must use http:// or https://");throw a.statusCode=400,a}}catch(i){if(i.statusCode)throw i;let a=new Error(`Invalid Base URL: ${s.baseUrl}`);throw a.statusCode=400,a}}let n=ct(e,t),r=!1;if((!t||n.agyCliSettingsPath)&&Array.isArray(n.syncedAgyModelKeys)&&n.syncedAgyModelKeys.length>0)try{let s=await o(),a=(await ge(n)).url||s?.url;a&&(Xe(n,{configPath:t,gatewayUrl:a}),r=!0)}catch{}return{saved:n,autoSyncedCli:r}}async function qe(e,t="",o=void 0){let n=(e.providers||[]).filter(d=>d&&d.baseUrl&&(t?d.id===t:d.enabled!==!1));if(n.length===0)throw new Error("No enabled providers with a valid Base URL to fetch from.");let r=(e.cachedCatalogModels||[]).filter(d=>!n.some(m=>m.id===d.providerId)),s=0,i=new Map,a=[];for(let d of n)try{let{models:m}=await hr(d);s+=m.length,r=r.concat(m);for(let y of m)i.set(`${d.id}::${y.id.toLowerCase()}`,y)}catch(m){a.push(m.message)}if(s===0&&a.length>0)throw new Error(a.join("; "));let l=(e.customModels||[]).map(d=>{let m=i.get(`${d.providerId}::${d.id.toLowerCase()}`);if(!m)return d;let y=Number(d.contextWindow)||0,g=Number(d.autoCompactLimit)||0,p=g===Math.round(y*.9),u=m.contextWindow||y;return{...d,contextWindow:u,autoCompactLimit:p?Math.round(u*.9):g,maxOutputTokens:m.maxOutputTokens||d.maxOutputTokens}});return{saved:ct({...e,customModels:l,cachedCatalogModels:r},o),fetchedCount:s,warnings:a}}async function go({host:e="127.0.0.1",port:t=void 0,sessionToken:o=xn(),configPath:n=void 0,mcpDispatcher:r=null,getGatewayInfo:s=()=>({running:!1,url:""}),requireGatewayForSync:i=!1}={}){if(e!=="127.0.0.1")throw new Error("Studio must bind to 127.0.0.1.");let a=Date.now(),l=N(n),c=Number(t!==void 0?t:l.studioPort||18340),d=async()=>{let p=N(n),u=await s(),f=await ge(p),x=await xe(p,{configPath:n,gatewayInfo:u,externalRouter:f,probeGateway:!n||!!u?.running});return{ok:!0,config:De(p,n),gatewayRunning:!!u?.running,gatewayUrl:u?.url||`http://127.0.0.1:${p.gatewayPort||18349}`,gatewayVersion:u?.version||x.gateway.version||"",expectedVersion:U,versionMismatch:!!x.gateway.versionMismatch,ownershipConflict:!!(u?.ownershipConflict||x.gateway.ownershipConflict),externalRouter:f,agySync:Le(p,{gatewayUrl:f.url||u?.url}),ampHealth:x,...await We(u)}},m=la.createServer(async(p,u)=>{let f=m.address()?.port||c;if(![`127.0.0.1:${f}`,`localhost:${f}`,...f===80?["127.0.0.1","localhost"]:[]].includes(p.headers.host))return V(u,403,{ok:!1,error:"Invalid Studio host."});try{let x=p.url||"/",v=x.split("?")[0];if(v==="/health"&&p.method==="GET"){let _=N(n);return V(u,200,{ok:!0,service:"antigravity-multi-provider-studio",version:U,uptimeSec:Math.round((Date.now()-a)/1e3),rssMb:Math.round(process.memoryUsage().rss/(1024*1024)*10)/10,providersConfigured:_.providers.length,enabledModels:_.customModels.filter(S=>S.enabled!==!1).length})}if(v==="/favicon.svg"&&p.method==="GET"){let _=Gr("logo.svg");if(_){let S=un.readFileSync(_);return u.writeHead(200,{"Content-Type":"image/svg+xml; charset=utf-8","Cache-Control":"public, max-age=86400","Content-Length":String(S.length)}),u.end(S)}}if((v==="/favicon.ico"||v==="/favicon.png")&&p.method==="GET"){let _=Gr("icon.png");if(_){let S=un.readFileSync(_);return u.writeHead(200,{"Content-Type":"image/png","Cache-Control":"public, max-age=86400","Content-Length":String(S.length)}),u.end(S)}return u.writeHead(204),u.end()}if((v==="/"||v==="/studio")&&p.method==="GET"){let _=Wt(p,o,{port:f,allowQueryToken:!0});if(!_.ok)return V(u,_.status,{ok:!1,error:_.reason});let S=N(n),I=new URL(x,"http://127.0.0.1").searchParams.get("preview")==="sidecar",k=bo(),w=fo({mode:I?"sidecar":"standalone",csrfToken:o,cspNonce:k,gatewayPort:S.gatewayPort||18349}),A=Buffer.from(w,"utf8"),P={"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Frame-Options":"DENY","X-Content-Type-Options":"nosniff","Content-Security-Policy":`default-src 'self'; style-src 'unsafe-inline'; script-src 'self' 'nonce-${k}'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'`,"Content-Length":String(A.length)};return _.usedQueryToken&&(P["Set-Cookie"]=An(o)),u.writeHead(200,P),u.end(A)}if(v==="/preload.js"&&p.method==="GET")return u.writeHead(200,{"Content-Type":"application/javascript; charset=utf-8"}),u.end(`// Standalone preview shim
`);if(v==="/mcp"){let _=Wt(p,o,{port:f,allowQueryToken:!1});if(!_.ok)return V(u,_.status,{jsonrpc:"2.0",id:null,error:{code:-32001,message:_.reason}});if(!r)return V(u,503,{jsonrpc:"2.0",id:null,error:{code:-32603,message:"MCP dispatcher not attached"}});if(p.method==="POST"){let S=await kt(p),b=await r.handleMessage(S);return b===null?(u.writeHead(202),u.end()):V(u,200,b)}return V(u,405,{ok:!1,error:"Method not allowed"})}if(v.startsWith("/api/")){let _=Wt(p,o,{port:f,allowQueryToken:!1});if(!_.ok)return V(u,_.status,{ok:!1,error:_.reason});if(v==="/api/state"&&p.method==="GET")return V(u,200,await d());if(v==="/api/usage"&&p.method==="GET")return V(u,200,{ok:!0,...await We(await s())});if(v==="/api/detect-local"&&["GET","POST"].includes(p.method))return V(u,200,{ok:!0,servers:await vt()});if(v==="/api/test-tools"&&p.method==="POST"){let S=await kt(p);if(!String(S?.model||"").trim())return V(u,400,{ok:!1,error:"`model` is required"});let b=await bt(N(n),String(S.model),{providerId:String(S.providerId||"")});return Ke(n,{model:b.model||String(S.model),providerId:String(S.providerId||""),providerName:b.providerName||"",kind:"tools",ok:b.ok,status:b.ok?200:422,latencyMs:b.latencyMs,error:b.error}),V(u,b.ok?200:422,b)}if(v==="/api/save"&&p.method==="POST"){let S=await kt(p);try{let{autoSyncedCli:b}=await pn(S,{configPath:n,getGatewayInfo:s});return V(u,200,{...await d(),autoSyncedCli:b})}catch(b){if(b?.statusCode===400)return V(u,400,{ok:!1,error:b.message});throw b}}if(v==="/api/fetch-models"&&p.method==="POST"){let S=await kt(p),b=N(n),I=await qe(b,String(S?.providerId||""),n);return V(u,200,{...await d(),fetchedCount:I.fetchedCount,warnings:I.warnings})}if(v==="/api/test-model"&&p.method==="POST"){let S=await kt(p),b=String(S?.model||"").trim();if(!b)return V(u,400,{ok:!1,error:"`model` is required"});let I=N(n),k=await Ce(I,{model:b,providerId:String(S?.providerId||""),prompt:"Reply in one short sentence confirming you are online.",maxTokens:96,timeoutMs:25e3});return Re({model:k.model,provider:k.providerName,protocol:k.protocol,surface:"studio-test",status:k.status,latencyMs:k.latencyMs,usage:k.usage}),Ke(n,{model:k.model||b,providerId:String(S?.providerId||""),providerName:k.providerName,kind:"chat",ok:k.ok,status:k.status,latencyMs:k.latencyMs,error:k.error}),k.ok?V(u,200,{ok:!0,model:k.model,providerName:k.providerName,latencyMs:k.latencyMs,reply:k.text||"(200 OK)"}):V(u,502,{ok:!1,error:k.error,latencyMs:k.latencyMs})}if(v==="/api/repair-amp"&&p.method==="POST"){let S=N(n),b=await Oe(S,{configPath:n,force:!0,gatewayInfo:await s()});return V(u,200,{...await d(),repairResult:b})}if(v==="/api/sync-agy"&&p.method==="POST"){let S=N(n),b=await s();if(b?.ownershipConflict||i&&(!b?.running||!b?.url))return V(u,503,{ok:!1,error:"Cannot sync without a verified AMP gateway."});let I=await ge(S),k={...mt(S,{configPath:n,gatewayUrl:I.url||b?.url,useExternalRouter:!!I.url}),routedVia:I.detected?"external-router":"standalone"};return V(u,200,{...await d(),syncResult:k})}if(v==="/api/unsync-agy"&&p.method==="POST"){let S=N(n),b=await s(),I=gt(S,{configPath:n,gatewayUrl:b?.url||void 0});return V(u,200,{...await d(),unsyncResult:I})}if(v==="/api/export-config"&&p.method==="POST"){let S=N(n);return V(u,200,{ok:!0,bundle:dt(S,{redact:!0})})}if(v==="/api/import-config"&&p.method==="POST"){let S=await kt(p),b=S?.bundle||S,I=S?.replace===!0,k=ut(b,n,{replace:I}),w=0,A=[];if(S?.fetchModels===!0)try{let P=await qe(k.saved,"",n);w=P.fetchedCount,A=P.warnings}catch(P){A=[P.message]}return V(u,200,{...await d(),importedProviders:k.importedProviders,importedModels:k.importedModels,fetchedCount:w,warnings:A})}return V(u,404,{ok:!1,error:`Unknown API route: ${v}`})}return V(u,404,{ok:!1,error:"Not found"})}catch(x){return V(u,400,{ok:!1,error:x.message||String(x)})}});await new Promise((p,u)=>{m.once("error",u),m.listen(c,e,()=>{m.removeListener("error",u),p()})}),m.once("close",Sn(o));let y=m.address().port,g=`http://${e}:${y}`;return{server:m,host:e,port:y,sessionToken:o,baseUrl:g,authenticatedUrl:`${g}/?token=${o}`,close:()=>new Promise(p=>m.close(()=>p()))}}var ho=ne(()=>{he();ht();Tt();tt();lt();Dt();cn();Ne();Te()});function q(e,t=!1,o=void 0){return{content:[{type:"text",text:typeof e=="string"?e:JSON.stringify(e,null,2)}],...o!==void 0?{structuredContent:o}:{},...t?{isError:!0}:{}}}var da,ua,jr,At,fn=ne(()=>{he();ht();Tt();Te();Ne();tt();ho();Dt();cn();da={name:"antigravity-multi-provider",version:"2.3.3"},ua=[{uri:"ui://multi-provider/providers.html",name:"LLM Providers",description:"Configure external LLM providers (CPA, LiteLLM, OpenRouter, Gemini, Anthropic, DeepSeek, Ollama) and import/export portable configs.",mimeType:"text/html;profile=mcp-app",_meta:{ui:{prefersBorder:!1}}},{uri:"ui://multi-provider/catalog.html",name:"Model Catalog",description:"Browse, enable, test, and configure external LLM models, context windows, and 90% auto-compact limits.",mimeType:"text/html;profile=mcp-app",_meta:{ui:{prefersBorder:!1}}}],jr=[{name:"amp_list_models",description:"List configured external LLM providers and enabled/cached models with context windows, 90% auto-compact limits, and reasoning capabilities.",inputSchema:{type:"object",properties:{include_cached_catalog:{type:"boolean",description:"Include discovered catalog models in addition to enabled custom models (default: false)."},provider_id:{type:"string",description:"Optional provider ID filter."}}}},{name:"amp_chat",description:"Send a prompt or multi-turn conversation to an external LLM model configured in antigravity-multi-provider (CLIProxyAPI/CPA, OpenRouter, Anthropic, Gemini, DeepSeek, Groq, Ollama).",inputSchema:{type:"object",properties:{model:{type:"string",description:"Target model ID (omit to use defaultModel or first enabled model)."},prompt:{type:"string",description:"User prompt when `messages` is omitted."},messages:{type:"array",description:"Optional multi-turn messages array ([{ role: 'user'|'assistant', content: '...' }]).",items:{type:"object",properties:{role:{type:"string",enum:["user","assistant"]},content:{type:"string"}},required:["role","content"]}},system:{type:"string",description:"Optional system instruction."},effort:{type:"string",enum:["low","medium","high","xhigh"],description:"Optional reasoning effort level."},max_tokens:{type:"integer",description:"Maximum output tokens (default: 4096)."},temperature:{type:"number",description:"Optional sampling temperature (0.0 to 2.0)."},provider_id:{type:"string",description:"Optional provider ID override."}}}},{name:"amp_compare_models",description:"Query 2 to 5 external models in parallel on the same prompt or review task and return side-by-side outputs, token usage, and latency.",inputSchema:{type:"object",properties:{models:{type:"array",items:{type:"string"},minItems:2,maxItems:5,description:"List of 2 to 5 external model IDs to query concurrently."},prompt:{type:"string",description:"Shared prompt or architectural question."},system:{type:"string",description:"Optional shared system instruction."},effort:{type:"string",enum:["low","medium","high","xhigh"]},max_tokens:{type:"integer"}},required:["models","prompt"]}},{name:"amp_fetch_catalog",description:"Fetch /v1/models and /v1beta/models from configured LLM providers and refresh context window and 90% auto-compact metadata.",inputSchema:{type:"object",properties:{provider_id:{type:"string",description:"Optional provider ID to fetch (fetches all enabled providers when omitted)."}}}},{name:"amp_configure_provider",description:"Add or update an external LLM provider or enable models in the catalog. API keys are stored locally with 0600 permissions and redacted in all responses.",inputSchema:{type:"object",properties:{provider_id:{type:"string",description:"Unique slug for the provider (e.g. 'cliproxyapi', 'openrouter', 'ollama')."},name:{type:"string",description:"Display name for the provider."},base_url:{type:"string",description:"Provider Base URL (http:// or https://)."},api_key:{type:"string",description:"Optional API key (omit to keep stored key)."},protocol:{type:"string",enum:["auto","openai","anthropic"],description:"Wire protocol (default: 'auto')."},enable_models:{type:"array",items:{type:"string"},description:"Optional list of model IDs to enable."},default_model:{type:"string",description:"Optional default model ID."}}}},{name:"amp_open_studio",description:"Return the Antigravity Aux-Pane Sidecar URI (`sidecar://antigravity-multi-provider/studio/`), ensure the standalone Studio server (127.0.0.1:18340) is running, and optionally open it in the browser.",inputSchema:{type:"object",properties:{open_browser:{type:"boolean",description:"Open standalone Studio URL in default OS browser (default: false inside Antigravity Desktop; true for CLI)."}}}},{name:"amp_gateway_status",description:"Ensure the local Universal Multi-Provider Gateway (127.0.0.1:18349 serving /v1/chat/completions, /v1/responses, and /v1/messages) is running and return its status.",inputSchema:{type:"object",properties:{ensure_running:{type:"boolean",description:"Start the local gateway if not already running (default: true)."}}}},{name:"amp_providers_panel",title:"LLM Providers",description:"Render the LLM Providers configuration panel inline in chat (use sidecar://antigravity-multi-provider/studio/ for the persistent Auxiliary Side Pane).",inputSchema:{type:"object",properties:{}},_meta:{ui:{resourceUri:"ui://multi-provider/providers.html",visibility:["model","app"]}}},{name:"amp_catalog_panel",title:"Model Catalog",description:"Render the Model Catalog configuration panel inline in chat (use sidecar://antigravity-multi-provider/studio/ for the persistent Auxiliary Side Pane).",inputSchema:{type:"object",properties:{}},_meta:{ui:{resourceUri:"ui://multi-provider/catalog.html",visibility:["model","app"]}}},{name:"amp_ui_rpc",title:"Studio UI Backend RPC",description:"Internal app-only backend RPC for the Multi-Provider MCP App UI.",inputSchema:{type:"object",properties:{route:{type:"string"},method:{type:"string"},body:{type:"object",additionalProperties:!0}},required:["route"]},_meta:{ui:{visibility:["app"]}}}];At=class{constructor({configPath:t=void 0,ensureStudio:o=async()=>null,ensureGateway:n=async()=>null,getGatewayStatus:r=()=>({running:!1,url:""}),inHostContext:s=!1}={}){this.configPath=t,this.ensureStudio=o,this.ensureGateway=n,this.getGatewayStatus=r,this.inHostContext=s}async buildUiState(t){let o=await this.getGatewayStatus(),n=await ge(t),r=await xe(t,{configPath:this.configPath,gatewayInfo:o,externalRouter:n,inHostContext:this.inHostContext,probeGateway:!this.configPath||!!o?.running});return{ok:!0,config:De(t,this.configPath),gatewayRunning:!!o?.running,gatewayUrl:o?.url||`http://127.0.0.1:${t.gatewayPort||18349}`,gatewayVersion:o?.version||r.gateway.version||"",expectedVersion:U,versionMismatch:!!r.gateway.versionMismatch,ownershipConflict:!!(o?.ownershipConflict||r.gateway.ownershipConflict),externalRouter:n,agySync:Le(t,{gatewayUrl:n.url||o?.url}),ampHealth:r,...await We(o)}}async callTool(t,o={}){try{if(t==="amp_list_models"){let n=N(this.configPath),r=De(n),s=String(o.provider_id||"").trim(),i=r.customModels.filter(l=>l.enabled!==!1&&(!s||l.providerId===s)),a={sidecarPill:"[Multi-Provider Studio](sidecar://antigravity-multi-provider/studio/)",defaultModel:r.defaultModel||i[0]?.id||"",providers:r.providers.filter(l=>!s||l.id===s),enabledModels:i,cachedCatalogCount:r.cachedCatalogModels.length};return o.include_cached_catalog&&(a.cachedCatalogModels=r.cachedCatalogModels.filter(l=>!s||l.providerId===s).slice(0,200)),q(a)}if(t==="amp_chat"){let n=typeof o.prompt=="string"&&o.prompt.trim().length>0,r=Array.isArray(o.messages)&&o.messages.length>0;if(!n&&!r)return q({ok:!1,error:"Provide either a non-empty `prompt` or `messages` array."},!0);let s=N(this.configPath),i=await Ce(s,{model:o.model,providerId:o.provider_id,prompt:o.prompt,messages:o.messages,system:o.system,effort:o.effort,maxTokens:o.max_tokens,temperature:o.temperature});if(Re({model:i.model,provider:i.providerName,protocol:i.protocol,surface:"mcp:amp_chat",status:i.status,latencyMs:i.latencyMs,usage:i.usage}),!i.ok)return q({ok:!1,model:i.model,provider:i.providerName,status:i.status,error:i.error},!0);let a=`[Model: ${i.model} | Provider: ${i.providerName} (${i.protocol}) | ${i.latencyMs}ms | in:${i.usage.input_tokens} out:${i.usage.output_tokens}]`,l=i.thinking?`<thinking>
${i.thinking}
</thinking>

${i.text}`:i.text;return q(`${a}

${l}`)}if(t==="amp_compare_models"){let n=Array.isArray(o.models)?o.models.map(a=>String(a).trim()).filter(Boolean):[],r=String(o.prompt||"").trim();if(n.length<2||n.length>5)return q({ok:!1,error:"`models` must contain between 2 and 5 model IDs."},!0);if(!r)return q({ok:!1,error:"`prompt` is required."},!0);let s=N(this.configPath),i=await Promise.all(n.map(async a=>{try{let l=await Ce(s,{model:a,prompt:r,system:o.system,effort:o.effort,maxTokens:o.max_tokens||2048});return Re({model:l.model,provider:l.providerName,protocol:l.protocol,surface:"mcp:amp_compare_models",status:l.status,latencyMs:l.latencyMs,usage:l.usage}),l}catch(l){return{ok:!1,model:a,error:l.message}}}));return q({ok:i.some(a=>a.ok),comparedCount:i.length,results:i.map(a=>({model:a.model,provider:a.providerName||"",ok:a.ok,latencyMs:a.latencyMs||0,usage:a.usage||null,output:a.ok?a.text:void 0,error:a.ok?void 0:a.error}))})}if(t==="amp_fetch_catalog"){let n=N(this.configPath),r=await qe(n,String(o.provider_id||""),this.configPath);return q({ok:!0,fetchedCount:r.fetchedCount,totalCached:r.saved.cachedCatalogModels.length,warnings:r.warnings,sampleModels:r.saved.cachedCatalogModels.slice(0,25).map(s=>({id:s.id,provider:s.providerName,contextWindow:s.contextWindow,autoCompactLimit:s.autoCompactLimit}))})}if(t==="amp_configure_provider"){let n=N(this.configPath),r=[...n.providers],s=String(o.provider_id||"").trim();if(s||o.base_url){let c=s||`provider-${r.length+1}`,d=r.findIndex(g=>g.id===c),m=String(o.base_url||(d>=0?r[d].baseUrl:"")).trim();if(!m)return q({ok:!1,error:"`base_url` is required when adding a new provider."},!0);try{let g=new URL(m);if(g.protocol!=="http:"&&g.protocol!=="https:")return q({ok:!1,error:"`base_url` must start with http:// or https://"},!0)}catch{return q({ok:!1,error:`Invalid URL: ${m}`},!0)}let y={id:c,name:String(o.name||(d>=0?r[d].name:c)).trim(),baseUrl:m,protocol:o.protocol||(d>=0?r[d].protocol:"auto"),enabled:!0,apiKey:typeof o.api_key=="string"&&o.api_key.trim()?o.api_key.trim():""};d>=0?r[d]=y:r.push(y)}let i=[...n.customModels],a=r.find(c=>c.id===s)||r[0];if(Array.isArray(o.enable_models)&&a)for(let c of o.enable_models){let d=String(c||"").trim();if(!d)continue;let m=i.find(y=>y.id.toLowerCase()===d.toLowerCase()&&y.providerId===a.id);m?m.enabled=!0:i.push({id:d,name:d,providerId:a.id,providerName:a.name,enabled:!0})}let l=saveConfig({...n,providers:r,customModels:i,defaultModel:o.default_model?String(o.default_model).trim():n.defaultModel},this.configPath);return q({ok:!0,config:De(l)})}if(t==="amp_open_studio"){let n=await this.ensureStudio(),r=o.open_browser===!0&&process.env.AMP_NO_BROWSER!=="1",s=n&&r?mo(n.authenticatedUrl):!1;return q({ok:!0,auxPaneMarkdownPill:"[Multi-Provider Studio](sidecar://antigravity-multi-provider/studio/)",standaloneStudioUrl:n?n.authenticatedUrl:"",browserOpened:s})}if(t==="amp_gateway_status"){let n=N(this.configPath),r=await this.getGatewayStatus();o.ensure_running!==!1&&!r?.running&&(r=await this.ensureGateway());let s=await ge(n),i=await xe(n,{configPath:this.configPath,gatewayInfo:r,externalRouter:s,inHostContext:this.inHostContext,probeGateway:!this.configPath||!!r?.running});return q({ok:!0,gatewayRunning:!!r?.running,gatewayUrl:r?.url||"",gatewayVersion:i.gateway.version||"",expectedVersion:U,versionMismatch:!!i.gateway.versionMismatch,ownershipConflict:!!i.gateway.ownershipConflict,usage:(await We(r)).usage,externalRouter:s,agySync:Le(n,{gatewayUrl:s.url||r?.url}),ampHealth:i})}if(t==="amp_providers_panel"||t==="amp_catalog_panel"){let n=N(this.configPath),r=await this.buildUiState(n);return q(`Opened ${t==="amp_providers_panel"?"LLM Providers":"Model Catalog"} (${r.config.providers.length} providers, ${r.config.cachedCatalogModels.length} discovered models).`,!1,r)}if(t==="amp_ui_rpc"){let n=String(o.route||""),r=o.body&&typeof o.body=="object"?o.body:{};if(n==="/api/state"){let s=await this.buildUiState(N(this.configPath));return q("ok",!1,s)}if(n==="/api/usage")return q("ok",!1,{ok:!0,...await We(await this.getGatewayStatus())});if(n==="/api/detect-local"||n==="detect_local")return q("ok",!1,{ok:!0,servers:await vt()});if(n==="/api/test-tools"||n==="test_tools"){let s=r.model?await bt(N(this.configPath),String(r.model),{providerId:String(r.providerId||"")}):{ok:!1,error:"`model` is required"};return r.model&&Ke(this.configPath,{model:s.model||String(r.model),providerId:String(r.providerId||""),providerName:s.providerName||"",kind:"tools",ok:s.ok,status:s.ok?200:422,latencyMs:s.latencyMs,error:s.error}),q(s.ok?"verified":s.error,!s.ok,s)}if(n==="/api/save"){let{saved:s,autoSyncedCli:i}=await pn(r,{configPath:this.configPath,getGatewayInfo:this.getGatewayStatus}),a={...await this.buildUiState(s),autoSyncedCli:i};return q("saved",!1,a)}if(n==="/api/fetch-models"){let s=N(this.configPath),i=await qe(s,String(r.providerId||""),this.configPath),a={...await this.buildUiState(i.saved),fetchedCount:i.fetchedCount,warnings:i.warnings};return q(`fetched ${i.fetchedCount}`,!1,a)}if(n==="/api/test-model"){let s=String(r.model||"").trim();if(!s)return q({ok:!1,error:"`model` is required"},!0,{ok:!1,error:"`model` is required"});let i=N(this.configPath),a=await Ce(i,{model:s,providerId:String(r.providerId||""),prompt:"Reply in one short sentence confirming you are online.",maxTokens:96,timeoutMs:25e3});if(Re({model:a.model,provider:a.providerName,protocol:a.protocol,surface:"mcp-app-test",status:a.status,latencyMs:a.latencyMs,usage:a.usage}),Ke(this.configPath,{model:a.model||s,providerId:String(r.providerId||""),providerName:a.providerName,kind:"chat",ok:a.ok,status:a.status,latencyMs:a.latencyMs,error:a.error}),!a.ok)return q({ok:!1,error:a.error},!0,{ok:!1,error:a.error});let l={ok:!0,model:a.model,providerName:a.providerName,latencyMs:a.latencyMs,reply:a.text||"(200 OK)"};return q("online",!1,l)}if(n==="/api/repair-amp"){let s=N(this.configPath),i=await Oe(s,{configPath:this.configPath,force:!0,inHostContext:this.inHostContext,gatewayInfo:await this.getGatewayStatus(),ensureGateway:this.ensureGateway}),a={...await this.buildUiState(N(this.configPath)),repairResult:i};return q(i.repaired?"repaired":"checked",!i.ok,a)}if(n==="/api/sync-agy"){let s=N(this.configPath),i=await this.getGatewayStatus();if(i?.ownershipConflict)throw new Error("Cannot sync while gateway ownership is unverified.");let a=await ge(s),l={...mt(s,{configPath:this.configPath,gatewayUrl:a.url||i?.url,useExternalRouter:!!a.url}),routedVia:a.detected?"external-router":"standalone"},c={...await this.buildUiState(N(this.configPath)),syncResult:l};return q("synced",!1,c)}if(n==="/api/unsync-agy"){let s=N(this.configPath),i=await this.getGatewayStatus(),a=gt(s,{configPath:this.configPath,gatewayUrl:i?.url||void 0}),l={...await this.buildUiState(N(this.configPath)),unsyncResult:a};return q("unsynced",!1,l)}if(n==="/api/export-config"){let s=N(this.configPath),i={ok:!0,bundle:dt(s,{redact:!0})};return q("exported",!1,i)}if(n==="/api/import-config"){let s=r.bundle||r,i=r.replace===!0,a=ut(s,this.configPath,{replace:i}),l=0,c=[];if(r.fetchModels===!0)try{let m=await qe(a.saved,"",this.configPath);l=m.fetchedCount,c=m.warnings}catch(m){c=[m.message]}let d={...await this.buildUiState(N(this.configPath)),importedProviders:a.importedProviders,importedModels:a.importedModels,fetchedCount:l,warnings:c};return q("imported",!1,d)}return q({ok:!1,error:`Unknown UI route: ${n}`},!0,{ok:!1,error:`Unknown UI route: ${n}`})}return q({ok:!1,error:`Unknown tool: ${t}`},!0)}catch(n){return q({ok:!1,error:n.message||String(n)},!0)}}async handleMessage(t){if(!t||typeof t!="object")return{jsonrpc:"2.0",id:null,error:{code:-32600,message:"Invalid JSON-RPC request"}};let{id:o,method:n,params:r}=t;if(o===void 0)return null;if(n==="initialize"){let s=String(r?.protocolVersion||"2024-11-05"),a=["2024-11-05","2025-03-26"].includes(s)?s:"2024-11-05";return{jsonrpc:"2.0",id:o,result:{protocolVersion:a,capabilities:{tools:{listChanged:!1},resources:{listChanged:!1},prompts:{listChanged:!1}},serverInfo:da}}}if(n==="ping")return{jsonrpc:"2.0",id:o,result:{}};if(n==="tools/list")return{jsonrpc:"2.0",id:o,result:{tools:jr}};if(n==="resources/list")return{jsonrpc:"2.0",id:o,result:{resources:ua}};if(n==="resources/read"){let s=String(r?.uri||"");if(s==="ui://multi-provider/providers.html"||s==="ui://multi-provider/catalog.html"){let i=N(this.configPath),a=s.endsWith("catalog.html")?"catalog":"providers",l=fo({mode:"mcp-app",initialTab:a,gatewayPort:i.gatewayPort||18349});return{jsonrpc:"2.0",id:o,result:{contents:[{uri:s,mimeType:"text/html;profile=mcp-app",text:l,_meta:{ui:{prefersBorder:!1}}}]}}}return{jsonrpc:"2.0",id:o,error:{code:-32602,message:`Unknown resource URI: ${s}`}}}if(n==="prompts/list")return{jsonrpc:"2.0",id:o,result:{prompts:[]}};if(n==="tools/call"){let s=String(r?.name||""),i=r?.arguments&&typeof r.arguments=="object"?r.arguments:{};if(!jr.some(l=>l.name===s))return{jsonrpc:"2.0",id:o,error:{code:-32602,message:`Unknown tool: ${s}`}};let a=await this.callTool(s,i);return{jsonrpc:"2.0",id:o,result:a}}return{jsonrpc:"2.0",id:o,error:{code:-32601,message:`Method not found: ${n}`}}}}});var ba={};async function qr(){let e=N(),t=Number(e.gatewayPort)||18349;if(at)return{running:!0,url:at.url,shared:!1,ownershipVerified:!0,ownershipConflict:!1,version:U,expectedVersion:U,versionMismatch:!1,lastError:""};let o=ke,n=o?Number(new URL(o).port):t;if(await Ee(void 0,n)){let s=await Qe(n,{timeoutMs:700});return ke=`http://127.0.0.1:${n}`,Me=!1,oe=s.version||oe,{running:!0,url:ke,shared:!0,ownershipVerified:!0,ownershipConflict:!1,version:oe,expectedVersion:U,versionMismatch:!!(oe&&oe!==U),updateDeferred:st,lastError:Et}}return ke===o&&(ke=""),oe="",Me=e.gatewayEnabled!==!1?await yt(n,{timeoutMs:250}):!1,{running:!1,url:"",shared:!1,ownershipVerified:!1,ownershipConflict:Me,version:"",expectedVersion:U,versionMismatch:!1,updateDeferred:st,lastError:Me?"Gateway port is occupied by a listener whose AMP ownership could not be verified.":Et}}async function ha(){if(jt)return jt;let e=N(),t=Number(e.studioPort)||18340,o=n=>go({host:"127.0.0.1",port:n,mcpDispatcher:vo,getGatewayInfo:qr});try{jt=await o(t)}catch(n){if(n&&n.code==="EADDRINUSE")jt=await o(0);else throw n}return jt}async function yn(){if(at)return{running:!0,url:at.url,ownershipVerified:!0,version:U,expectedVersion:U,versionMismatch:!1};if(Ft)return Ft;let e=N();if(e.gatewayEnabled===!1)return{running:!1,url:"",expectedVersion:U,versionMismatch:!1};let t=Number(e.gatewayPort)||18349;return Ft=(async()=>{let o=`http://127.0.0.1:${t}`;if(Et="",await Ee(void 0,t)){let n=await Qe(t,{timeoutMs:800});if(n.isAmpService&&n.version&&n.version!==U&&!process.env.AMP_CONFIG_PATH){let r=await zt(void 0,t);if(r.ok&&await Jt(t,3e3))st="";else return st=r.reason||"deferred",ke=o,Me=!1,oe=n.version,{running:!0,url:o,shared:!0,ownershipVerified:!0,version:n.version,expectedVersion:U,versionMismatch:!0,updateDeferred:st}}else return st="",ke=o,Me=!1,oe=n.version||U,{running:!0,url:o,shared:!0,ownershipVerified:!0,version:oe,expectedVersion:U,versionMismatch:!!(oe&&oe!==U)}}if(process.platform==="win32"&&!process.env.AMP_CONFIG_PATH&&Vt(t)){for(let n=0;n<16;n++)if(await new Promise(r=>setTimeout(r,150)),await Ee(void 0,t)){let r=await Qe(t,{timeoutMs:700});return ke=o,Me=!1,oe=r.version||U,{running:!0,url:o,shared:!0,ownershipVerified:!0,version:oe,expectedVersion:U,versionMismatch:!!(oe&&oe!==U)}}}try{return at=await St({host:"127.0.0.1",port:t}),ke="",Me=!1,oe=U,st="",{running:!0,url:at.url,ownershipVerified:!0,version:U,expectedVersion:U,versionMismatch:!1}}catch(n){if(n?.code!=="EADDRINUSE")throw Et=n?.message||String(n),n;if(!await Ee(void 0,t))throw ke="",Me=!0,Et="Gateway port is occupied by a listener whose AMP ownership could not be verified.",new Error(Et,{cause:n});let r=await Qe(t,{timeoutMs:700});return ke=o,Me=!1,oe=r.version||"",{running:!0,url:o,shared:!0,ownershipVerified:!0,version:oe,expectedVersion:U,versionMismatch:!!(oe&&oe!==U)}}})().finally(()=>{Ft=null}),Ft}function ya(){hn||(hn=(async()=>{N().gatewayEnabled!==!1&&await yn().catch(()=>{}),process.env.AMP_CONFIG_PATH||await Oe(N(),{inHostContext:!0,allowGatewayRestart:!1,ensureGateway:yn}).catch(()=>{})})())}function gn(e){if(!e)return;let t=JSON.stringify(e);if(Vr){let o=Buffer.byteLength(t,"utf8");process.stdout.write(`Content-Length: ${o}\r
\r
${t}`)}else process.stdout.write(`${t}
`)}async function Hr(e){let t=e.trim();if(!t)return;let o;try{o=JSON.parse(t)}catch{gn({jsonrpc:"2.0",id:null,error:{code:-32700,message:"Parse error"}});return}if(Array.isArray(o)){let n=[];for(let r of o){let s=await vo.handleMessage(r);s!==null&&n.push(s)}n.length>0&&gn(n)}else{let n=await vo.handleMessage(o);n!==null&&gn(n)}}async function va(){for(;ae.length>0;){let e=ae.subarray(0,Math.min(ae.length,64)).toString("utf8");if(/^Content-Length:/i.test(e)){Vr=!0;let t=ae.indexOf(`\r
\r
`),o=t<0?ae.indexOf(`

`):-1,n=t>=0?t:o,r=t>=0?4:2;if(n<0)return;let i=ae.subarray(0,n).toString("utf8").match(/Content-Length:\s*(\d+)/i);if(!i){ae=ae.subarray(n+r);continue}let a=Number(i[1]),l=n+r+a;if(ae.length<l)return;let c=ae.subarray(n+r,l).toString("utf8");ae=ae.subarray(l),await Hr(c)}else{let t=ae.indexOf(10);if(t<0)return;let o=ae.subarray(0,t).toString("utf8");ae=ae.subarray(t+1),await Hr(o)}}}var jt,at,Ft,ke,Me,oe,st,Et,hn,vo,ae,Vr,Wr,zr=ne(()=>{ht();Tt();he();ho();Dt();Lt();fn();Te();jt=null,at=null,Ft=null,ke="",Me=!1,oe="",st="",Et="",hn=null,vo=null;vo=new At({ensureStudio:ha,ensureGateway:yn,getGatewayStatus:qr,inHostContext:!process.env.AMP_CONFIG_PATH});N().gatewayEnabled!==!1?ya():process.env.AMP_CONFIG_PATH||(hn=Oe(N(),{inHostContext:!0,allowGatewayRestart:!1}).catch(()=>{}));ae=Buffer.alloc(0),Vr=!1;Wr=Promise.resolve();process.stdin.on("data",e=>{ae=Buffer.concat([ae,e]),Wr=Wr.then(()=>va()).catch(()=>{})});process.stdin.on("end",()=>{at?.close(),process.exit(0)})});he();ht();Tt();Lt();tt();ho();Dt();fn();Ne();import Jr from"node:fs";import Yr from"node:path";he();Ne();import{spawn as pa}from"node:child_process";import{once as fa}from"node:events";import yo from"node:fs";import rt from"node:path";import{fileURLToPath as Fr}from"node:url";function _t(e,t){let o=rt.win32,n=o.sep;if(typeof e!="string"||!/^[a-z]:/i.test(e)||e[2]!==n||/[<>"|?*%^!&'`;$()[\]{}\/\x00-\x1f]/.test(e)||e.slice(2).includes(":")||e.slice(3).split(n).some(r=>!r||/[ .]$/.test(r))||o.basename(e).toLowerCase()!==t)throw new Error(`Tray requires a safe absolute Windows path to ${t}.`);return e}function Gt(e,t){_t(e,t);let o;try{if(o=yo.realpathSync(e),!yo.statSync(o).isFile())throw new Error}catch{throw new Error(`Tray could not find ${t} at its installation path.`)}return _t(o,t)}function ma({gatewayPort:e=18349,studioPort:t=18340,nodeExe:o,cliScript:n,desktopExe:r=""}){let s=m=>fe(`http://127.0.0.1:${m}`),i=s(e),a=s(t),l=i.split(":").at(-1),c=a.split(":").at(-1);_t(o,"node.exe"),_t(n,"cli.mjs"),r&&_t(r,"antigravity.exe");let d=r?`
$launch = $menu.Items.Add('Launch Antigravity')
$launch.Add_Click({
  try {
    Start-Gateway
    $info = New-Object System.Diagnostics.ProcessStartInfo
    $info.FileName = '${r}'
    $info.UseShellExecute = $false
    foreach ($name in @('CLOUD_CODE_URL', 'GOOGLE_GEMINI_BASE_URL', 'AICODE_ENDPOINT_URL')) {
      $info.EnvironmentVariables[$name] = '${i}'
    }
    $info.EnvironmentVariables['GEMINI_API_KEY'] = 'amp-local'
    [void][System.Diagnostics.Process]::Start($info)
  } catch { Show-Error 'Could not launch Antigravity.' }
})`:"";return`$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
$mutex = [System.Threading.Mutex]::new($false, 'Local${rt.win32.sep}AmpStandaloneTray')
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
  if (Test-LocalHealth '${i}/healthz') { return }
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
    if (Test-LocalHealth '${a}/health') { Start-Process '${a}' }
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
  $online = Test-LocalHealth '${i}/healthz'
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
`}function ga(){for(let e of["./cli.mjs","../bin/cli.mjs","../../bin/cli.mjs"]){let t=Fr(new URL(e,import.meta.url));try{if(yo.existsSync(t)&&yo.statSync(t).isFile())return t}catch{}}return Fr(new URL("../../bin/cli.mjs",import.meta.url))}function mn(e,{nodeExe:t=process.execPath,cliScript:o=ga(),desktopExe:n}={}){if(n===void 0&&process.env.LOCALAPPDATA){let r=rt.win32.join(process.env.LOCALAPPDATA,"Programs","Antigravity","Antigravity.exe");try{n=Gt(r,"antigravity.exe")}catch{}}return ma({gatewayPort:e?.gatewayPort,studioPort:e?.studioPort,nodeExe:Gt(t,"node.exe"),cliScript:Gt(o,"cli.mjs"),desktopExe:n?Gt(n,"antigravity.exe"):""})}async function Kr(e,{force:t=!1,probeUrl:o,fetchImpl:n,platform:r=process.platform,configPath:s=Be(),powershellExe:i=process.env.SystemRoot&&rt.win32.join(process.env.SystemRoot,"System32","WindowsPowerShell","v1.0","powershell.exe"),...a}={}){if(r!=="win32")return{ok:!1,unsupported:!0,reason:"The standalone tray requires Windows."};let l=await ge(e,{probeUrl:o,fetchImpl:n});if(l.detected&&!t)return{ok:!0,skipped:!0,managedByExternalRouter:!0,router:l};try{let c=mn(e,a),d=Gt(i,"powershell.exe"),m=rt.resolve(s),y=_t(rt.join(rt.dirname(m),"amp-tray.ps1"),"amp-tray.ps1");le(y,c);let g=pa(d,["-NoProfile","-ExecutionPolicy","Bypass","-WindowStyle","Hidden","-File",y],{windowsHide:!0,detached:!0,stdio:"ignore",env:{...process.env,AMP_CONFIG_PATH:m}});return await fa(g,"spawn"),g.unref(),{ok:!0,scriptPath:y}}catch(c){return{ok:!1,reason:c.code?`Could not launch the standalone tray (${c.code}).`:c.message}}}Te();var Q=process.argv.slice(2),ee=(Q[0]||"help").toLowerCase();function Xr(e){let t=Q.indexOf(e);return t>=0&&t+1<Q.length?Q[t+1]:""}function Qr(){console.log(`antigravity-multi-provider v${U}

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
  doctor [--repair] [--json]   Check AMP health, gateway version, env drift, and optionally repair
  help                         Show this help message

Options:
  --no-open                    Do not auto-launch browser when starting Studio
  --port <number>              Override listen port
  --redact                     Strip API keys when exporting portable config template
  --fetch                      Automatically fetch /v1/models after importing config
  --replace                    Replace existing providers/models on import instead of merging
`)}async function wa(){if(ee==="help"||ee==="--help"||ee==="-h"){Qr();return}if(ee==="--version"||ee==="-v"||ee==="version"){console.log(U);return}if(ee==="mcp"){await Promise.resolve().then(()=>(zr(),ba));return}if(ee==="sync-agy"){let e=N(),t=await _n(e,{standalone:Q.includes("--standalone")}),o=(Q.includes("--cli-only")?Xe:mt)(e,{gatewayUrl:t.url,useExternalRouter:t.routedVia==="external-router",persistEnv:!Q.includes("--no-persist-env")});console.log(JSON.stringify({...o,routedVia:t.routedVia},null,2)),o.ok||(process.exitCode=1);return}if(ee==="tray"){if(Q.includes("--print-script")&&process.platform==="win32"){process.stdout.write(mn(N()));return}let e=await Kr(process.platform==="win32"?N():{},{force:Q.includes("--force")});console.log(JSON.stringify(e,null,2)),e.ok||(process.exitCode=1);return}if(ee==="unsync-agy"){let e=(Q.includes("--cli-only")?Io:gt)(N());console.log(JSON.stringify(e,null,2)),e.ok||(process.exitCode=1);return}if(ee==="detect-local"){console.log(JSON.stringify(await vt(),null,2));return}if(ee==="test-tools"){let e=Q[1];if(!e||e.startsWith("--"))throw new Error("Usage: antigravity-multi-provider test-tools <model> [--json]");let t=await bt(N(),e);Ke(void 0,{model:t.model||e,providerName:t.providerName||"",kind:"tools",ok:t.ok,status:t.ok?200:422,latencyMs:t.latencyMs,error:t.error}),console.log(Q.includes("--json")?JSON.stringify(t,null,2):t.ok?`${t.model}: JSON tool call verified (${t.latencyMs}ms).`:`${e}: ${t.error}`),t.ok||(process.exitCode=1);return}if(ee==="export-config"){let e=Q[1]&&!Q[1].startsWith("--")?Yr.resolve(Q[1]):"";e||(console.error("Usage: antigravity-multi-provider export-config <output-file.json> [--redact]"),process.exit(1));let t=Q.includes("--redact"),o=dt(N(),{redact:t});le(e,JSON.stringify(o,null,2)+`
`),console.log(`Exported ${o.providers.length} provider(s) and ${o.customModels.length} model(s) to ${e} (redacted=${t}).`);return}if(ee==="import-config"){let e=Q[1]&&!Q[1].startsWith("--")?Yr.resolve(Q[1]):"";(!e||!Jr.existsSync(e))&&(console.error("Usage: antigravity-multi-provider import-config <bundle.json> [--fetch] [--replace]"),process.exit(1));let t=JSON.parse(Jr.readFileSync(e,"utf8")),o=Q.includes("--replace"),n=ut(t,void 0,{replace:o});if(console.log(`Imported ${n.importedProviders} provider(s) and ${n.importedModels} model(s).`),Q.includes("--fetch")){let r=await qe(n.saved);console.log(`Fetched ${r.fetchedCount} catalog model(s).`+(r.warnings.length?` Warnings: ${r.warnings.join("; ")}`:""))}return}if(ee==="doctor"){let e=N(),t=Q.includes("--repair"),n=t?await Oe(e,{force:!0,allowGatewayRestart:!0,ensureGateway:async()=>{let r=Number(e.gatewayPort)||18349;if(process.platform==="win32"&&!process.env.AMP_CONFIG_PATH&&Vt(r)){for(let s=0;s<20;s++)if(await new Promise(i=>setTimeout(i,150)),await Ee(void 0,r))return{running:!0,url:`http://127.0.0.1:${r}`}}return{running:!1,url:""}}}):await xe(e);if(Q.includes("--json"))console.log(JSON.stringify(n,null,2));else{let r=t?n.after:n;console.log(`AMP Doctor v${U}: ${r.ok?"OK":"ISSUES FOUND"}`),console.log(`  Gateway : ${r.gateway.running?`online v${r.gateway.version||"?"}`:"offline"} (${r.gateway.url||"disabled"})${r.gateway.versionMismatch?` [MISMATCH -> v${U}]`:""}`),console.log(`  Desktop : launcher=${r.desktop.launcherInSync?"ok":"drift"} env=${r.desktop.persistentEnvInSync?"ok":"drift"} apiKey=${r.desktop.hasApiKey?"set":"missing"} startup=${r.desktop.startupGatewayInSync?"ok":"missing"}`),console.log(`  Restart : ${r.restartRequired?`YES (${r.restartReason})`:"no"}`),t&&n.actions?.length&&console.log(`  Actions : ${n.actions.join("; ")}`),t&&n.errors?.length&&console.log(`  Errors  : ${n.errors.join("; ")}`);for(let s of r.issues)console.log(`  [${s.severity.toUpperCase()}] ${s.code}: ${s.message}`)}n.ok||(process.exitCode=1);return}if(ee==="status"){let e=N(),t=De(e),o=await xe(e);console.log(JSON.stringify({version:U,providers:t.providers,defaultModel:t.defaultModel,enabledModelsCount:t.customModels.filter(n=>n.enabled!==!1).length,cachedCatalogCount:t.cachedCatalogModels.length,studioPort:t.studioPort,gatewayPort:t.gatewayPort,agySync:Le(e),health:o},null,2));return}if(ee==="gateway"){let e=Xr("--port"),t=await St({host:"127.0.0.1",port:e?Number(e):void 0});console.log(`Antigravity Multi-Provider Gateway listening on ${t.url}`);return}if(ee==="studio"||ee==="serve"){let e=Xr("--port"),t=null;if(ee==="serve")try{t=await St({host:"127.0.0.1"}),console.log(`Universal Gateway listening on ${t.url}`)}catch(r){console.warn(`Gateway port unavailable (${r.message}); continuing with Studio.`)}let o=null,n=new At({ensureStudio:async()=>o,ensureGateway:async()=>(t||(t=await St({host:"127.0.0.1"})),{running:!0,url:t.url}),getGatewayStatus:()=>({running:!!t,url:t?t.url:""})});o=await go({host:"127.0.0.1",port:e?Number(e):void 0,mcpDispatcher:n,getGatewayInfo:()=>({running:!!t,url:t?t.url:""})}),console.log("Multi-Provider Studio ready at:"),console.log(`  ${o.authenticatedUrl}`),!Q.includes("--no-open")&&process.env.AMP_NO_BROWSER!=="1"&&mo(o.authenticatedUrl);return}console.error(`Unknown command: ${ee}`),Qr(),process.exit(1)}wa().catch(e=>{console.error("Error:",e.message||e),process.exit(1)});
