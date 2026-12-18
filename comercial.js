/* PORTELLA EVOLUTION 360 — Planos e Integrações Comerciais */
(()=>{
'use strict';
const nav=document.querySelector('.nav'),content=document.querySelector('.content');
if(!nav||!content||document.querySelector('#page-comercial'))return;
const btn=document.createElement('button');btn.dataset.page='comercial';btn.innerHTML='<b>R$</b> Planos e vendas';nav.appendChild(btn);
const page=document.createElement('section');page.id='page-comercial';page.className='hidden';
page.innerHTML=`
<div class="eyebrow">PORTELLA EVOLUTION 360 · NEGÓCIO</div>
<div class="section-head"><h3>PLANOS, ASSINATURAS E INTEGRAÇÕES</h3><span class="tag">Central comercial</span></div><div class="panel"><h3>Meu acesso</h3><p id="pe360-plan-status" class="muted">Consultando seu plano…</p><p id="pe360-upsell-note" class="notice">Os módulos avançados são liberados pelo plano Atleta Premium.</p><p class="notice"><a href="./termos.html">Termos de uso</a> · <a href="./privacidade.html">Política de privacidade</a></p></div>
<div class="panel">
 <h3>Estrutura de planos</h3>
 <p class="muted">Estratégia aprovada: lançamento por R$ 19,90 durante 30 dias. Preço regular planejado: R$ 29,90 por 30 dias, após validação. As cobranças permanecem desativadas.</p>
 <div class="pe-sales-grid">
  <article class="pe-sales-card"><span class="pe-sales-kicker">ENTRADA</span><h3>Aluno Free</h3><div class="pe-sales-price">Gratuito</div><p>Perfil do atleta, registro básico de treinos e acesso inicial à jornada.</p><ul><li>Cadastro e perfil</li><li>Registros essenciais</li><li>Conhecer a plataforma</li></ul><span class="tag">Aquisição de usuários</span></article>
  <article class="pe-sales-card pe-sales-featured"><span class="pe-sales-kicker">INDIVIDUAL</span><h3>Atleta Premium</h3><div class="pe-sales-price">R$ 19,90 <small style="font-size:12px;font-weight:600">/ 30 dias</small></div><p class="muted">Preço de lançamento aprovado. Depois da validação: R$ 29,90 / 30 dias.</p><p>Experiência avançada para acompanhar a evolução individual e transformar dados de treino em decisões.</p><ul><li>Tatame Memory 360</li><li>Gráficos e relatórios evolutivos</li><li>Diário, metas e histórico</li><li>Preparação, recuperação e desempenho</li><li>Relatórios e indicadores avançados</li></ul><span class="tag">Pagamento avulso · acesso por período configurado</span><button class="primary" type="button" disabled aria-disabled="true">Vendas em preparação — cobranças desativadas</button></article>
  <article class="pe-sales-card"><span class="pe-sales-kicker">PROFISSIONAL</span><h3>Academia / Professor</h3><div class="pe-sales-price">Preço a definir</div><p>Ferramentas para professores e academias acompanharem suas equipes.</p><ul><li>Painel do professor</li><li>Gestão de alunos e turmas</li><li>Acompanhamento de frequência</li><li>Relatórios da equipe</li></ul><span class="tag">Em desenvolvimento · não disponível para contratação</span></article>
 </div>
</div>
<div class="pe-sales-grid pe-sales-lower">
 <div class="panel"><h3>Canais de venda</h3><div class="pe-sales-row"><strong>Site oficial / página de vendas</strong><span class="tag">Publicado</span></div><p><a href="./vendas.html" target="_blank" rel="noopener">Abrir página pública de vendas</a></p><div class="pe-sales-row"><strong>Instagram e Facebook</strong><span class="tag">Divulgação</span></div><div class="pe-sales-row"><strong>WhatsApp Business</strong><span class="tag">Atendimento</span></div><div class="pe-sales-row"><strong>Plataformas de infoprodutos</strong><span class="tag">Avaliar taxas e recorrência</span></div><p class="notice">A publicação em cada canal será feita depois de termos checkout, termos e entrega de acesso configurados.</p></div>
 <div class="panel"><h3>Integrações de pagamento</h3><div class="pe-sales-row"><strong>InfinitePay</strong><span class="tag">Backend ativo</span></div><div class="pe-sales-row"><strong>Checkout seguro</strong><span class="tag">Desativado por decisão do titular</span></div><div class="pe-sales-row"><strong>Confirmação via payment_check</strong><span class="tag">Validação ativa</span></div><div class="pe-sales-row"><strong>API Key para link único e expiração em 24h</strong><span class="tag">Segredo obrigatório</span></div><div class="pe-sales-row"><strong>Renovação automática</strong><span class="tag">Não disponível · pagamento avulso</span></div><p class="notice">A integração de links, confirmação, ativação por prazo e tratamento de estorno foi publicada no Supabase. O checkout exige preço, duração e a API Key privada da InfinitePay; sem esses dados nenhuma cobrança é criada. O link é configurado para uso único e expiração em 24 horas.</p></div>
</div>
<div class="panel"><h3>Checklist para começar a vender</h3><div class="pe-sales-checks">
<label><input type="checkbox" disabled> Preço do Atleta Premium aprovado: R$ 19,90 / 30 dias no lançamento; R$ 29,90 depois</label>
<label><input type="checkbox" disabled> Aplicar bloqueios de recursos Premium e Academia no aplicativo</label>
<label><input type="checkbox" disabled> Criar página pública de apresentação e checkout</label>
<label><input type="checkbox" disabled> Configurar preços, testar checkout e validar confirmação de pagamento</label>
<label><input type="checkbox" disabled> Testar liberação e expiração automática dos acessos pagos</label>
<label><input type="checkbox" disabled> Finalizar identificação do responsável, canais de contato e revisão jurídica dos termos</label>
<label><input type="checkbox" disabled> Testar compra, renovação, falha de pagamento e reembolso</label>
</div></div>`;
content.appendChild(page);
const style=document.createElement('style');style.textContent=`
.pe-sales-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px;margin-top:14px}
.pe-sales-card{background:#fff;border:1px solid var(--line);border-radius:13px;padding:17px;min-width:0}
.pe-sales-card h3{margin:5px 0;color:var(--navy)}
.pe-sales-card p,.pe-sales-card li{font-size:13px;color:#59677d}
.pe-sales-card ul{padding-left:18px;min-height:112px}
.pe-sales-kicker{font-size:10px;letter-spacing:1.6px;font-weight:800;color:#9b7a36}
.pe-sales-price{font-size:22px;font-weight:800;color:var(--navy);margin:9px 0}
.pe-sales-featured{border:2px solid var(--gold);background:linear-gradient(180deg,#fffdf8,#fff)}
.pe-sales-lower{grid-template-columns:1fr 1fr;margin:14px 0}
.pe-sales-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 0;border-bottom:1px solid var(--line);font-size:13px}
.pe-sales-row:last-of-type{border:0}
.pe-sales-checks{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.pe-sales-checks label{font-size:13px;color:#526078}
.pe-sales-checks input{margin-right:8px;accent-color:var(--gold)}
@media(max-width:800px){.pe-sales-grid{grid-template-columns:1fr}.pe-sales-lower{grid-template-columns:1fr}.pe-sales-card ul{min-height:0}.pe-sales-checks{grid-template-columns:1fr}}
`;document.head.appendChild(style);
function renderPlanStatus(){const el=document.querySelector('#pe360-plan-status'),a=window.PE360_ACCESS;if(!el)return;if(!a){el.textContent='Entre na sua conta para consultar o plano.';return}if(a.isOwner||a.plan_code==='owner'){el.textContent='Proprietário · acesso total liberado · sem cobrança';const note=document.querySelector('#pe360-upsell-note');if(note)note.textContent='Sua conta de proprietário tem acesso irrestrito aos módulos para testes. Nenhuma assinatura ou pagamento é exigido.';return}const label=a.plan_code==='premium'?'Atleta Premium':a.plan_code==='academy'?'Academia / Professor':'Aluno Free';el.textContent=label+(a.expires_at?' · válido até '+new Date(a.expires_at).toLocaleDateString('pt-BR'):'')+(a.status==='active'?' · acesso ativo':' · sem plano pago ativo');}
window.addEventListener('pe360-access-updated',renderPlanStatus);renderPlanStatus();
page.addEventListener('click',async e=>{const b=e.target.closest('[data-checkout]');if(!b)return;const client=window.PE360_CLOUD;if(!client){alert('Serviço de conta indisponível.');return}b.disabled=true;b.textContent='Preparando pagamento…';try{const {data,error}=await client.functions.invoke('infinitepay-checkout',{body:{plan_code:b.dataset.checkout}});if(error){let message=error.message||'Não foi possível iniciar o pagamento.';try{const detail=await error.context.json();message=detail.error||message}catch{}throw new Error(message)}if(!data?.checkout_url)throw new Error('A plataforma não retornou um link de pagamento.');location.href=data.checkout_url}catch(err){alert(err.message);b.disabled=false;b.textContent=b.dataset.checkout==='athlete_premium'?'Assinar Atleta Premium':'Contratar plano Academia'}});
btn.addEventListener('click',()=>{document.querySelectorAll('[id^="page-"]').forEach(x=>x.classList.toggle('hidden',x!==page));document.querySelectorAll('[data-page]').forEach(x=>x.classList.toggle('active',x===btn));window.scrollTo({top:0,behavior:'smooth'})});
})();