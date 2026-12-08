/* Exemplo RedVisual: dados fictícios, guardados só no navegador. */
(function(){
  const KEY = "rv.duda-neves.v1";
  const pad = n => String(n).padStart(2, "0");
  const ymd = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  const dia = n => { const d = new Date(); d.setDate(d.getDate()+n); return ymd(d); };
  const agoraISO = () => new Date().toISOString();

  function dadosReais(){
    const x = new XMLHttpRequest();
    x.open("GET", (document.currentScript && document.currentScript.dataset.dados) || "../dados-lyslie.json", false);
    x.send(null);
    return JSON.parse(x.responseText);
  }

  function seed(){
    const R = dadosReais();
    const geral = { ...R.geral, servicos: R.catalogo.servicos || R.geral.servicos, profissionais: R.catalogo.profissionais || R.geral.profissionais, anamneseAtiva: true };
    const sv = geral.servicos.filter(s => !s.combo);
    const prof = (geral.profissionais[0] || {}).id || "";
    const S = n => sv[n % sv.length];
    const nomes = ["Ana Luiza Rocha","Bruna Costa","Lívia Martins","Paula Ramos","Carla Dias","Fernanda Lopes","Júlia Neves","Renata Alves","Camila Prado","Marina Teles"];
    const clientes = {};
    nomes.forEach((nome, i) => clientes["c"+(i+1)] = { nome, telefone: "(00) 90000-00"+pad(i+1), obs: "", criadoEm: dia(-60+i) });
    const ag = (cid, s, data, hora, status) => ({ clienteId: cid, profId: s.profId || prof, divisao: [], servicos: [{ id: s.id, nome: s.nome, preco: s.preco, duracao: s.duracao }], servicoId: s.id, servicoNome: s.nome, domicilio: null, data, hora, valor: s.preco, duracao: s.duracao, obs: "", status, ...(status === "concluido" ? { pago: { valor: s.preco, forma: "Pix" } } : {}), criadoEm: agoraISO() });
    const agendamentos = {
      a1: ag("c1", S(2), dia(0), "08:00", "concluido"),
      a2: ag("c2", S(0), dia(0), "14:00", "confirmado"),
      a3: ag("c3", S(1), dia(0), "14:00", "confirmado"),
      a4: ag("c4", S(3), dia(0), "17:30", "agendado"),
      a5: ag("c5", S(2), dia(1), "08:00", "confirmado"),
      a6: ag("c6", S(4), dia(1), "17:00", "agendado"),
      a7: ag("c7", S(0), dia(2), "11:00", "agendado"),
      a8: ag("c8", S(1), dia(-3), "09:00", "concluido"),
      a9: ag("c9", S(2), dia(-5), "10:00", "concluido"),
      a10: ag("c2", S(2), dia(-16), "09:00", "concluido"),
      a11: ag("c2", S(0), dia(-47), "10:30", "concluido"),
      a12: ag("c1", S(1), dia(-21), "08:00", "concluido"),
      a13: ag("c4", S(2), dia(-9), "18:30", "concluido"),
      a14: ag("c6", S(0), dia(-12), "19:00", "concluido"),
      a15: ag("c10", S(1), dia(-2), "09:30", "concluido")
    };
    const anam = { nascimento: "1995-04-12", alergias: "Não", gestante: "Não", medicamentos: "Não", acidos: "Não", pele: "Não", sensivel: "Sim", micro: "Não", antes: "Sim, sem reação", reacao: "Não", olhos: "Não", lentes: "Sim", dorme: "De lado, direito", sol: "Não", obs: "", preenchidoEm: dia(-47) };
    clientes.c2.anamnese = anam;
    const caixa = {}; let n = 0;
    [[0,"Ana Luiza Rocha",S(2).preco,"Pix"],[-1,"Lívia Martins",S(1).preco,"Pix"],[-2,"Marina Teles",S(1).preco,"Cartão de débito"],[-3,"Renata Alves",S(1).preco,"Cartão de crédito"],[-5,"Camila Prado",S(2).preco,"Pix"],[-9,"Paula Ramos",S(2).preco,"Cartão de crédito"],[-12,"Fernanda Lopes",S(0).preco,"Pix"],[-16,"Bruna Costa",S(2).preco,"Pix"],[-18,"Júlia Neves",S(4).preco,"Dinheiro"],[-21,"Ana Luiza Rocha",S(1).preco,"Pix"],[-23,"Carla Dias",S(3).preco,"Pix"]]
      .forEach(([d, nome, v, forma]) => caixa["e"+(++n)] = { tipo: "entrada", data: dia(d), valor: v, bruto: v, forma, categoria: "Atendimento", profId: prof, descricao: nome });
    [[-4,"Material","Fios, cola e descartáveis",85],[-10,"Marketing","Impulsionamento no Instagram",50],[-20,"Contas","Energia",96.4]]
      .forEach(([d, cat, desc, v]) => caixa["e"+(++n)] = { tipo: "saida", data: dia(d), valor: v, categoria: cat, profId: "", descricao: desc });
    const acompanhamentos = {
      r1: { clienteId: "c8", agendamentoId: "a8", profId: prof, servicoId: S(1).id, servicoNome: S(1).nome, feito: false, tipo: "retorno", data: dia(0) },
      r2: { clienteId: "c9", agendamentoId: "a9", profId: prof, servicoId: S(2).id, servicoNome: S(2).nome, feito: false, tipo: "retorno", data: dia(2) }
    };
    const secretaria = { ...R.secretaria, ativo: true, teste: [], inicio: dia(-30), ultimaRodada: agoraISO() };
    return {
      config: { geral, secretaria },
      publico: { catalogo: { ...R.catalogo, atualizadoEm: agoraISO() }, agenda: { ocupados: {} } },
      clientes, agendamentos, caixa, acompanhamentos, reservas: {}, pedidos: {}, pedidos_site: {},
      avisos: { v1: { tipo: "agendou", nome: "Marina Teles", telefone: "(00) 90000-0010", servico: S(0).nome, data: dia(3), hora: "09:30", criadoEm: agoraISO() } },
      secretaria_envios: {}, secretaria_retornos: {}
    };
  }

  const COLS = ["config","publico","clientes","agendamentos","caixa","acompanhamentos","reservas","pedidos","pedidos_site","avisos","secretaria_retornos","secretaria_envios","sistema"];
  let store;
  try { store = JSON.parse(localStorage.getItem(KEY)); } catch(e){}
  if (!store || !store.config) store = seed();
  COLS.forEach(c => store[c] = store[c] || {});
  // horários ocupados que o catálogo público enxerga (sem nome), no mesmo formato do motor: "prof|inicio|fim" em minutos
  function ocupados(){
    const m = h => { const [a, b] = String(h || "0:0").split(":").map(Number); return a * 60 + (b || 0); };
    const oc = {};
    for (const a of Object.values(store.agendamentos)) {
      if (["cancelado", "faltou"].includes(a.status)) continue;
      (oc[a.data] = oc[a.data] || []).push([a.profId || "", m(a.hora), m(a.hora) + (Number(a.duracao) || 60)].join("|"));
    }
    store.publico.agenda = { ocupados: oc, atualizadoEm: agoraISO() };
  }
  ocupados();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch(e){} };
  save();

  const subs = []; let n = 0;
  addEventListener("storage", e => { if (e.key !== KEY || !e.newValue) return; try { store = JSON.parse(e.newValue); COLS.forEach(c => store[c] = store[c] || {}); subs.forEach(f => f()); } catch(x){} });
  const notify = () => { save(); setTimeout(() => subs.forEach(f => f()), 0); };
  const clone = d => JSON.parse(JSON.stringify(d === undefined ? null : d));
  const novoId = () => Date.now().toString(36) + (++n).toString(36) + Math.random().toString(36).slice(2, 6);

  // o que o motor faz no sistema real: pedido do site vira agendamento + aviso na agenda
  function processaPedido(id){
    const p = store.pedidos_site[id];
    const geral = store.config.geral || {};
    const sv = (geral.servicos || []).find(s => s.id === p.servicoId) || {};
    let cid = Object.keys(store.clientes).find(k => (store.clientes[k].telefone || "").replace(/\D/g, "").slice(-8) === (p.telefone || "").replace(/\D/g, "").slice(-8));
    if (!cid) { cid = novoId(); store.clientes[cid] = { nome: p.nome, telefone: p.telefone, obs: "Cadastrada pelo site", criadoEm: dia(0) }; }
    const agId = novoId();
    store.agendamentos[agId] = { clienteId: cid, profId: sv.profId || p.profId || "", divisao: [], servicos: [{ id: sv.id || p.servicoId, nome: sv.nome || p.servicoNome, preco: sv.preco ?? null, duracao: p.duracao || sv.duracao || 60 }], servicoId: sv.id || p.servicoId, servicoNome: sv.nome || p.servicoNome, domicilio: null, data: p.data, hora: p.hora, valor: sv.preco ?? null, duracao: p.duracao || sv.duracao || 60, obs: "Agendado pelo site", status: "agendado", origem: "site", criadoEm: agoraISO() };
    store.pedidos_site[id] = { ...p, status: "feito", agId };
    store.avisos[novoId()] = { tipo: "agendou", nome: p.nome, telefone: p.telefone, servico: sv.nome || p.servicoNome, data: p.data, hora: p.hora, agId, criadoEm: agoraISO() };
    ocupados();
    notify();
  }

  function docRef(c, id){ return { id,
    set: async d => { store[c][id] = clone(d); notify(); },
    update: async d => { store[c][id] = {...store[c][id], ...clone(d)}; notify(); },
    delete: async () => { delete store[c][id]; notify(); },
    get: async () => ({id, exists: !!store[c][id], data: () => store[c][id]}),
    onSnapshot: cb => { const f = () => cb({id, exists: !!store[c][id], data: () => store[c][id]}); subs.push(f); f(); return () => {}; } }; }
  function q(c, filt){ return {
    doc: id => docRef(c, id || novoId()), orderBy: () => q(c, filt), limit: () => q(c, filt),
    where: (k, op, v) => q(c, d => op === ">=" ? d[k] >= v : op === "<=" ? d[k] <= v : op === "in" ? v.includes(d[k]) : d[k] === v),
    add: async d => { const id = novoId(); store[c][id] = clone(d); notify(); if (c === "pedidos_site") setTimeout(() => processaPedido(id), 1200); return docRef(c, id); },
    get: async () => { const docs = Object.entries(store[c]).filter(([i, d]) => !filt || filt(d)).map(([i, d]) => ({id: i, data: () => d, ref: docRef(c, i)})); return {docs, empty: !docs.length, size: docs.length, forEach: f => docs.forEach(f)}; },
    onSnapshot: cb => { const f = () => { const docs = Object.entries(store[c]).filter(([i, d]) => !filt || filt(d)).map(([i, d]) => ({id: i, data: () => d})); cb({docs, size: docs.length, empty: !docs.length, forEach: g => docs.forEach(g)}); }; subs.push(f); f(); return () => {}; } }; }
  const db = { collection: c => { store[c] = store[c] || {}; return q(c); }, doc: p => { const [c, i] = p.split("/"); store[c] = store[c] || {}; return docRef(c, i); }, settings(){}, enablePersistence: async () => {},
    batch(){ const ops = []; return {set: (r, d) => ops.push(() => r.set(d)), update: (r, d) => ops.push(() => r.update(d)), delete: r => ops.push(() => r.delete()), commit: async () => { for (const o of ops) await o(); }}; } };
  const SK = "rv.duda-neves.sessao"; let authCb = null;
  const sess = () => { try { const e = localStorage.getItem(SK); return {email: e || "exemplo@redvisual", uid: "demo"}; } catch(e){ return null; } };
  const auth = { setPersistence: async () => {}, get currentUser(){ return sess(); },
    onAuthStateChanged: cb => { authCb = cb; setTimeout(() => cb(sess()), 0); return () => {}; },
    signOut: async () => { try { localStorage.removeItem(SK); } catch(e){} if (authCb) authCb(null); },
    signInWithEmailAndPassword: async (e) => { try { localStorage.setItem(SK, String(e).trim().toLowerCase() || "demo@redvisual"); } catch(x){} if (authCb) authCb(sess()); return {user: sess()}; },
    sendPasswordResetEmail: async () => {} };
  const fs = () => db;
  fs.FieldValue = { serverTimestamp: () => agoraISO(), delete: () => undefined, increment: n => n };
  window.firebase = { initializeApp(){ return {}; }, apps: [1], auth: Object.assign(() => auth, {Auth: {Persistence: {LOCAL: 1}}}), firestore: fs };
  window.__DEMO = true;
  window.__demoReset = () => { try { localStorage.removeItem(KEY); localStorage.removeItem(SK); } catch(e){} };
})();
