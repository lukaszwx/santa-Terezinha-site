"use strict";

const chaveEventos = "santa-teresinha-demo-eventos-v1";
const chaveAvisos = "santa-teresinha-demo-avisos-v1";

// Estes itens são exemplos para a apresentação. Depois, a programação real pode entrar no painel.
const eventosDeExemplo = [
  { id: "evento-exemplo-1", titulo: "Encontro de oração", data: "2026-10-22", horario: "18:30", local: "Comunidade Santa Teresinha", descricao: "Um momento de oração e convivência com a comunidade.", demonstracao: true },
  { id: "evento-exemplo-2", titulo: "Roda de conversa e partilha", data: "2026-10-29", horario: "19:00", local: "Comunidade Santa Teresinha", descricao: "Um encontro aberto para conversar, escutar e caminhar juntos.", demonstracao: true },
  { id: "evento-exemplo-3", titulo: "Celebração comunitária", data: "2026-11-05", horario: "18:00", local: "Comunidade Santa Teresinha", descricao: "Uma oportunidade de reunir a comunidade em oração.", demonstracao: true }
];

const avisosDeExemplo = [
  { id: "aviso-exemplo-1", titulo: "Acompanhe a agenda da comunidade", data: "2026-10-15", descricao: "A programação publicada nesta página é demonstrativa. Consulte os responsáveis para confirmar datas e horários.", demonstracao: true },
  { id: "aviso-exemplo-2", titulo: "Um espaço aberto para você", data: "2026-10-14", descricao: "Quem deseja conhecer as atividades da comunidade pode acompanhar os próximos avisos por aqui.", demonstracao: true },
  { id: "aviso-exemplo-3", titulo: "Informações em um só lugar", data: "2026-10-13", descricao: "Este site reúne avisos, encontros e informações de localização da Comunidade Santa Teresinha.", demonstracao: true }
];

const listaEventos = document.querySelector("#lista-eventos");
const listaAvisos = document.querySelector("#lista-avisos");
const agendaVazia = document.querySelector("#agenda-vazia");
const modalFundo = document.querySelector("#modal-fundo");
const formularioItem = document.querySelector("#formulario-item");
const itensPainel = document.querySelector("#itens-painel");
const painelVazio = document.querySelector("#painel-vazio");
const campoId = document.querySelector("#item-id");
const campoTitulo = document.querySelector("#campo-titulo");
const campoData = document.querySelector("#campo-data");
const campoHorario = document.querySelector("#campo-horario");
const campoLocal = document.querySelector("#campo-local");
const campoDescricao = document.querySelector("#campo-descricao");
const mensagemToast = document.querySelector("#mensagem-toast");

let abaAtual = "eventos";
let temporizadorToast;

