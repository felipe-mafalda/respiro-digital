"use strict";

// Atalho para buscar um elemento da página pelo id
const el = (id) => document.getElementById(id);

let nomeUsuario = "";

/* ---------- 1. NAVEGAÇÃO ENTRE TELAS ----------
   O app tem uma página só. Cada tela é uma <section>, e
   esta função mostra uma e esconde as outras. */
function mostrarTela(nome) {
  document.querySelectorAll(".tela").forEach((tela) => {
    tela.hidden = tela.id !== "tela-" + nome;
  });
  document.body.classList.toggle("em-exercicio", nome === "exercicio");
  window.scrollTo(0, 0);
  // Leva o foco ao título, para leitores de tela anunciarem a mudança
  document.querySelector("#tela-" + nome + " h1").focus();
}

document.querySelectorAll("[data-ir]").forEach((botao) => {
  botao.addEventListener("click", () => {
    mostrarTela(botao.dataset.ir);
    if (botao.dataset.ir === "dicas") registrar("Dicas abertas");
  });
});

/* ---------- 2. REGISTRO DE ACESSO ----------
   Cada registro entra em uma fila e é enviado para a planilha.
   Se a internet falhar, ele fica guardado e é reenviado depois. */
const CHAVE_FILA = "respiro-fila";
let fila = lerFila();
let enviando = false;

function lerFila() {
  try { return JSON.parse(localStorage.getItem(CHAVE_FILA)) || []; }
  catch { return []; }
}

function salvarFila() {
  try { localStorage.setItem(CHAVE_FILA, JSON.stringify(fila)); }
  catch { /* navegador sem armazenamento: a fila fica só na memória */ }
}

function registrar(atividade) {
  if (!CONFIG.URL_REGISTRO) return; // modo de teste
  fila.push({
    nome: nomeUsuario,
    atividade: atividade,
    horarioAparelho: new Date().toLocaleString("pt-BR")
  });
  salvarFila();
  enviarFila();
}

async function enviarFila() {
  if (enviando || !CONFIG.URL_REGISTRO) return;
  enviando = true;
  try {
    while (fila.length > 0) {
      // Enviado como texto simples, formato que o Apps Script aceita de outro site
      const resposta = await fetch(CONFIG.URL_REGISTRO, {
        method: "POST",
        body: JSON.stringify(fila[0])
      });
      const resultado = await resposta.json();
      if (!resultado.ok) throw new Error("Registro recusado");
      fila.shift();
      salvarFila();
    }
  } catch (erro) {
    console.warn("Registro pendente, será reenviado:", erro);
  } finally {
    enviando = false;
  }
}
window.addEventListener("online", enviarFila);

/* ---------- 3. ENTRADA ---------- */
el("form-entrada").addEventListener("submit", (evento) => {
  evento.preventDefault(); // evita recarregar a página
  nomeUsuario = el("nome").value.trim();
  if (!nomeUsuario) { el("nome").value = ""; el("nome").focus(); return; }
  el("saudacao").textContent = nomeUsuario;
  registrar("Entrada no app");
  mostrarTela("inicio");
});

/* ---------- 4. EXERCÍCIOS ----------
   Respiração e meditação usam o mesmo cronômetro. A cada
   atualização, calculamos quanto tempo passou desde o início. */
const INSPIRAR = 4; // segundos
const SOLTAR = 6;

const FRASES = [
  "Encontre uma posição confortável. Se quiser, feche os olhos.",
  "Perceba o ar entrando e saindo, sem mudar o ritmo.",
  "Solte os ombros e relaxe o rosto.",
  "Se um pensamento aparecer, tudo bem. Volte a atenção para a respiração.",
  "Note os pontos em que seu corpo toca a cadeira ou o chão.",
  "Escute os sons ao redor, sem precisar fazer nada com eles.",
  "Volte mais uma vez para a respiração.",
  "Aos poucos, mexa as mãos e os pés. Abra os olhos quando quiser."
];

let exercicio = null; // exercício em andamento
let travaTela = null; // impede a tela de apagar durante o exercício

async function iniciarExercicio(tipo, minutos) {
  pararExercicio();
  const atual = { tipo, minutos, total: minutos * 60, inicio: Date.now(), etapa: null };
  exercicio = atual;
  el("titulo-exercicio").textContent = tipo === "respirar" ? "Respirar" : "Meditar";
  el("contagem").textContent = "";
  el("circulo").style.transform = "";
  mostrarTela("exercicio");
  atualizarExercicio();
  atual.timer = setInterval(atualizarExercicio, 200);
  try {
    const trava = await navigator.wakeLock.request("screen");
    // Se a pessoa já parou enquanto esperávamos, libera na hora
    if (exercicio === atual) travaTela = trava; else trava.release();
  } catch { /* recurso opcional, nem todo navegador tem */ }
}

