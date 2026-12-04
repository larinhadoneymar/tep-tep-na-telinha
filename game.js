// Configurações principais do jogo "Planeta das Contas"
const TOTAL_RODADAS = 8;
const MINIMO_ACERTOS_VITORIA = 4;
const PONTOS_POR_ACERTO = 100;

// Variáveis que guardam o estado atual da partida
let rodadaAtual = 0;
let acertos = 0;
let pontos = 0;
let tempoInicio = 0;
let contaAtual = null;
let jaRespondeu = false;

// Pegando os elementos da tela (HTML) para poder mudar textos e botões
const telaInicio = document.getElementById("tela-inicio");
const telaJogo = document.getElementById("tela-jogo");
const telaFim = document.getElementById("tela-fim");

const textoRodada = document.getElementById("texto-rodada");
const textoPontos = document.getElementById("texto-pontos");
const barraProgresso = document.getElementById("barra-progresso");

const nivelTexto = document.getElementById("nivel-texto");
const numero1El = document.getElementById("numero-1");
const numero2El = document.getElementById("numero-2");
const gradeOpcoes = document.getElementById("grade-opcoes");

const caixaFeedback = document.getElementById("caixa-feedback");
const textoFeedback = document.getElementById("texto-feedback");
const explicacaoFeedback = document.getElementById("explicacao-feedback");
const btnProxima = document.getElementById("btn-proxima");

const iconeFinal = document.getElementById("icone-final");
const tituloFinal = document.getElementById("titulo-final");
const mensagemFinal = document.getElementById("mensagem-final");
const acertosFinaisEl = document.getElementById("acertos-finais");
const pontosFinaisEl = document.getElementById("pontos-finais");

// Função auxiliar para sortear um número inteiro entre min e max
function sortearNumero(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Gera uma conta de mais que fica mais difícil conforme a rodada avança
function gerarContaPorRodada(rodada) {
  let num1 = 1;
  let num2 = 1;
  let nomeNivel = "";

  if (rodada <= 2) {
    // Rodadas 1 e 2: somas simples até 10
    nomeNivel = "Nível 1: Decolagem (Fácil)";
    num1 = sortearNumero(1, 5);
    num2 = sortearNumero(1, 5);
  } else if (rodada <= 4) {
    // Rodadas 3 e 4: somas até 20
    nomeNivel = "Nível 2: Órbita (Médio)";
    num1 = sortearNumero(4, 10);
    num2 = sortearNumero(3, 10);
  } else if (rodada <= 6) {
    // Rodadas 5 e 6: somando dezenas exatas ou números maiores
    nomeNivel = "Nível 3: Espaço Profundo (Desafio)";
    num1 = sortearNumero(10, 25);
    num2 = sortearNumero(5, 15);
  } else {
    // Rodadas 7 e 8: somas de dois dígitos
    nomeNivel = "Nível 4: Pouso no Planeta (Mestre)";
    num1 = sortearNumero(15, 45);
    num2 = sortearNumero(12, 35);
  }

  const respostaCerta = num1 + num2;

  // Cria uma explicação curta e amigável de como pensar na soma
  let explicacao = `Juntando ${num1} com ${num2}, chegamos em ${respostaCerta}.`;
  if (num1 >= 10 && num2 >= 10) {
    const dezenas = Math.floor(num1 / 10) * 10 + Math.floor(num2 / 10) * 10;
    const unidades = (num1 % 10) + (num2 % 10);
    explicacao = `Dica: ${dezenas} (dezenas) + ${unidades} (unidades) = ${respostaCerta}.`;
  }

  // Gera 4 opções de resposta (1 certa e 3 erradas próximas)
  const opcoesSet = new Set([respostaCerta]);
  const desvios = [-3, -2, -1, 1, 2, 3, 10, -10];

  while (opcoesSet.size < 4) {
    const desvioAleatorio = desvios[sortearNumero(0, desvios.length - 1)];
    const alternativa = respostaCerta + desvioAleatorio;
    if (alternativa > 0 && alternativa !== respostaCerta) {
      opcoesSet.add(alternativa);
    }
  }

  // Embaralha as 4 opções
  const opcoesEmbaralhadas = Array.from(opcoesSet).sort(() => Math.random() - 0.5);

  return {
    num1,
    num2,
    respostaCerta,
    opcoes: opcoesEmbaralhadas,
    explicacao,
    nomeNivel
  };
}

// Atualiza o placar no topo e a barra de progresso
function atualizarCabecalho() {
  const rodadaExibida = Math.min(rodadaAtual, TOTAL_RODADAS);
  textoRodada.textContent = `Rodada ${rodadaExibida} de ${TOTAL_RODADAS}`;
  textoPontos.textContent = `Pontos: ${pontos}`;

  const porcentagem = ((rodadaAtual - 1) / TOTAL_RODADAS) * 100;
  barraProgresso.style.width = `${porcentagem}%`;
}

// Mostra uma nova rodada na tela
function carregarRodada() {
  jaRespondeu = false;
  caixaFeedback.hidden = true;
  atualizarCabecalho();

  contaAtual = gerarContaPorRodada(rodadaAtual);
  nivelTexto.textContent = contaAtual.nomeNivel;
  numero1El.textContent = contaAtual.num1;
  numero2El.textContent = contaAtual.num2;

  // Limpa os botões antigos e cria os 4 novos
  gradeOpcoes.innerHTML = "";
  contaAtual.opcoes.forEach((valor) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn-opcao";
    botao.textContent = valor;
    botao.addEventListener("click", () => verificarResposta(valor, botao));
    gradeOpcoes.appendChild(botao);
  });

  notificarAlturaPortal();
}

