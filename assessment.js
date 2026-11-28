/* ID3 TECH Fast Assessment — offline-friendly, no third-party scripts or automatic transmission. */
(() => {
  'use strict';
  const questions = [
    {title:'Sistemas importantes', question:'Vocês sabem quais sistemas são essenciais para manter vendas e operação funcionando?', pillar:'Continuidade', advice:'Mapear sistemas e processos essenciais, definindo responsáveis.'},
    {title:'Acesso a sistemas', question:'Cada colaborador usa seu próprio acesso, com proteção extra nas contas importantes?', pillar:'Proteção de acessos', advice:'Revisar contas compartilhadas e ativar autenticação em dois fatores.'},
    {title:'Atualizações e falhas', question:'Existe uma rotina para atualizar computadores, sistemas e corrigir falhas de segurança?', pillar:'Prevenção', advice:'Criar rotina simples de atualizações e priorizar sistemas expostos.'},
    {title:'Backup e recuperação', question:'Os dados importantes têm backup e a recuperação já foi testada?', pillar:'Continuidade', advice:'Testar a restauração dos backups e estabelecer tempos de recuperação.'},
    {title:'Plano para incidentes', question:'Se um sistema parar ou ocorrer um ataque, sua equipe sabe quem acionar e o que fazer?', pillar:'Continuidade', advice:'Criar um plano enxuto de resposta a incidentes com contatos de emergência.'},
    {title:'Golpes e phishing', question:'Seu time recebe orientação prática para reconhecer e-mails falsos e tentativas de golpe?', pillar:'Pessoas', advice:'Realizar orientações periódicas e simulações proporcionais ao risco.'},
    {title:'Alertas e monitoramento', question:'Alguém acompanha alertas de segurança e comportamentos anormais nos principais sistemas?', pillar:'Prevenção', advice:'Definir responsáveis para alertas críticos e registros de incidentes.'},
    {title:'Responsabilidade e decisões', question:'Os responsáveis pela empresa e TI conversam sobre riscos, prioridades e investimentos de segurança?', pillar:'Governança', advice:'Levar riscos digitais para uma revisão periódica com os responsáveis pelo negócio.'}
  ];
  const answerOptions = [['Não / ainda não',0],['Parcialmente',2.5],['Sim / de forma regular',5]];
  const $ = id => document.getElementById(id);
  const form = $('assessmentForm');
  const questionWrap = $('questions');
  const escapeHTML = str => String(str).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  questions.forEach((q, i) => {
    const section = document.createElement('section');
    section.className='question-card';
    section.innerHTML = `<h3><span class="qnum">${String(i+1).padStart(2,'0')}.</span>${escapeHTML(q.question)}</h3><div class="options" role="group" aria-label="${escapeHTML(q.title)}">${answerOptions.map(([text,score])=>`<label class="option"><input type="radio" name="q${i}" value="${score}"><span>${escapeHTML(text)}</span></label>`).join('')}</div>`;
    questionWrap.appendChild(section);
  });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let report = '';
  function showStep(number) {
    for (let index = 1; index <= 3; index++) {
      const active = index === number;
      $('step' + index).classList.toggle('active', active);
      const item = $('menu' + index);
      item.classList.toggle('current', active);
      if (active) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    }
    form.hidden = number === 3;
    const title = $('step' + number).querySelector('h2');
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
    $('avaliacao').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }
  function validateCompany() {
    const fields = [...$('step1').querySelectorAll('input[required],select[required]')];
    for (const field of fields) {
      if (field.tagName === 'INPUT') field.value = field.value.trim();
      if (!field.reportValidity()) {
        field.focus();
        return false;
      }
    }
    return true;
  }
  function updateProgress(){
    const count=questions.filter((q,i)=>form.querySelector(`input[name="q${i}"]:checked`)).length;
    $('progressLabel').textContent=`${count} de ${questions.length} perguntas`;
    $('progressFill').value = count;
    $('validationMsg').textContent='';
  }
  form.addEventListener('change',e=>{if(e.target.type==='radio')updateProgress()});
  $('start').addEventListener('click',()=>{if(validateCompany())showStep(2)});
  $('backTo1').addEventListener('click',()=>showStep(1));
  $('backTo2').addEventListener('click',()=>showStep(2));
  $('calculate').addEventListener('click',()=>{
    const answers=questions.map((q,i)=>form.querySelector(`input[name="q${i}"]:checked`));
    const missed=answers.findIndex(x=>!x);
    if(missed>=0){
      $('validationMsg').textContent=`Responda à pergunta ${missed+1} para continuar.`;
      const missing = questionWrap.children[missed];
      missing.querySelector('input').focus({ preventScroll: true });
      missing.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center' });
      return;
    }
    const values=answers.map(a=>Number(a.value));
    const average=values.reduce((sum,x)=>sum+x,0)/values.length;
    let level,summary;
    if(average<2){level='Atenção prioritária';summary='As respostas indicam controles importantes ainda não estruturados. Comece pelo que sustenta sua operação.';}
    else if(average<3.5){level='Em evolução';summary='Já existem iniciativas, mas há oportunidades práticas de fortalecimento e validação.';}
    else{level='Base mais estruturada';summary='Sua empresa declara controles relevantes. O próximo passo é validar o que funciona na prática.';}
    $('score').textContent=average.toFixed(1).replace('.',',');
    $('level').textContent=level;
    $('summary').textContent=summary;
    const lowest=values.map((score,i)=>({score,i})).sort((a,b)=>a.score-b.score).slice(0,3);
    $('tips').replaceChildren();
    const used=new Set();
    lowest.forEach(item=>{
      const tip=questions[item.i].advice;
      if(used.has(tip))return;
      used.add(tip);const li=document.createElement('li');li.textContent=tip;$('tips').appendChild(li);
    });
    const data=new FormData(form);
    const selected=idx=>{const v=values[idx];return answerOptions.find(x=>x[1]===v)[0];};
    report=[
      'ID3 TECH — Fast Assessment (autoavaliação inicial)',
      'Nome: '+data.get('nome'), 'Empresa: '+data.get('empresa'), 'E-mail: '+data.get('email'),
      'Setor: '+data.get('setor'), 'Função: '+data.get('cargo'),
      'Faturamento anual: '+data.get('faturamento'), 'Equipe: '+data.get('colaboradores'),
      'Pontuação declarada: '+average.toFixed(1).replace('.',',')+' de 5',
      'Classificação: '+level, '',
      ...questions.map((q,i)=>`${i+1}. ${q.title}: ${selected(i)}`),
      '', 'Solicito uma conversa para avaliação consultiva conforme o porte da empresa.'
    ].join('\n');
    const minimalMessage=[
      'Olá! Preenchi o Fast Assessment da ID3 TECH e gostaria de conversar.',
      'Empresa: '+data.get('empresa'), 'Contato: '+data.get('nome'),
      'E-mail: '+data.get('email'),
      'Pontuação inicial: '+average.toFixed(1).replace('.',',')+'/5 ('+level+').',
      'Poderiam orientar os próximos passos?'
    ].join('\n');
    $('sendWhatsapp').dataset.url='https://wa.me/5511982457213?text='+encodeURIComponent(minimalMessage);
    $('sendEmail').dataset.url='mailto:contato@id3.tech?subject='+encodeURIComponent('Fast Assessment | '+data.get('empresa'))+'&body='+encodeURIComponent(report);
    $('consentMsg').textContent = '';
    $('sendConsent').checked = false;
    $('copyReport').textContent = 'Copiar avaliação';
    $('manual-report')?.remove();
    showStep(3);
  });
  function authorizeSend(){
    if(!$('sendConsent').checked){$('consentMsg').textContent='Marque a autorização acima antes de compartilhar seus dados com a ID3 TECH.';$('sendConsent').focus();return false;}
    $('consentMsg').textContent='';return true;
  }
  $('sendWhatsapp').addEventListener('click',()=>{if(authorizeSend())window.open($('sendWhatsapp').dataset.url,'_blank','noopener,noreferrer')});
  $('sendEmail').addEventListener('click',()=>{if(authorizeSend())window.location.href=$('sendEmail').dataset.url});
  $('sendConsent').addEventListener('change',()=>{$('consentMsg').textContent=''});
  $('copyReport').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(report);
      $('copyReport').textContent = 'Avaliação copiada';
    } catch {
      const area = $('manual-report') || document.createElement('textarea');
      area.id = 'manual-report';
      area.value = report;
      area.readOnly = true;
      area.rows = 8;
      area.setAttribute('aria-label', 'Texto da avaliação para copiar');
      if (!area.isConnected) $('copyReport').closest('.report-actions').after(area);
      area.focus();
      area.select();
    }
  });
  document.body.classList.add('assessment-ready');
  updateProgress();

  /* Globo de partículas próprio, sem bibliotecas externas ou imagens de terceiros. */
  const canvas = document.querySelector('#network-canvas');
  const ctx = canvas.getContext('2d');
  if (ctx) {
    let width = 0;
    let height = 0;
    let visible = true;
    let frame = 0;
    let mouseX = 0;
    let mouseY = 0;
    let angle = 0.2;
    let previous = 0;
    const points = [];
    const count = 270;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - i / (count - 1) * 2;
      const radius = Math.sqrt(1 - y * y);
      points.push({ x: Math.cos(golden * i) * radius, y, z: Math.sin(golden * i) * radius });
    }
    const edges = [];
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const a = points[i], b = points[j];
        if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2 < 0.044) edges.push([i, j]);
      }
    }
    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion.matches) draw(0);
    }
    function draw(time) {
      if (!width || !height) return;
      const elapsed = previous ? Math.min(time - previous, 40) : 16;
      previous = time;
      if (!reducedMotion.matches) angle += elapsed * 0.000055;
      const r = Math.min(width * 0.335, height * 0.43);
      const cx = width * 0.51;
      const cy = height * 0.49;
      ctx.clearRect(0, 0, width, height);
      const halo = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.7);
      halo.addColorStop(0, 'rgba(57,111,207,.12)');
      halo.addColorStop(.45, 'rgba(57,111,207,.08)');
      halo.addColorStop(1, 'rgba(14,31,62,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.32);
      ctx.strokeStyle = 'rgba(104,145,224,.15)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.35, r * 0.53, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.rotate(1.1);
      ctx.strokeStyle = 'rgba(118,151,218,.09)';
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.3, r * 0.86, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      const yaw = angle + mouseX * 0.17;
      const tilt = 0.23 + mouseY * 0.1;
      const projected = points.map(point => {
        const x = point.x * Math.cos(yaw) - point.z * Math.sin(yaw);
        const z0 = point.x * Math.sin(yaw) + point.z * Math.cos(yaw);
        const y = point.y * Math.cos(tilt) - z0 * Math.sin(tilt);
        const z = point.y * Math.sin(tilt) + z0 * Math.cos(tilt);
        const scale = 3.1 / (3.1 - z * 0.32);
        return { x: cx + x * r * scale, y: cy + y * r * scale, z, scale };
      });
      for (const [i, j] of edges) {
        const a = projected[i], b = projected[j];
        const depth = (a.z + b.z) / 2;
        ctx.strokeStyle = 'rgba(101,153,247,' + (0.035 + (depth + 1) * 0.065) + ')';
        ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      projected.sort((a, b) => a.z - b.z).forEach(point => {
        const opacity = 0.12 + (point.z + 1) * 0.33;
        const size = (0.7 + (point.z + 1) * 0.7) * point.scale;
        ctx.fillStyle = 'rgba(147,185,255,' + opacity + ')';
        ctx.beginPath(); ctx.arc(point.x, point.y, size, 0, Math.PI * 2); ctx.fill();
      });
      const light = ctx.createRadialGradient(cx - r * .17, cy - r * .14, 2, cx, cy, r * .53);
      light.addColorStop(0, 'rgba(156,199,255,.24)');
      light.addColorStop(.3, 'rgba(94,147,240,.12)');
      light.addColorStop(1, 'rgba(79,130,240,0)');
      ctx.fillStyle = light; ctx.beginPath(); ctx.arc(cx, cy, r * .55, 0, Math.PI * 2); ctx.fill();
      if (!reducedMotion.matches && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function restart() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    new ResizeObserver(resize).observe(canvas);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => { visible = entries[0].isIntersecting; restart(); }).observe(canvas);
    } else restart();
    document.addEventListener('visibilitychange', restart);
    reducedMotion.addEventListener('change', restart);
    document.querySelector('.assessment-hero').addEventListener('pointermove', event => {
      const rect = canvas.getBoundingClientRect();
      mouseX = Math.max(-1, Math.min(1, (event.clientX - rect.left - rect.width / 2) / rect.width));
      mouseY = Math.max(-1, Math.min(1, (event.clientY - rect.top - rect.height / 2) / rect.height));
    }, { passive: true });
  }
})();