function atualizarExercicio() {
  const passou = (Date.now() - exercicio.inicio) / 1000;
  const falta = Math.max(0, Math.ceil(exercicio.total - passou));
  el("restante").textContent = Math.floor(falta / 60) + ":" + String(falta % 60).padStart(2, "0");

  if (passou >= exercicio.total) { concluirExercicio(); return; }
  if (exercicio.tipo === "respirar") atualizarRespiracao(passou);
  else atualizarMeditacao(passou);
}

function atualizarRespiracao(passou) {
  const noCiclo = passou % (INSPIRAR + SOLTAR);
  const inspirando = noCiclo < INSPIRAR;
  const etapa = inspirando ? "Inspire" : "Solte o ar";
  const duracao = inspirando ? INSPIRAR : SOLTAR;

  el("contagem").textContent = Math.ceil(inspirando ? INSPIRAR - noCiclo : INSPIRAR + SOLTAR - noCiclo);
  if (etapa !== exercicio.etapa) { // só quando muda de etapa
    exercicio.etapa = etapa;
    el("orientacao").textContent = etapa;
    el("circulo").style.transitionDuration = duracao + "s";
    el("circulo").style.transform = inspirando ? "scale(1)" : "scale(.4)";
  }
}

function atualizarMeditacao(passou) {
  // Divide o tempo total igualmente entre as frases
  const indice = Math.floor(passou / (exercicio.total / FRASES.length));
  if (indice !== exercicio.etapa) {
    exercicio.etapa = indice;
    el("orientacao").textContent = FRASES[indice];
    el("circulo").style.transitionDuration = "4s";
    el("circulo").style.transform = indice % 2 === 0 ? "scale(.7)" : "scale(.55)";
    falar(FRASES[indice]);
  }
}

function falar(texto) {
  if (!el("usar-voz").checked || !("speechSynthesis" in window)) return;
  const fala = new SpeechSynthesisUtterance(texto);
  fala.lang = "pt-BR";
  fala.rate = 0.85;
  speechSynthesis.speak(fala);
}

function pararExercicio() {
  if (!exercicio) return;
  clearInterval(exercicio.timer);
  exercicio = null;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  if (travaTela) { travaTela.release(); travaTela = null; }
}

function concluirExercicio() {
  const nome = exercicio.tipo === "respirar" ? "Respiração" : "Meditação";
  registrar(nome + " concluída (" + exercicio.minutos + " min)");
  pararExercicio();
  mostrarTela("fim");
}

el("btn-parar").addEventListener("click", () => { pararExercicio(); mostrarTela("inicio"); });
document.querySelectorAll("[data-respirar]").forEach((b) =>
  b.addEventListener("click", () => iniciarExercicio("respirar", Number(b.dataset.respirar))));
document.querySelectorAll("[data-meditar]").forEach((b) =>
  b.addEventListener("click", () => iniciarExercicio("meditar", Number(b.dataset.meditar))));

/* ---------- 5. LEMBRETE DE PAUSA ----------
   Guardamos o horário do aviso e conferimos de tempos em tempos. */
let horaDoLembrete = null;

document.querySelectorAll("[data-lembrete]").forEach((b) =>
  b.addEventListener("click", () => {
    const minutos = Number(b.dataset.lembrete);
    horaDoLembrete = Date.now() + minutos * 60000;
    const hora = new Date(horaDoLembrete).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    el("estado-lembrete").textContent = "Lembrete marcado para " + hora + ".";
    el("estado-lembrete").hidden = false;
    registrar("Lembrete marcado (" + minutos + " min)");
    mostrarTela("inicio");
  }));

function conferirLembrete() {
  if (!horaDoLembrete || Date.now() < horaDoLembrete || exercicio) return;
  horaDoLembrete = null;
  el("estado-lembrete").hidden = true;
  el("alerta-pausa").hidden = false;
  document.querySelector("main").inert = true;
  document.querySelector(".topo").inert = true;
  el("alerta-respirar").focus();
}
setInterval(conferirLembrete, 1000);
document.addEventListener("visibilitychange", conferirLembrete);

function fecharAlerta() {
  el("alerta-pausa").hidden = true;
  document.querySelector("main").inert = false;
  document.querySelector(".topo").inert = false;
}
el("alerta-fechar").addEventListener("click", () => { fecharAlerta(); mostrarTela("inicio"); });
el("alerta-respirar").addEventListener("click", () => { fecharAlerta(); iniciarExercicio("respirar", 1); });

/* ---------- 6. ACESSIBILIDADE E INÍCIO ---------- */
el("btn-letra").addEventListener("click", () => {
  const maior = document.documentElement.classList.toggle("letra-maior");
  el("btn-letra").setAttribute("aria-pressed", String(maior));
});

el("aviso-teste").hidden = Boolean(CONFIG.URL_REGISTRO);
if (CONFIG.URL_FORMULARIO) el("link-form").href = CONFIG.URL_FORMULARIO;
else el("link-form").hidden = true;
enviarFila(); // tenta enviar o que ficou pendente da última vez