// Confere se o jogador clicou no resultado certo
function verificarResposta(valorEscolhido, botaoClicado) {
  if (jaRespondeu) return;
  jaRespondeu = true;

  const acertou = valorEscolhido === contaAtual.respostaCerta;
  const todosBotoes = gradeOpcoes.querySelectorAll(".btn-opcao");

  // Desativa todos os botões e destaca o certo e o errado
  todosBotoes.forEach((btn) => {
    btn.disabled = true;
    const numeroBtn = Number(btn.textContent);
    if (numeroBtn === contaAtual.respostaCerta) {
      btn.classList.add("correta");
    }
  });

  if (acertou) {
    acertos++;
    pontos += PONTOS_POR_ACERTO;
    textoFeedback.textContent = "Muito bem! Você acertou! 🌟";
    textoFeedback.style.color = "var(--cor-acerto)";
  } else {
    botaoClicado.classList.add("errada");
    textoFeedback.textContent = `Quase lá! A resposta certa era ${contaAtual.respostaCerta}.`;
    textoFeedback.style.color = "var(--cor-erro)";
  }

  explicacaoFeedback.textContent = contaAtual.explicacao;
  caixaFeedback.hidden = false;
  textoPontos.textContent = `Pontos: ${pontos}`;

  // Atualiza a barra de progresso após responder
  const porcentagem = (rodadaAtual / TOTAL_RODADAS) * 100;
  barraProgresso.style.width = `${porcentagem}%`;

  // Ajusta o texto do botão se for a última rodada
  btnProxima.textContent = rodadaAtual === TOTAL_RODADAS ? "Ver Resultado 🏆" : "Próxima Conta ➔";
  notificarAlturaPortal();
}

// Avança para a próxima conta ou encerra o jogo
function avancarJogo() {
  if (rodadaAtual < TOTAL_RODADAS) {
    rodadaAtual++;
    carregarRodada();
  } else {
    finalizarJogo();
  }
}

// Mostra a tela final de vitória ou derrota e avisa o portal
function finalizarJogo() {
  telaJogo.hidden = true;
  telaFim.hidden = false;

  const venceu = acertos >= MINIMO_ACERTOS_VITORIA;
  acertosFinaisEl.textContent = acertos;
  pontosFinaisEl.textContent = pontos;

  if (venceu) {
    iconeFinal.textContent = "🏆";
    tituloFinal.textContent = "Missão Cumprida!";
    mensagemFinal.textContent = "Parabéns! Você pilotou o foguete com sucesso e pousou no Planeta das Contas!";
  } else {
    iconeFinal.textContent = "🛸";
    tituloFinal.textContent = "Tente Novamente!";
    mensagemFinal.textContent = `Você acertou ${acertos} contas e precisava de pelo menos ${MINIMO_ACERTOS_VITORIA}. Vamos treinar mais uma vez!`;
  }

  // Envia o resultado final para o portal escolar
  const tempoEmMs = Date.now() - tempoInicio;
  const maximoPontos = TOTAL_RODADAS * PONTOS_POR_ACERTO;
  window.parent.postMessage(
    {
      type: "vrgame:finish",
      score: pontos,
      maxScore: maximoPontos,
      timeMs: tempoEmMs,
      detail: { jogo: "planeta-das-contas" }
    },
    "*"
  );

  notificarAlturaPortal();
}

// Começa ou reinicia uma partida do zero
function iniciarPartida() {
  rodadaAtual = 1;
  acertos = 0;
  pontos = 0;
  tempoInicio = Date.now();

  telaInicio.hidden = true;
  telaFim.hidden = true;
  telaJogo.hidden = false;

  carregarRodada();
}

// Eventos dos botões principais
document.getElementById("btn-comecar").addEventListener("click", iniciarPartida);
btnProxima.addEventListener("click", avancarJogo);
document.getElementById("btn-jogar-novamente").addEventListener("click", iniciarPartida);

// ==========================================================
// Integração obrigatória com o portal escolar (postMessage)
// ==========================================================
function notificarAlturaPortal() {
  const altura = document.documentElement.scrollHeight;
  window.parent.postMessage({ type: "vrgame:resize", height: altura }, "*");
}

// Escuta comandos de tema (claro/escuro) e tela cheia vindos do portal
window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme") {
    const tema = dados.theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", tema);
  }

  if (dados.type === "vrgame:fullscreen") {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }
});

// Avisa o portal quando a janela mudar de tamanho ou terminar de carregar
window.addEventListener("resize", notificarAlturaPortal);
window.addEventListener("load", () => {
  window.parent.postMessage({ type: "vrgame:ready" }, "*");
  notificarAlturaPortal();
});