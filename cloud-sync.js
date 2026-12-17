/* PORTELLA EVOLUTION 360 — Conta e sincronização na nuvem
   Supabase Auth + user_records (RLS por usuário). Nunca usar service_role no navegador. */
(()=>{'use strict';
const SUPABASE_URL='https://lauykczmfucznhbjxhvg.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_CVFHa78rE-PtOfXsOWHcQw_9E2pgxjU';
const $=s=>document.querySelector(s);
if(!window.supabase?.createClient){console.error('Supabase SDK não carregado');return}
const client=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
window.PE360_CLOUD=client;
window.PE360_ACCESS={plan_code:'free',status:'inactive',expires_at:null,hasPremium:false,has:(plan)=>plan==='free'};
const css=document.createElement('style');css.textContent=`
#pe360-auth-wall{position:fixed;inset:0;z-index:99999;background:rgba(9,18,34,.78);display:grid;place-items:center;padding:18px}
#pe360-auth-card{width:min(100%,440px);background:#fff;border-radius:18px;padding:24px;box-shadow:0 20px 70px #0005}
#pe360-auth-card h2{margin:0 0 6px;color:#101d35;font-size:22px}
#pe360-auth-card p{color:#718096;font-size:13px}
#pe360-auth-card .field{margin:12px 0}
#pe360-auth-card input{width:100%;padding:12px;border:1px solid #d8deea;border-radius:9px}
#pe360-auth-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
#pe360-auth-message{font-size:13px;min-height:20px;margin-top:10px;color:#9b6420}#pe360-consent-row{display:flex;align-items:flex-start;gap:9px;margin:12px 0;color:#526078;font-size:12px;line-height:1.4}#pe360-consent-row input{width:auto;margin-top:2px}
#pe360-cloud-status{display:inline-flex;align-items:center;gap:7px;border:1px solid #e3e7ee;border-radius:20px;padding:6px 10px;font-size:11px;color:#526078;background:#fff;margin-left:10px}
#pe360-cloud-status i{width:7px;height:7px;border-radius:50%;background:#c8a45a}
#pe360-cloud-account{display:flex;align-items:center;gap:7px}#pe360-export-data{border:1px solid #e3e7ee;background:#fff;color:#526078;border-radius:18px;padding:6px 9px;font-size:11px;font-weight:700}
@media(max-width:600px){#pe360-auth-card{padding:19px}#pe360-cloud-status{font-size:10px}}
`;document.head.appendChild(css);
const wall=document.createElement('div');wall.id='pe360-auth-wall';wall.innerHTML=`<div id="pe360-auth-card"><div class="eyebrow">PORTELLA EVOLUTION 360</div><h2>Sua evolução em todos os dispositivos.</h2><p>Entre ou crie sua conta para guardar treinos, técnicas, presença e conquistas na nuvem. Seus registros ficam privados na sua conta.</p><form id="pe360-auth-form"><div class="field"><label for="pe360-email">E-mail</label><input id="pe360-email" type="email" autocomplete="email" required placeholder="seu@email.com"></div><div class="field"><label for="pe360-password">Senha (mínimo de 6 caracteres)</label><input id="pe360-password" type="password" autocomplete="current-password" minlength="6" required placeholder="Sua senha"></div><div id="pe360-auth-actions"><button class="primary" type="submit" id="pe360-login">Entrar e sincronizar</button><button class="secondary" type="button" id="pe360-signup">Criar conta</button></div></form><label id="pe360-consent-row"><input type="checkbox" id="pe360-accept-terms"><span>Confirmo que tenho 18 anos ou mais e aceito os <a href="./termos.html" target="_blank" rel="noopener">Termos de Uso</a> e a <a href="./privacidade.html" target="_blank" rel="noopener">Política de Privacidade</a> para usar o aplicativo.</span></label><div id="pe360-auth-message" role="status"></div><button type="button" class="secondary" id="pe360-forgot" style="width:100%;margin-top:8px">Esqueci minha senha</button><button type="button" class="secondary" id="pe360-offline" style="width:100%;margin-top:8px">Continuar sem sincronização</button><p class="notice">Ao criar uma conta, talvez seja necessário confirmar o e-mail antes do primeiro acesso.</p></div>`;
document.body.appendChild(wall);
const top=$('.top');if(top){const acct=document.createElement('div');acct.id='pe360-cloud-account';acct.innerHTML='<span id="pe360-cloud-status"><i></i> Conta não conectada</span>';top.appendChild(acct)}
const status=(s)=>{const el=$('#pe360-cloud-status');if(el)el.innerHTML='<i></i>'+s};
const msg=s=>{$('#pe360-auth-message').textContent=s};
const nativeSet=Storage.prototype.setItem;let activeUser=null,syncing=false,debounce={},offline=false;
const premiumRecordKeys=new Set(["pe360_mapa_tecnico","pe360_preparacao_fisica","pe360_recuperacao","pe360_mentalidade","pe360_biblioteca","pe360_marcos_jornada","pe360_desafios","pe360_lutas","pe360_hall_conquistas","pe360_diario_aulas","pe360_academia_mensalidades","pe360_financeiro","pe360_competicoes"]);
const isPremiumRecordKey=key=>premiumRecordKeys.has(key);
const recordsTableForKey=key=>isPremiumRecordKey(key)?'pe360_premium_records':'user_records';
const mediaBucket='pe360-private-media',mediaUrlCache=new Map();
function isInlineMediaRecord(key,raw){try{if(key==='pe360_foto_perfil')return /^data:image\//i.test(String(raw||''));if(key==='pe360_professor_profile'){const p=JSON.parse(raw||'{}');return /^data:image\//i.test(String(p.foto||''))}return false}catch{return false}}
function dataUrlBlob(data){const parts=String(data).split(','),mime=(parts[0].match(/data:([^;]+)/)||[])[1]||'image/jpeg',bin=atob(parts[1]||''),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new Blob([bytes],{type:mime})}
async function uploadMedia(file,kind){if(!activeUser)throw new Error('Entre na sua conta para guardar a foto na nuvem.');if(!file||!/^image\/(jpeg|png|webp)$/i.test(file.type))throw new Error('Use uma imagem JPG, PNG ou WebP.');if(file.size>10*1024*1024)throw new Error('A imagem ultrapassa o limite de 10 MB.');const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg',path=activeUser.id+'/profile/'+kind+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;const {error}=await client.storage.from(mediaBucket).upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;const token='storage:'+mediaBucket+'/'+path;mediaUrlCache.delete(token);return token}
async function resolveMedia(token){if(!String(token||'').startsWith('storage:'))return token;const cached=mediaUrlCache.get(token);if(cached&&cached.until>Date.now())return cached.url;const raw=token.slice(8),slash=raw.indexOf('/');if(slash<1)throw new Error('Caminho de mídia inválido.');const bucket=raw.slice(0,slash),path=raw.slice(slash+1),{data,error}=await client.storage.from(bucket).createSignedUrl(path,3600);if(error)throw error;mediaUrlCache.set(token,{url:data.signedUrl,until:Date.now()+3300000});return data.signedUrl}
async function hydrateMedia(root=document){const nodes=[];if(root?.matches?.('img[data-pe360-media]'))nodes.push(root);if(root?.querySelectorAll)nodes.push(...root.querySelectorAll('img[data-pe360-media]'));await Promise.all(nodes.map(async img=>{const token=img.getAttribute('data-pe360-media');try{img.src=await resolveMedia(token);img.removeAttribute('data-pe360-media')}catch(e){console.warn('Mídia privada indisponível:',e.message)}}))}
async function removeMedia(token){if(!String(token||'').startsWith('storage:'))return;const raw=token.slice(8),slash=raw.indexOf('/');if(slash<1)return;const bucket=raw.slice(0,slash),path=raw.slice(slash+1);const {error}=await client.storage.from(bucket).remove([path]);if(error)throw error;mediaUrlCache.delete(token)}
async function migrateLocalMedia(){if(!activeUser)return;const avatar=localStorage.getItem('pe360_foto_perfil')||'';if(/^data:image\//i.test(avatar)){try{const token=await uploadMedia(dataUrlBlob(avatar),'athlete');nativeSet.call(localStorage,'pe360_foto_perfil',token)}catch(e){console.warn('Migração da foto do atleta adiada; original preservado:',e.message)}}const raw=localStorage.getItem('pe360_professor_profile');if(raw){try{const p=JSON.parse(raw);if(/^data:image\//i.test(String(p.foto||''))){const token=await uploadMedia(dataUrlBlob(p.foto),'professor');p.foto=token;nativeSet.call(localStorage,'pe360_professor_profile',JSON.stringify(p))}}catch(e){console.warn('Migração da foto do professor adiada; original preservado:',e.message)}}await hydrateMedia();window.dispatchEvent(new Event('pe360-media-updated'))}
window.PE360_MEDIA={upload:uploadMedia,resolve:resolveMedia,hydrate:hydrateMedia,remove:removeMedia,migrate:migrateLocalMedia};
function localKeys(){return Object.keys(localStorage).filter(k=>k.startsWith('pe360_')&&k!=='pe360_local_owner_id'&&!k.startsWith('pe360_sync_deleted_'))}
function deletedMarker(key){return 'pe360_sync_deleted_'+encodeURIComponent(key)}
async function pushDeleted(marker){const raw=localStorage.getItem(marker);if(!raw||!activeUser)return;const item=parse(raw);if(isPremiumRecordKey(item.key)&&!window.PE360_ACCESS?.hasPremium)return;const table=recordsTableForKey(item.key);const {error}=await client.from(table).upsert({owner_id:activeUser.id,namespace:'app',record_key:item.key,payload:{__pe360_deleted:true,deleted_at:item.deleted_at}},{onConflict:'owner_id,namespace,record_key'});if(error)throw error;nativeRemove.call(localStorage,marker)}
function parse(v){try{return JSON.parse(v)}catch{return v}}
function merge(a,b){if(Array.isArray(a)&&Array.isArray(b)){const m=new Map();[...a,...b].forEach(x=>m.set(JSON.stringify(x),x));return [...m.values()]}return b===undefined?a:b}
async function pushKey(key){if(!activeUser||syncing)return;if(isPremiumRecordKey(key)&&!window.PE360_ACCESS?.hasPremium)return;const raw=localStorage.getItem(key);if(raw===null||isInlineMediaRecord(key,raw))return;const table=recordsTableForKey(key);const {error}=await client.from(table).upsert({owner_id:activeUser.id,namespace:'app',record_key:key,payload:{value:parse(raw)}},{onConflict:'owner_id,namespace,record_key'});if(error)throw error}
async function recordPendingConsent(session){
 const pending=parse(localStorage.getItem('pe360_pending_consent')||'null');
 if(!pending||String(pending.email||'').toLowerCase()!==String(session?.user?.email||'').toLowerCase())return true;
 const rows=['terms','privacy','age_confirmation'].map(document_type=>({user_id:session.user.id,document_type,document_version:document_type==='terms'?'2026-12-17-v1':document_type==='privacy'?'2026-12-17-v1':'18plus-2026-12-17'}));
 const {error}=await client.from('pe360_user_consents').upsert(rows,{onConflict:'user_id,document_type,document_version'});
 if(error){console.warn('Registro de aceite pendente:',error);msg('Conta conectada. Não foi possível registrar o aceite agora; mantenha sua conexão e tente novamente.');return false}
 localStorage.removeItem('pe360_pending_consent');return true;
}
async function ensureConsent(session){
 const pending=parse(localStorage.getItem('pe360_pending_consent')||'null');
 if(pending&&String(pending.email||'').toLowerCase()===String(session?.user?.email||'').toLowerCase()){const saved=await recordPendingConsent(session);if(!saved)return false}
 const {data,error}=await client.from('pe360_user_consents').select('document_type,document_version').eq('user_id',session.user.id);
 if(error){msg('Não foi possível validar os aceites obrigatórios. Tente novamente.');return false}
 const accepted=new Set((data||[]).map(x=>x.document_type+':'+x.document_version));
 const required=['terms:2026-12-17-v1','privacy:2026-12-17-v1','age_confirmation:18plus-2026-12-17'];
 if(required.every(x=>accepted.has(x)))return true;
 if(!$('#pe360-accept-terms').checked){msg('Para continuar, confirme que tem 18 anos ou mais e aceite os Termos e a Política de Privacidade.');return false}
 localStorage.setItem('pe360_pending_consent',JSON.stringify({email:String(session.user.email||'').toLowerCase(),accepted_at:new Date().toISOString()}));
 return await recordPendingConsent(session);
}
async function refreshAccess(){
 if(!activeUser){window.PE360_ACCESS={plan_code:'free',status:'inactive',expires_at:null,hasPremium:false,has:(plan)=>plan==='free'};window.dispatchEvent(new Event('pe360-access-updated'));return}
 const {data,error}=await client.from('pe360_entitlements').select('plan_code,status,expires_at').eq('user_id',activeUser.id).maybeSingle();
 if(error){console.warn('Não foi possível consultar o plano:',error);return}
 const valid=!!data&&data.status==='active'&&(!data.expires_at||Date.parse(data.expires_at)>Date.now());
 const plan=valid?data.plan_code:'free';
 window.PE360_ACCESS={plan_code:plan,status:valid?'active':'inactive',expires_at:data?.expires_at||null,hasPremium:valid&&plan!=='free',has:(wanted)=>wanted==='free'||(valid&&(plan===wanted||(plan==='academy'&&wanted==='premium')))};
 window.dispatchEvent(new Event('pe360-access-updated'));
}
async function syncAll(){
 if(!activeUser||syncing)return false;syncing=true;status('Sincronizando…');
 try{
  const {data,error}=await client.from('user_records').select('record_key,payload,updated_at').eq('namespace','app');
  if(error)throw error;
  const remote=new Map((data||[]).map(x=>[x.record_key,x]));
  if(window.PE360_ACCESS?.hasPremium){const premiumResult=await client.from('pe360_premium_records').select('record_key,payload,updated_at').eq('namespace','app');if(premiumResult.error)throw premiumResult.error;for(const row of (premiumResult.data||[]))remote.set(row.record_key,row);}
  for(const marker of Object.keys(localStorage).filter(k=>k.startsWith('pe360_sync_deleted_'))){
   const item=parse(localStorage.getItem(marker)||'null');if(!item?.key)continue;if(isPremiumRecordKey(item.key)&&!window.PE360_ACCESS?.hasPremium)continue;
   const row=remote.get(item.key),remoteDeleted=row?.payload?.__pe360_deleted===true;
   const remoteStamp=row?.payload?.deleted_at||row?.updated_at||'';
   if(!row||(!remoteDeleted&&item.deleted_at>remoteStamp)||remoteDeleted&&item.deleted_at>remoteStamp){
    const table=recordsTableForKey(item.key);const {error:e}=await client.from(table).upsert({owner_id:activeUser.id,namespace:'app',record_key:item.key,payload:{__pe360_deleted:true,deleted_at:item.deleted_at}},{onConflict:'owner_id,namespace,record_key'});
    if(e)throw e;
    remote.set(item.key,{payload:{__pe360_deleted:true,deleted_at:item.deleted_at},updated_at:item.deleted_at});
   }
   nativeRemove.call(localStorage,marker);
  }
  let needsReload=false;
  for(const [key,row] of remote){
   if(row.payload?.__pe360_deleted===true){nativeRemove.call(localStorage,key);nativeRemove.call(localStorage,deletedMarker(key));continue}
   const value=row.payload?.value,raw=localStorage.getItem(key);
   if(raw===null){nativeSet.call(localStorage,key,JSON.stringify(value));needsReload=true;continue}
   const local=parse(raw),combined=merge(local,value);
   if(JSON.stringify(combined)!==JSON.stringify(local)){nativeSet.call(localStorage,key,JSON.stringify(combined));needsReload=true}
  }
  for(const key of localKeys()){
   if(isPremiumRecordKey(key)&&!window.PE360_ACCESS?.hasPremium)continue;
   const raw=localStorage.getItem(key);if(isInlineMediaRecord(key,raw))continue;
   const value=parse(raw),row=remote.get(key);
   if(row?.payload?.__pe360_deleted===true)continue;
   const cloud=row?.payload?.value;
   if(cloud===undefined||JSON.stringify(merge(value,cloud))!==JSON.stringify(cloud)){
    const table=recordsTableForKey(key);const {error:e}=await client.from(table).upsert({owner_id:activeUser.id,namespace:'app',record_key:key,payload:{value}},{onConflict:'owner_id,namespace,record_key'});
    if(e)throw e;
   }
  }
  await hydrateMedia();window.dispatchEvent(new Event('pe360-media-updated'));
  status('Nuvem sincronizada');
  if(needsReload&&!sessionStorage.getItem('pe360_sync_reloaded')){sessionStorage.setItem('pe360_sync_reloaded','1');location.reload();return true}
  sessionStorage.removeItem('pe360_sync_reloaded');return true;
 }catch(e){console.error('Falha na sincronização:',e);status('Falha na nuvem — dados locais preservados');msg('Não foi possível sincronizar: '+(e.message||'verifique sua conexão.'));return false}
 finally{syncing=false}
}
Storage.prototype.setItem=function(key,value){nativeSet.call(this,key,value);if(this===localStorage&&typeof key==='string'&&key.startsWith('pe360_')&&!key.startsWith('pe360_sync_deleted_'))nativeRemove.call(localStorage,deletedMarker(key));if(this===localStorage&&['pe360_foto_perfil','pe360_professor_profile'].includes(key)&&activeUser&&!syncing){setTimeout(()=>migrateLocalMedia().then(()=>syncAll()).catch(e=>console.warn('Mídia aguardando sincronização:',e.message)),250)}if(typeof key==='string'&&key.startsWith('pe360_')&&activeUser&&!syncing){clearTimeout(debounce[key]);debounce[key]=setTimeout(()=>pushKey(key).then(()=>status('Nuvem sincronizada')).catch(e=>{console.error(e);status('Aguardando conexão')}),500)}};
const nativeRemove=Storage.prototype.removeItem;
Storage.prototype.removeItem=function(key){nativeRemove.call(this,key);if(this===localStorage&&typeof key==='string'&&key.startsWith('pe360_')&&!key.startsWith('pe360_sync_deleted_')){const marker=deletedMarker(key),item={key,deleted_at:new Date().toISOString()};nativeSet.call(localStorage,marker,JSON.stringify(item));if(activeUser&&!syncing){clearTimeout(debounce[marker]);debounce[marker]=setTimeout(()=>pushDeleted(marker).then(()=>status('Nuvem sincronizada')).catch(e=>{console.error(e);status('Aguardando conexão')}),500)}}};
function showApp(){wall.style.display='none'}
function showOnline(){offline=false;showApp();if(activeUser){status('Conectado: '+(activeUser.email||'conta'));if(signout)signout.style.display='inline-block'}}
async function finishLogin(session){const incoming=session.user.id,storedOwner=localStorage.getItem('pe360_local_owner_id');if(storedOwner&&storedOwner!==incoming){activeUser=null;msg('Este aparelho ainda contém dados locais vinculados a outra conta. Entre primeiro na conta anterior e use Sair para sincronizar e limpar os dados locais, ou exporte os dados antes de trocar de conta.');await client.auth.signOut({scope:'local'});return}activeUser=session.user;status('Validando conta…');const consented=await ensureConsent(session);if(!consented){activeUser=null;await client.auth.signOut({scope:'local'});return}nativeSet.call(localStorage,'pe360_local_owner_id',incoming);status('Conectando…');await refreshAccess();await migrateLocalMedia();const synced=await syncAll();if(wall.style.display!=='none')showOnline();if(!synced)status('Conta conectada — sincronização pendente');}
$('#pe360-auth-form').addEventListener('submit',async e=>{e.preventDefault();const email=$('#pe360-email').value.trim(),password=$('#pe360-password').value;$('#pe360-login').disabled=true;msg('Entrando…');try{const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;await finishLogin(data.session)}catch(e){msg(e.message||'Não foi possível entrar.')}finally{$('#pe360-login').disabled=false}});
$('#pe360-signup').addEventListener('click',async()=>{const email=$('#pe360-email').value.trim(),password=$('#pe360-password').value;if(!$('#pe360-accept-terms').checked){msg('Confirme que tem 18 anos ou mais e aceite os Termos e a Política de Privacidade.');return}if(!email||password.length<6){msg('Informe um e-mail válido e uma senha com pelo menos 6 caracteres.');return}localStorage.setItem('pe360_pending_consent',JSON.stringify({email:email.toLowerCase(),accepted_at:new Date().toISOString()}));$('#pe360-signup').disabled=true;msg('Criando sua conta…');try{const {data,error}=await client.auth.signUp({email,password});if(error)throw error;if(data.session){await finishLogin(data.session)}else{msg('Conta criada. Confira seu e-mail para confirmar o cadastro e depois entre no aplicativo.')}}catch(e){msg(e.message||'Não foi possível criar a conta.')}finally{$('#pe360-signup').disabled=false}});
$('#pe360-forgot').addEventListener('click',async()=>{const email=$('#pe360-email').value.trim();if(!email){msg('Informe seu e-mail para receber o link de recuperação.');return}try{const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(error)throw error;msg('Se o e-mail estiver cadastrado, enviaremos um link para redefinir sua senha.');}catch(e){msg('Não foi possível solicitar a recuperação: '+e.message)}});
$('#pe360-offline').addEventListener('click',()=>{offline=true;showApp();if(signout)signout.style.display='none';status('Modo local — sem sincronização')});
async function boot(){try{const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session){await finishLogin(data.session)}else{status('Entre para sincronizar')}}catch(e){console.error(e);msg('A conexão está indisponível. Você pode continuar no modo local.')} }
let allowLocalClearAfterSignOut=false;
client.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY'){const next=prompt('Digite sua nova senha (mínimo de 6 caracteres):');if(next&&next.length>=6)client.auth.updateUser({password:next}).then(({error})=>msg(error?'Não foi possível atualizar a senha: '+error.message:'Senha atualizada com sucesso.')).catch(e=>msg(e.message));else msg('A senha precisa ter pelo menos 6 caracteres.');}if(event==='SIGNED_OUT'){activeUser=null;refreshAccess();wall.style.display='grid';if(signout)signout.style.display='none';status('Conta desconectada');if(allowLocalClearAfterSignOut){allowLocalClearAfterSignOut=false;for(const key of localKeys())localStorage.removeItem(key);nativeRemove.call(localStorage,'pe360_local_owner_id');sessionStorage.removeItem('pe360_sync_reloaded');location.reload()}else{const offlineButton=$('#pe360-offline');if(offlineButton&&localStorage.getItem('pe360_local_owner_id')){offlineButton.disabled=true;offlineButton.textContent='Dados locais vinculados à conta anterior';}msg('Sessão encerrada. Os dados locais foram preservados e permanecem vinculados à conta anterior. Entre com a mesma conta para acessá-los.')}}});
window.addEventListener('focus',()=>{if(activeUser){syncAll();refreshAccess()}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&activeUser){syncAll();refreshAccess()}});
const exportBtn=document.createElement('button');exportBtn.id='pe360-export-data';exportBtn.type='button';exportBtn.textContent='Exportar dados';exportBtn.addEventListener('click',async()=>{exportBtn.disabled=true;exportBtn.textContent='Preparando…';try{const local={};for(const key of Object.keys(localStorage)){if(key.startsWith('pe360_')&&key!=='pe360_local_owner_id'&&!key.startsWith('pe360_sync_deleted_')&&key!=='pe360_pending_consent')local[key]=parse(localStorage.getItem(key))}const result={exported_at:new Date().toISOString(),account:activeUser?{id:activeUser.id,email:activeUser.email}:null,local_data:local,cloud_data:{}};if(activeUser){const uid=activeUser.id;const requests=await Promise.all([client.from('user_records').select('record_key,payload,updated_at').eq('namespace','app'),client.from('pe360_social_posts').select('*').eq('author_id',uid),client.from('pe360_social_reactions').select('*').eq('user_id',uid),client.from('pe360_social_reports').select('*').eq('reporter_id',uid),client.from('pe360_social_messages').select('*').or('sender_id.eq.'+uid+',recipient_id.eq.'+uid),client.from('pe360_social_events').select('*').eq('organizer_id',uid),client.from('pe360_user_consents').select('*').eq('user_id',uid),client.from('pe360_entitlements').select('plan_code,status,starts_at,expires_at').eq('user_id',uid)]);const labels=['records','social_posts','social_reactions','social_reports','social_messages','social_events','consents','entitlement'];for(let i=0;i<requests.length;i++){if(requests[i].error)throw requests[i].error;result.cloud_data[labels[i]]=requests[i].data||[]}}const blob=new Blob([JSON.stringify(result,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='portella-evolution-360-dados-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);msg('Exportação concluída. Guarde o arquivo em local seguro.')}catch(err){alert('Não foi possível exportar todos os dados: '+err.message)}finally{exportBtn.disabled=false;exportBtn.textContent='Exportar dados'}});const accountBox=$('#pe360-cloud-account');if(accountBox)accountBox.appendChild(exportBtn);
const deleteBtn=document.createElement('button');deleteBtn.type='button';deleteBtn.className='secondary';deleteBtn.textContent='Excluir conta';deleteBtn.style.cssText='padding:6px 9px;font-size:11px;border-color:#e7c4c4;color:#9b2525';deleteBtn.addEventListener('click',async()=>{if(!activeUser){alert('Entre na sua conta para solicitar a exclusão.');return}if(prompt('Para confirmar, digite EXCLUIR MINHA CONTA:')!=='EXCLUIR MINHA CONTA')return;const password=prompt('Digite sua senha atual para confirmar a exclusão definitiva:');if(!password)return;if(!confirm('A exclusão remove sua conta, registros em nuvem e arquivos privados. Esta ação não pode ser desfeita. Deseja continuar?'))return;deleteBtn.disabled=true;deleteBtn.textContent='Excluindo…';try{const {data,error}=await client.functions.invoke('delete-account',{body:{confirmation:'EXCLUIR MINHA CONTA',password}});if(error){let message=error.message||'Não foi possível excluir a conta.';try{const detail=await error.context.json();message=detail.error||message}catch{}throw new Error(message)}if(!data?.success)throw new Error(data?.error||'A exclusão não foi confirmada pelo servidor.');activeUser=null;for(const key of Object.keys(localStorage)){if(key.startsWith('pe360_'))nativeRemove.call(localStorage,key)}sessionStorage.clear();await client.auth.signOut({scope:'local'});alert('Sua conta e os dados associados foram excluídos.');location.reload()}catch(err){alert(err.message);deleteBtn.disabled=false;deleteBtn.textContent='Excluir conta'}});if(accountBox)accountBox.appendChild(deleteBtn);
const signout=document.createElement('button');signout.className='secondary';signout.type='button';signout.textContent='Sair';signout.style.cssText='padding:5px 9px;font-size:11px;display:none';signout.addEventListener('click',async()=>{if(confirm('Deseja sair? Os registros já sincronizados continuarão na nuvem.')){try{const synced=await syncAll();if(!synced){alert('Não foi possível sincronizar tudo. Você continua conectado e seus dados locais foram preservados.');return}const pendingPremium=localKeys().some(key=>isPremiumRecordKey(key)&&!window.PE360_ACCESS?.hasPremium&&localStorage.getItem(key)!==null),pendingMedia=localKeys().some(key=>isInlineMediaRecord(key,localStorage.getItem(key)));if(pendingPremium||pendingMedia){allowLocalClearAfterSignOut=false;await client.auth.signOut();alert('Sua sessão foi encerrada. Há registros Premium ou fotos aguardando sincronização; os dados locais foram preservados e continuam vinculados a esta conta. Entre novamente com a mesma conta para acessá-los.');return}allowLocalClearAfterSignOut=true;await client.auth.signOut()}catch(e){allowLocalClearAfterSignOut=false;alert('Não foi possível concluir a sincronização antes de sair: '+e.message)}}});if(top)top.appendChild(signout);
boot();
})();