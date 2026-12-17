/* PORTELLA EVOLUTION 360 — FINANCEIRO 360
   Livro-caixa local, fluxo mensal, metas e simulador de planos.
   Nenhum preço é enviado à InfinitePay até configuração e validação explícitas no backend.
*/
(()=>{'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=k=>{try{const v=JSON.parse(localStorage.getItem('pe360_f360_'+k)||'[]');return Array.isArray(v)?v.filter(x=>!x?.__pe360_deleted):v}catch{return []}};
const write=(k,v)=>localStorage.setItem('pe360_f360_'+k,JSON.stringify(v));
const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}, month=()=>today().slice(0,7);
const root=$('#page-financeiro'); if(!root)return;
const plansDefault=[
 {id:'free',name:'Aluno Free',price:0,fee:0,active:true,notes:'Acesso básico e relatórios essenciais'},
 {id:'premium',name:'Atleta Premium',price:29.90,fee:0,active:true,notes:'Recursos avançados e acompanhamento'},
 {id:'academy',name:'Academia / Professor',price:99.90,fee:0,active:true,notes:'Gestão de equipe e recursos para academia'}
];
const getPlans=()=>{const p=read('plans');return p.length?p:plansDefault};
const setPlans=p=>write('plans',p);
const style=document.createElement('style');style.textContent=`
.f360-tabs{display:flex;gap:7px;overflow:auto;margin:12px 0 16px}.f360-tab{white-space:nowrap;border:1px solid var(--line);background:#fff;color:var(--navy);padding:10px 13px;border-radius:9px}.f360-tab.active{background:var(--navy);color:#fff}
.f360-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0}.f360-kpi{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px}.f360-kpi small{color:var(--muted)}.f360-kpi strong{display:block;color:var(--navy);font-size:22px;margin-top:4px}
.f360-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.f360-form{display:grid;grid-template-columns:1fr 1fr;gap:9px}.f360-form .field{margin:0}.f360-wide{grid-column:1/-1}.f360-table{width:100%;border-collapse:collapse;font-size:13px}.f360-table th,.f360-table td{padding:10px 7px;border-bottom:1px solid var(--line);text-align:left}.f360-table th{color:var(--muted);font-weight:650}.f360-positive{color:#18794e}.f360-negative{color:#b42318}.f360-bar{height:9px;border-radius:20px;background:#edf0f4;overflow:hidden;margin:7px 0 13px}.f360-bar span{display:block;height:100%;background:var(--gold);border-radius:20px}.f360-note{font-size:12px;color:var(--muted)}.f360-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
@media(max-width:760px){.f360-kpis{grid-template-columns:1fr 1fr}.f360-grid{grid-template-columns:1fr}}@media(max-width:480px){.f360-form{grid-template-columns:1fr}.f360-wide{grid-column:auto}.f360-kpi strong{font-size:18px}}
`;document.head.appendChild(style);
root.innerHTML=`
<div class="eyebrow">Gestão, sustentabilidade e crescimento</div><div class="section-head"><h3>FINANCEIRO 360</h3><span class="tag">Painel do gestor</span></div>
<div class="f360-tabs" id="f360-tabs"><button class="f360-tab active" data-tab="painel">Visão geral</button><button class="f360-tab" data-tab="lancamentos">Lançamentos</button><button class="f360-tab" data-tab="planos">Planos e preços</button><button class="f360-tab" data-tab="estrategia">Estratégia financeira</button></div>
<section id="f360-painel" class="f360-view">
<div class="f360-kpis" id="f360-kpis"></div>
<div class="f360-grid"><div class="panel"><h3>Fluxo de caixa do mês</h3><div id="f360-flow"></div></div><div class="panel"><h3>Despesas por categoria</h3><div id="f360-categories"></div></div></div>
<div class="panel" style="margin-top:14px"><h3>Últimos movimentos</h3><div id="f360-recent"></div></div>
</section>
<section id="f360-lancamentos" class="f360-view hidden">
<div class="f360-grid"><div class="panel"><h3>Novo lançamento</h3><form id="f360-entry" class="f360-form">
<div class="field"><label>Tipo</label><select name="type"><option value="income">Receita</option><option value="expense">Despesa</option></select></div>
<div class="field"><label>Valor (R$)</label><input name="amount" type="number" min=".01" step=".01" required placeholder="0,00"></div>
<div class="field f360-wide"><label>Descrição</label><input name="description" required maxlength="100" placeholder="Ex.: mensalidade, inscrição, aluguel..."></div>
<div class="field"><label>Categoria</label><select name="category"><option>Mensalidades</option><option>Planos e assinaturas</option><option>Inscrições</option><option>Seminários e eventos</option><option>Equipamentos</option><option>Aluguel</option><option>Marketing</option><option>Taxas e tarifas</option><option>Equipe / professores</option><option>Transporte</option><option>Outros</option></select></div>
<div class="field"><label>Data</label><input name="date" type="date" value="${today()}" required></div>
<div class="field"><label>Status</label><select name="status"><option value="paid">Recebido / pago</option><option value="pending">Pendente</option></select></div>
<div class="field f360-wide"><label>Observação (opcional)</label><input name="notes" maxlength="180"></div>
<button class="primary f360-wide">Salvar lançamento</button></form></div>
<div class="panel"><h3>Filtros e exportação</h3><div class="field"><label>Mês</label><input id="f360-month" type="month" value="${month()}"></div><div class="field"><label>Tipo</label><select id="f360-filter"><option value="all">Todos</option><option value="income">Receitas</option><option value="expense">Despesas</option></select></div><div id="f360-period-summary"></div><div class="f360-actions"><button class="secondary" id="f360-export">Exportar CSV</button></div><p class="f360-note">O arquivo contém apenas os lançamentos financeiros registrados neste aparelho.</p></div></div>
<div class="panel" style="margin-top:14px"><h3>Livro-caixa</h3><div id="f360-ledger"></div></div>
</section>
<section id="f360-planos" class="f360-view hidden"><div class="panel"><h3>Catálogo comercial e simulador</h3><p class="f360-note">Valores abaixo são sugestões editáveis para planejamento. Alterá-los aqui não altera cobranças na InfinitePay.</p><div id="f360-plans"></div></div><div class="panel" style="margin-top:14px"><h3>Simulação de receita mensal</h3><div id="f360-projection"></div></div></section>
<section id="f360-estrategia" class="f360-view hidden">
<div class="f360-grid"><div class="panel"><h3>Metas e ponto de equilíbrio</h3><form id="f360-targets" class="f360-form">
<div class="field"><label>Meta de faturamento mensal (R$)</label><input name="target" type="number" min="0" step=".01"></div><div class="field"><label>Custos fixos mensais (R$)</label><input name="fixed" type="number" min="0" step=".01"></div><div class="field"><label>Reserva desejada (meses)</label><input name="reserve" type="number" min="0" step="1"></div><button class="primary f360-wide">Salvar metas</button></form><div id="f360-target-result"></div></div>
<div class="panel"><h3>Indicadores e prioridades</h3><div id="f360-insights"></div></div></div>
<div class="panel" style="margin-top:14px"><h3>Plano financeiro de execução</h3><ol><li>Registrar todas as receitas e despesas no mesmo dia.</li><li>Separar custos fixos, variáveis e taxas de pagamento.</li><li>Priorizar aquisição e retenção de alunos pagantes antes de ampliar custos.</li><li>Medir conversão de teste gratuito para Premium e cancelamentos.</li><li>Manter reserva operacional e revisar preços a cada trimestre.</li></ol><p class="f360-note">Estratégia inicial do produto. Não representa resultado garantido nem substitui conciliação contábil.</p></div>
</section>`;
let tab='painel';
function all(){return read('entries')}
function save(rows){write('entries',rows)}
function totals(rows){return rows.reduce((a,x)=>{const v=Number(x.amount)||0;if(x.status==='paid')a[x.type]+=v;else a.pending+=v;return a},{income:0,expense:0,pending:0})}
function render(){
 const rows=all(), m=month(), period=rows.filter(x=>(x.date||'').startsWith(m)), t=totals(period), balance=t.income-t.expense;
 const allT=totals(rows);
 $('#f360-kpis').innerHTML=[['Receitas recebidas',money(t.income),''],['Despesas pagas',money(t.expense),''],['Resultado do mês',money(balance),balance>=0?'f360-positive':'f360-negative'],['Contas pendentes',money(t.pending),'']].map(([l,v,c])=>'<div class="f360-kpi"><small>'+l+'</small><strong class="'+c+'">'+v+'</strong></div>').join('');
 $('#f360-flow').innerHTML='<p>Entradas <b class="f360-positive">'+money(t.income)+'</b></p><div class="f360-bar"><span style="width:'+(t.income+t.expense?100*t.income/(t.income+t.expense):0)+'%"></span></div><p>Saídas <b class="f360-negative">'+money(t.expense)+'</b></p><div class="f360-bar"><span style="width:'+(t.income+t.expense?100*t.expense/(t.income+t.expense):0)+'%"></span></div><p><b>Saldo:</b> '+money(balance)+'</p>';
 const cats={};period.filter(x=>x.type==='expense'&&x.status==='paid').forEach(x=>cats[x.category]=(cats[x.category]||0)+Number(x.amount));
 const vals=Object.entries(cats).sort((a,b)=>b[1]-a[1]),max=Math.max(1,...vals.map(x=>x[1]));
 $('#f360-categories').innerHTML=vals.length?vals.map(([k,v])=>'<div><small>'+esc(k)+' · '+money(v)+'</small><div class="f360-bar"><span style="width:'+(v/max*100)+'%"></span></div></div>').join(''):'<div class="empty">Sem despesas pagas neste mês.</div>';
 $('#f360-recent').innerHTML=rows.length?rows.slice().sort((a,b)=>b.created.localeCompare(a.created)).slice(0,6).map(x=>entryHTML(x,false)).join(''):'<div class="empty">Registre a primeira movimentação para iniciar seu controle.</div>';
 const mm=$('#f360-month')?.value||m,filter=$('#f360-filter')?.value||'all',filtered=rows.filter(x=>(x.date||'').startsWith(mm)&&(filter==='all'||x.type===filter)).sort((a,b)=>b.date.localeCompare(a.date));
 const pt=totals(rows.filter(x=>(x.date||'').startsWith(mm)));
 $('#f360-period-summary').innerHTML='<p>Receitas: <b class="f360-positive">'+money(pt.income)+'</b><br>Despesas: <b class="f360-negative">'+money(pt.expense)+'</b><br>Saldo: <b>'+money(pt.income-pt.expense)+'</b></p>';
 $('#f360-ledger').innerHTML=filtered.length?'<table class="f360-table"><thead><tr><th>Data / descrição</th><th>Categoria</th><th>Valor</th><th>Status</th><th></th></tr></thead><tbody>'+filtered.map(x=>'<tr><td>'+esc(x.date)+'<br>'+esc(x.description)+'</td><td>'+esc(x.category)+'</td><td class="'+(x.type==='income'?'f360-positive':'f360-negative')+'">'+(x.type==='income'?'+':'−')+money(x.amount)+'</td><td>'+ (x.status==='paid'?'Confirmado':'Pendente')+'</td><td><button class="secondary" data-del-entry="'+esc(x.id)+'">Excluir</button></td></tr>').join('')+'</tbody></table>':'<div class="empty">Nenhum lançamento neste filtro.</div>';
 renderPlans();renderStrategy();
}
function entryHTML(x,del){return '<div class="item"><strong>'+esc(x.description)+'</strong><span class="tag">'+(x.type==='income'?'Receita':'Despesa')+'</span><div class="muted">'+esc(x.date)+' · '+esc(x.category)+' · '+(x.status==='paid'?'Confirmado':'Pendente')+'</div><b class="'+(x.type==='income'?'f360-positive':'f360-negative')+'">'+money(x.amount)+'</b></div>'}
function renderPlans(){
 const p=getPlans();$('#f360-plans').innerHTML='<table class="f360-table"><thead><tr><th>Plano</th><th>Preço sugerido (R$)</th><th>Ativo no catálogo</th></tr></thead><tbody>'+p.map(x=>'<tr><td><b>'+esc(x.name)+'</b><br><small>'+esc(x.notes||'')+'</small></td><td><input type="number" min="0" step=".01" data-plan-price="'+esc(x.id)+'" value="'+Number(x.price).toFixed(2)+'" style="width:110px;padding:7px;border:1px solid var(--line);border-radius:7px"></td><td><input type="checkbox" data-plan-active="'+esc(x.id)+'" '+(x.active?'checked':'')+'></td></tr>').join('')+'</tbody></table><div class="f360-actions"><button class="primary" id="f360-save-plans">Salvar preços de planejamento</button></div><p class="f360-note">Os preços ficam neste aparelho. Antes de cobrar, precisam ser configurados também no catálogo seguro do Supabase.</p>';
 const premium=p.find(x=>x.id==='premium')?.price||0,academy=p.find(x=>x.id==='academy')?.price||0;
 $('#f360-projection').innerHTML='<div class="f360-grid"><div class="field"><label>Atletas Premium (quantidade)</label><input id="f360-count-premium" type="number" min="0" value="50"></div><div class="field"><label>Academias (quantidade)</label><input id="f360-count-academy" type="number" min="0" value="5"></div></div><div id="f360-projection-result" class="f360-kpi"></div>';
 const calc=()=>{$('#f360-projection-result').innerHTML='<small>Faturamento bruto mensal estimado</small><strong>'+money((Number($('#f360-count-premium').value)||0)*premium+(Number($('#f360-count-academy').value)||0)*academy)+'</strong><p class="f360-note">Estimativa antes de taxas, impostos, inadimplência, cancelamentos e custos.</p>'};
 $('#f360-count-premium').oninput=calc;$('#f360-count-academy').oninput=calc;calc();
 $('#f360-save-plans').onclick=()=>{const p=getPlans().map(x=>({...x,price:Number($('[data-plan-price="'+x.id+'"]').value)||0,active:$('[data-plan-active="'+x.id+'"]').checked}));setPlans(p);renderPlans();alert('Preços de planejamento salvos neste aparelho. O checkout não foi alterado.')};
}
function renderStrategy(){
 const cfg=read('targets')[0]||{target:5000,fixed:1500,reserve:3},form=$('#f360-targets');if(!form)return;
 ['target','fixed','reserve'].forEach(k=>{if(form.elements[k]&&!form.elements[k].value)form.elements[k].value=cfg[k]});
 const t=totals(all().filter(x=>x.status==='paid'&&(x.date||'').startsWith(month())));
 const target=Number(cfg.target)||0, fixed=Number(cfg.fixed)||0;
 $('#f360-target-result').innerHTML='<p>Faturamento recebido no mês: <b>'+money(t.income)+'</b></p><p>Falta para a meta: <b>'+money(Math.max(0,target-t.income))+'</b></p><p>Ponto de equilíbrio simplificado: <b>'+money(fixed)+'</b> em receitas antes de custos variáveis e tributos.</p><p>Reserva operacional desejada: <b>'+money(fixed*(Number(cfg.reserve)||0))+'</b></p>';
 const p=getPlans(),pr=p.find(x=>x.id==='premium')?.price||0,ac=p.find(x=>x.id==='academy')?.price||0;
 const need=pr>0?Math.ceil(fixed/pr):0;
 $('#f360-insights').innerHTML='<p>Meta de receita: <b>'+money(target)+'</b></p><p>Com o preço de planejamento atual, seriam necessários <b>'+need+'</b> atletas Premium para cobrir os custos fixos, sem considerar outras receitas.</p><p>Preço Premium atual no simulador: <b>'+money(pr)+'</b></p><p>Preço Academia atual no simulador: <b>'+money(ac)+'</b></p><p class="f360-note">Indicadores são estimativas gerenciais; revise taxas, impostos, inadimplência e custos reais.</p>';
}
$('#f360-entry').addEventListener('submit',e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));const rows=all();rows.unshift({id:crypto.randomUUID(),...d,amount:Number(d.amount),created:new Date().toISOString()});save(rows);e.currentTarget.reset();e.currentTarget.elements.date.value=today();render();alert('Lançamento salvo neste aparelho.')});
$('#f360-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;document.querySelectorAll('.f360-tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.f360-view').forEach(x=>x.classList.toggle('hidden',x.id!=='f360-'+tab));render()});
$('#f360-month').addEventListener('change',render);$('#f360-filter').addEventListener('change',render);
$('#f360-ledger').addEventListener('click',e=>{const b=e.target.closest('[data-del-entry]');if(!b)return;const rows=all().filter(x=>x.id!==b.dataset.delEntry);save(rows);render()});
$('#f360-export').addEventListener('click',()=>{const rows=all(),head=['Data','Tipo','Descrição','Categoria','Valor','Status','Observação'];const csv=[head,...rows.map(x=>[x.date,x.type,x.description,x.category,x.amount,x.status,x.notes||''])].map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='portella-evolution-financeiro-'+today()+'.csv';a.click();URL.revokeObjectURL(url)});
$('#f360-targets').addEventListener('submit',e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));write('targets',[{target:Number(d.target),fixed:Number(d.fixed),reserve:Number(d.reserve)}]);renderStrategy();alert('Metas salvas neste aparelho.')});
render();
})();