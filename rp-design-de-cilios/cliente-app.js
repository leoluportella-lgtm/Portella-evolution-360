(()=>{"use strict";
const SB="https://kgcqnaxqrmljvsjjqhtb.supabase.co";
const KEY="sb_publishable_rJFgg_SWm5D_kMJuucmO-w_M9_Hs_34";
const $=id=>document.getElementById(id);
let studioId=null,serviceId=null,selected=new Set();
const STORE="rp_customer_requests_v2";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function rpc(name,args){const r=await fetch(SB+"/rest/v1/rpc/"+name,{method:"POST",headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+KEY},body:JSON.stringify(args||{})});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.message||data.details||"Não foi possível concluir. Tente novamente.");return data}
function message(msg,ok=false){const el=$("status");el.textContent=msg;el.style.display="block";el.classList.toggle("success",ok)}
function readRequests(){try{return JSON.parse(localStorage.getItem(STORE)||"[]")}catch{return[]}}
function saveRequest(x){const rows=readRequests().filter(y=>y.id!==x.id);rows.unshift(x);localStorage.setItem(STORE,JSON.stringify(rows.slice(0,10)))}
function showRequest(a){$("myRequest").classList.add("visible");$("requestDetails").innerHTML='<div class="request-row"><strong>Solicitação enviada</strong><p>Pedido: '+esc(a.appointment_id)+'</p><p>Serviço: Aplicação de tufinhos</p><p>Dia solicitado: '+esc(a.requested_date||"A combinar")+'</p><p>Tamanhos: '+esc((a.lash_lengths_mm||[]).join(", "))+' mm</p><p>Status: <strong>'+esc(a.status_label||"Aguardando confirmação da Rebeca")+'</strong></p><p class="hint">A Rebeca entrará em contato pelo WhatsApp para combinar o horário.</p></div>'}
async function refreshSaved(){const rows=readRequests();if(!rows.length)return;const x=rows[0];try{const r=await rpc("rp_customer_appointment",{p_appointment_id:x.appointment_id,p_access_code:x.access_code});if(r&&r[0]){const a=r[0];showRequest({...x,status_label:({pending:"Aguardando confirmação",confirmed:"Confirmado",completed:"Concluído",cancelled:"Cancelado",expired:"Solicitação expirada"})[a.status]||a.status})}}catch(e){showRequest(x)}}
async function init(){try{const p=await rpc("rp_public_profile",{});const profile=Array.isArray(p)?p[0]:null;if(!profile)throw new Error("O perfil da Rebeca ainda não está disponível.");studioId=profile.studio_id;if(profile.accepting_bookings===false){$("send").disabled=true;message("Os agendamentos estão temporariamente pausados. Fale diretamente com a Rebeca.");return}
const services=await rpc("get_public_services",{p_studio_id:studioId});const active=(services||[]).filter(x=>x.active!==false);const match=active.find(x=>/tufinh/i.test(x.name||""))||(active.length===1?active[0]:null);if(!match)throw new Error("O serviço de aplicação de tufinhos ainda não está disponível. Avise a Rebeca.");serviceId=match.id;
$("date").min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
await refreshSaved();
}catch(e){message(e.message);$("send").disabled=true}}
document.querySelectorAll("[data-mm]").forEach(b=>b.addEventListener("click",()=>{const n=Number(b.dataset.mm);if(selected.has(n)){selected.delete(n);b.classList.remove("selected")}else if(selected.size<8){selected.add(n);b.classList.add("selected")}else message("Escolha no máximo 8 tamanhos.",false)}));
$("bookingForm").addEventListener("submit",async e=>{e.preventDefault();const btn=$("send");try{if(!studioId||!serviceId)throw new Error("O agendamento ainda está carregando. Aguarde um instante.");if(!selected.size)throw new Error("Selecione pelo menos um tamanho de tufinho.");const name=$("name").value.trim(),phone=$("phone").value.trim(),date=$("date").value;if(name.length<2||phone.replace(/\D/g,"").length<10||!date)throw new Error("Confira seu nome, WhatsApp e dia desejado.");
btn.disabled=true;btn.textContent="Enviando…";
const slots=await rpc("get_available_slots",{p_studio_id:studioId,p_service_id:serviceId,p_date:date});if(!Array.isArray(slots)||!slots.length)throw new Error("Não há disponibilidade nessa data. Escolha outro dia para solicitar.");
const slot=slots[0].slot_start;
const noteParts=["HORÁRIO NÃO ESCOLHIDO PELA CLIENTE. Data solicitada: "+date+". Rebeca deve combinar o horário diretamente pelo WhatsApp.",$("note").value.trim()].filter(Boolean);
const result=await rpc("request_appointment_portal",{p_studio_id:studioId,p_service_id:serviceId,p_full_name:name,p_phone:phone,p_starts_at:slot,p_client_note:noteParts.join("\n"),p_lash_lengths_mm:Array.from(selected).sort((a,b)=>a-b),p_lash_thickness_mm:null});
if(!Array.isArray(result)||!result[0]||!result[0].appointment_id||!result[0].access_code)throw new Error("O sistema não confirmou o registro do pedido. Tente novamente.");
const rec={appointment_id:result[0].appointment_id,access_code:result[0].access_code,requested_date:date,lash_lengths_mm:Array.from(selected).sort((a,b)=>a-b),status_label:"Aguardando confirmação da Rebeca"};
saveRequest(rec);showRequest(rec);message("Solicitação registrada! A Rebeca recebeu seu pedido e combinará o horário pelo WhatsApp.",true);
$("bookingForm").reset();selected.clear();document.querySelectorAll("[data-mm]").forEach(x=>x.classList.remove("selected"));
}catch(err){message(err.message)}finally{btn.disabled=false;btn.textContent="Enviar solicitação"}});
const help={agendar:"Preencha seu nome, WhatsApp, escolha o dia desejado e marque os tamanhos dos tufinhos. Depois toque em Enviar solicitação. Não é necessário escolher serviço ou horário.",tamanhos:"Marque os tamanhos em milímetros que deseja combinar no seu efeito. Você pode selecionar até 8 opções entre 8 mm e 20 mm. Se tiver dúvida, deixe uma observação para a Rebeca.",confirmacao:"Depois de enviar, seu pedido fica registrado. A Rebeca vai entrar em contato pelo WhatsApp para combinar o horário e confirmar o atendimento."};
document.querySelectorAll("[data-help]").forEach(b=>b.addEventListener("click",()=>{$("atlasReply").textContent=help[b.dataset.help]||help.agendar}));
if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(()=>{});
init();
})();