function criarId() {
  return `item-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function salvarLista(chave, itens) {
  try {
    // O navegador guarda os dados da demonstração neste aparelho.
    localStorage.setItem(chave, JSON.stringify(itens));
    return true;
  } catch (erro) {
    mostrarMensagem("Não foi possível salvar neste navegador.");
    return false;
  }
}

function lerLista(chave, exemplos) {
  try {
    const dadosSalvos = localStorage.getItem(chave);
    if (dadosSalvos === null) {
      salvarLista(chave, exemplos);
      return exemplos;
    }
    const itens = JSON.parse(dadosSalvos);
    return Array.isArray(itens) ? itens : exemplos;
  } catch (erro) {
    return exemplos;
  }
}

function pegarEventos() {
  return lerLista(chaveEventos, eventosDeExemplo);
}

function pegarAvisos() {
  return lerLista(chaveAvisos, avisosDeExemplo);
}

// Trata o conteúdo digitado como texto antes de inseri-lo no HTML.
function escaparHtml(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, caractere => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[caractere]);
}

function formatarData(data, opcoes = { day: "2-digit", month: "long", year: "numeric" }) {
  if (!data) return "Data a definir";
  const dataLocal = new Date(`${data}T12:00:00`);
  if (Number.isNaN(dataLocal.getTime())) return "Data a definir";
  return new Intl.DateTimeFormat("pt-BR", opcoes).format(dataLocal);
}

function formatarMesCurto(data) {
  return formatarData(data, { month: "short" }).replace(".", "");
}

function icone(nome) {
  return `<svg class="icone" aria-hidden="true"><use href="#icone-${nome}"></use></svg>`;
}

function mostrarMensagem(texto) {
  mensagemToast.textContent = texto;
  mensagemToast.classList.add("visivel");
  window.clearTimeout(temporizadorToast);
  temporizadorToast = window.setTimeout(() => mensagemToast.classList.remove("visivel"), 2700);
}

// Atualiza a agenda pública com os eventos salvos no navegador.
function desenharEventos() {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const eventosFuturos = pegarEventos()
    .filter(evento => new Date(`${evento.data}T12:00:00`) >= hoje)
    .sort((primeiro, segundo) => primeiro.data.localeCompare(segundo.data));

  agendaVazia.hidden = eventosFuturos.length > 0;
  listaEventos.innerHTML = eventosFuturos.map(evento => {
    const data = new Date(`${evento.data}T12:00:00`);
    const dia = Number.isNaN(data.getTime()) ? "--" : new Intl.DateTimeFormat("pt-BR", { day: "2-digit" }).format(data);
    const mes = formatarMesCurto(evento.data);
    const demonstracao = evento.demonstracao ? '<span class="evento-exemplo">Exemplo</span>' : "";
    return `<article class="evento-linha">
      <div class="evento-dia"><strong>${dia}</strong><span>${escaparHtml(mes)}</span></div>
      <div class="evento-detalhes"><h3>${escaparHtml(evento.titulo)}</h3><p><span>${icone("hora")}${escaparHtml(evento.horario || "Horário a definir")}</span><span>${icone("pin")}${escaparHtml(evento.local || "Local a definir")}</span></p></div>
      ${demonstracao}
    </article>`;
  }).join("");
}

function desenharAvisos() {
  const avisos = pegarAvisos().sort((primeiro, segundo) => segundo.data.localeCompare(primeiro.data));
  if (avisos.length === 0) {
    listaAvisos.innerHTML = '<p class="avisos-vazios">Nenhum aviso foi publicado ainda. Volte em breve para conferir as novidades.</p>';
    return;
  }
  listaAvisos.innerHTML = avisos.slice(0, 3).map(aviso => `
    <article class="aviso-card">
      <div class="aviso-data">${icone("calendario")} ${escaparHtml(formatarData(aviso.data))}</div>
      ${aviso.demonstracao ? '<span class="aviso-exemplo">Exemplo</span>' : ""}
      <h3>${escaparHtml(aviso.titulo)}</h3>
      <p>${escaparHtml(aviso.descricao)}</p>
    </article>`).join("");
}

function desenharPagina() {
  desenharEventos();
  desenharAvisos();
}

function abrirPainel() {
  modalFundo.hidden = false;
  document.body.classList.add("bloqueado");
  desenharPainel();
  document.querySelector("#fechar-painel").focus();
}

function fecharPainel() {
  modalFundo.hidden = true;
  document.body.classList.remove("bloqueado");
  esconderFormulario();
}

function alternarAba(aba) {
  abaAtual = aba;
  document.querySelectorAll(".aba").forEach(botao => {
    const selecionada = botao.dataset.aba === aba;
    botao.classList.toggle("ativa", selecionada);
    botao.setAttribute("aria-selected", String(selecionada));
  });
  document.querySelector("#titulo-lista").textContent = aba === "eventos" ? "Eventos cadastrados" : "Avisos cadastrados";
  document.querySelector("#adicionar-item").innerHTML = `${icone("mais")} Novo ${aba === "eventos" ? "evento" : "aviso"}`;
  document.querySelector("#titulo-formulario").textContent = `Novo ${aba === "eventos" ? "evento" : "aviso"}`;
  document.querySelector("#campo-horario-wrap").hidden = aba !== "eventos";
  document.querySelector("#campo-local-wrap").hidden = aba !== "eventos";
  document.querySelector("#campo-horario").required = aba === "eventos";
  document.querySelector("#campo-local").required = aba === "eventos";
  esconderFormulario();
  desenharPainel();
}

// Lista os itens da aba ativa e os controles de edição.
function desenharPainel() {
  const itens = abaAtual === "eventos" ? pegarEventos() : pegarAvisos();
  const itensOrdenados = [...itens].sort((primeiro, segundo) => segundo.data.localeCompare(primeiro.data));
  painelVazio.hidden = itensOrdenados.length > 0;
  itensPainel.innerHTML = itensOrdenados.map(item => {
    const detalhe = abaAtual === "eventos"
      ? `${formatarData(item.data)} · ${escaparHtml(item.horario || "Horário a definir")}`
      : formatarData(item.data);
    return `<article class="item-painel">
      <div><strong title="${escaparHtml(item.titulo)}">${escaparHtml(item.titulo)}</strong><small>${escaparHtml(detalhe)}${item.demonstracao ? " · exemplo" : ""}</small></div>
      <div class="acoes-item">
        <button class="botao-acao" type="button" data-acao="editar" data-id="${escaparHtml(item.id)}" aria-label="Editar ${escaparHtml(item.titulo)}">${icone("editar")}</button>
        <button class="botao-acao excluir" type="button" data-acao="excluir" data-id="${escaparHtml(item.id)}" aria-label="Excluir ${escaparHtml(item.titulo)}">${icone("lixeira")}</button>
      </div>
    </article>`;
  }).join("");
}

function mostrarFormulario(item = null) {
  formularioItem.hidden = false;
  document.querySelector("#titulo-formulario").textContent = item
    ? `Editar ${abaAtual === "eventos" ? "evento" : "aviso"}`
    : `Novo ${abaAtual === "eventos" ? "evento" : "aviso"}`;
  campoId.value = item?.id || "";
  campoTitulo.value = item?.titulo || "";
  campoData.value = item?.data || "";
  campoHorario.value = item?.horario || "18:00";
  campoLocal.value = item?.local || "";
  campoDescricao.value = item?.descricao || "";
  document.querySelector("#adicionar-item").hidden = true;
  campoTitulo.focus();
}

function esconderFormulario() {
  formularioItem.hidden = true;
  document.querySelector("#adicionar-item").hidden = false;
  formularioItem.reset();
  campoId.value = "";
}

function encontrarItem(id) {
  const itens = abaAtual === "eventos" ? pegarEventos() : pegarAvisos();
  return itens.find(item => item.id === id);
}

function tratarAcaoPainel(evento) {
  const botao = evento.target.closest("button[data-acao]");
  if (!botao) return;
  const item = encontrarItem(botao.dataset.id);
  if (!item) return;
  if (botao.dataset.acao === "editar") {
    mostrarFormulario(item);
    return;
  }
  const confirmado = window.confirm(`Excluir “${item.titulo}” da demonstração?`);
  if (!confirmado) return;
  const chave = abaAtual === "eventos" ? chaveEventos : chaveAvisos;
  const itens = abaAtual === "eventos" ? pegarEventos() : pegarAvisos();
  if (salvarLista(chave, itens.filter(atual => atual.id !== item.id))) {
    desenharPagina();
    desenharPainel();
    mostrarMensagem("Item excluído da demonstração.");
  }
}

function salvarFormulario(evento) {
  evento.preventDefault();
  const chave = abaAtual === "eventos" ? chaveEventos : chaveAvisos;
  const itens = abaAtual === "eventos" ? pegarEventos() : pegarAvisos();
  const id = campoId.value || criarId();
  const itemNovo = {
    id,
    titulo: campoTitulo.value.trim(),
    data: campoData.value,
    descricao: campoDescricao.value.trim(),
    demonstracao: false
  };
  if (abaAtual === "eventos") {
    itemNovo.horario = campoHorario.value;
    itemNovo.local = campoLocal.value.trim();
  }
  const posicao = itens.findIndex(item => item.id === id);
  if (posicao >= 0) itens[posicao] = itemNovo;
  else itens.push(itemNovo);

  if (salvarLista(chave, itens)) {
    esconderFormulario();
    desenharPagina();
    desenharPainel();
    mostrarMensagem(posicao >= 0 ? "Alterações salvas." : "Item adicionado à demonstração.");
  }
}

function restaurarExemplos() {
  const confirmou = window.confirm("Restaurar os exemplos iniciais? Os itens criados neste navegador serão apagados.");
  if (!confirmou) return;
  const chave = abaAtual === "eventos" ? chaveEventos : chaveAvisos;
  const exemplos = abaAtual === "eventos" ? eventosDeExemplo : avisosDeExemplo;
  if (salvarLista(chave, exemplos)) {
    esconderFormulario();
    desenharPagina();
    desenharPainel();
    mostrarMensagem("Exemplos restaurados.");
  }
}

document.querySelector("#abrir-painel").addEventListener("click", abrirPainel);
document.querySelector("#abrir-painel-rodape").addEventListener("click", abrirPainel);
document.querySelector("#fechar-painel").addEventListener("click", fecharPainel);
document.querySelector("#adicionar-item").addEventListener("click", () => mostrarFormulario());
document.querySelector("#cancelar-formulario").addEventListener("click", esconderFormulario);
document.querySelector("#formulario-item").addEventListener("submit", salvarFormulario);
document.querySelector("#itens-painel").addEventListener("click", tratarAcaoPainel);
document.querySelector("#restaurar-demonstracao").addEventListener("click", restaurarExemplos);
document.querySelectorAll(".aba").forEach(botao => botao.addEventListener("click", () => alternarAba(botao.dataset.aba)));
modalFundo.addEventListener("click", evento => {
  if (evento.target === modalFundo) fecharPainel();
});
document.addEventListener("keydown", evento => {
  if (evento.key === "Escape" && !modalFundo.hidden) fecharPainel();
});

const botaoMenu = document.querySelector("#botao-menu");
const navegacao = document.querySelector("#navegacao");
botaoMenu.addEventListener("click", () => {
  const aberta = navegacao.classList.toggle("aberta");
  botaoMenu.setAttribute("aria-expanded", String(aberta));
  botaoMenu.setAttribute("aria-label", aberta ? "Fechar menu" : "Abrir menu");
  botaoMenu.innerHTML = aberta ? icone("fechar") : icone("menu");
});
navegacao.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navegacao.classList.remove("aberta");
  botaoMenu.setAttribute("aria-expanded", "false");
  botaoMenu.setAttribute("aria-label", "Abrir menu");
  botaoMenu.innerHTML = icone("menu");
}));

desenharPagina();
