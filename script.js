"use strict";

var CHAVE = "ordens-de-servico-v1";

var STATUS = ["recebido", "analise", "aguardando-peca", "conserto", "pronto", "entregue"];

var ROTULO_STATUS = {
  "recebido": "Recebido",
  "analise": "Em análise",
  "aguardando-peca": "Aguardando peça",
  "conserto": "Em conserto",
  "pronto": "Pronto",
  "entregue": "Entregue"
};

var ROTULO_APARELHO = {
  "celular": "Celular",
  "tv": "TV",
  "notebook": "Notebook",
  "outro": "Outro"
};

function hojeISO() {
  var agora = new Date();
  var mes = String(agora.getMonth() + 1).padStart(2, "0");
  var dia = String(agora.getDate()).padStart(2, "0");
  return agora.getFullYear() + "-" + mes + "-" + dia;
}

function diasDeHojeISO(dias) {
  var data = new Date();
  data.setDate(data.getDate() + dias);
  var mes = String(data.getMonth() + 1).padStart(2, "0");
  var dia = String(data.getDate()).padStart(2, "0");
  return data.getFullYear() + "-" + mes + "-" + dia;
}

function dadosExemplo() {
  return [
    {
      id: 1,
      numero: 1,
      cliente: "Maria Silva (exemplo)",
      telefone: "(11) 90000-0001",
      aparelho: "celular",
      modelo: "Galaxy A54",
      defeito: "Tela quebrada, trocar o display.",
      valor: 380,
      entrada: 150,
      prazo: diasDeHojeISO(2),
      status: "conserto",
      dataEntrada: diasDeHojeISO(-1)
    },
    {
      id: 2,
      numero: 2,
      cliente: "João Pereira (exemplo)",
      telefone: "(11) 90000-0002",
      aparelho: "tv",
      modelo: "TV 43 polegadas",
      defeito: "Liga, tem som, mas sem imagem (suspeita: barramento de LED).",
      valor: 450,
      entrada: 0,
      prazo: diasDeHojeISO(-1),
      status: "analise",
      dataEntrada: diasDeHojeISO(-3)
    },
    {
      id: 3,
      numero: 3,
      cliente: "Ana Costa (exemplo)",
      telefone: "(11) 90000-0003",
      aparelho: "notebook",
      modelo: "Notebook i5, 8 GB",
      defeito: "Muito lento, instalar SSD e reinstalar o sistema.",
      valor: 300,
      entrada: 300,
      prazo: diasDeHojeISO(0),
      status: "pronto",
      dataEntrada: diasDeHojeISO(-2)
    },
    {
      id: 4,
      numero: 4,
      cliente: "Carlos Souza (exemplo)",
      telefone: "(11) 90000-0004",
      aparelho: "celular",
      modelo: "iPhone XR",
      defeito: "Bateria descarregando rápido, aguardando a peça chegar.",
      valor: 260,
      entrada: 100,
      prazo: diasDeHojeISO(4),
      status: "aguardando-peca",
      dataEntrada: diasDeHojeISO(-2)
    },
    {
      id: 5,
      numero: 5,
      cliente: "Padaria Pão Dourado (exemplo)",
      telefone: "(11) 90000-0005",
      aparelho: "outro",
      modelo: "Computador do caixa",
      defeito: "Não liga, verificar fonte e placa.",
      valor: 0,
      entrada: 0,
      prazo: diasDeHojeISO(1),
      status: "recebido",
      dataEntrada: diasDeHojeISO(0)
    },
    {
      id: 6,
      numero: 6,
      cliente: "Oficina Boa Praça (exemplo)",
      telefone: "(11) 90000-0006",
      aparelho: "notebook",
      modelo: "Notebook da recepção",
      defeito: "Upgrade de memória RAM de 4 GB para 8 GB.",
      valor: 220,
      entrada: 220,
      prazo: diasDeHojeISO(-5),
      status: "entregue",
      dataEntrada: diasDeHojeISO(-7)
    }
  ];
}

function carregar() {
  try {
    var salvo = localStorage.getItem(CHAVE);
    if (salvo) {
      var lista = JSON.parse(salvo);
      if (Array.isArray(lista)) {
        return lista;
      }
    }
  } catch (erro) {
    // Se o navegador bloquear o localStorage, usa os dados de exemplo.
  }
  return dadosExemplo();
}

function semAcento(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function formatarData(iso) {
  if (!iso) {
    return "-";
  }
  var partes = iso.split("-");
  if (partes.length !== 3) {
    return iso;
  }
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function formatarDinheiro(valor) {
  var numero = Number(valor) || 0;
  return "R$ " + numero.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function restante(ordem) {
  return Math.max(0, (Number(ordem.valor) || 0) - (Number(ordem.entrada) || 0));
}

function formatarNumero(numero) {
  return "OS-" + String(numero || 0).padStart(4, "0");
}

function proximoStatus(status) {
  var indice = STATUS.indexOf(status);
  if (indice === -1 || indice === STATUS.length - 1) {
    return null;
  }
  return STATUS[indice + 1];
}

// "vencido", "proximo" (hoje ou amanhã) ou "" — entregue nunca alerta.
function alertaPrazo(ordem, hoje) {
  if (!ordem.prazo || ordem.status === "entregue") {
    return "";
  }
  var referencia = hoje || hojeISO();
  if (ordem.prazo < referencia) {
    return "vencido";
  }
  var limite = new Date(referencia + "T12:00:00");
  limite.setDate(limite.getDate() + 1);
  var mes = String(limite.getMonth() + 1).padStart(2, "0");
  var dia = String(limite.getDate()).padStart(2, "0");
  var amanha = limite.getFullYear() + "-" + mes + "-" + dia;
  if (ordem.prazo <= amanha) {
    return "proximo";
  }
  return "";
}

function linkWhatsApp(ordem) {
  var digitos = String(ordem.telefone || "").replace(/\D/g, "");
  if (digitos.length === 10 || digitos.length === 11) {
    digitos = "55" + digitos;
  }
  var aparelho = (ROTULO_APARELHO[ordem.aparelho] || "aparelho") +
    (ordem.modelo ? " " + ordem.modelo : "");
  var primeiroNome = String(ordem.cliente || "").split(" ")[0];
  var mensagem;
  if (ordem.status === "pronto") {
    mensagem = "Olá, " + primeiroNome + "! Sua ordem de serviço " +
      formatarNumero(ordem.numero) + " (" + aparelho + ") está pronta para retirada.";
    if (restante(ordem) > 0) {
      mensagem += " Valor restante: " + formatarDinheiro(restante(ordem)) + ".";
    }
    mensagem += " Obrigado!";
  } else {
    mensagem = "Olá, " + primeiroNome + "! Passando para avisar sobre sua ordem de serviço " +
      formatarNumero(ordem.numero) + " (" + aparelho + "): status atual é " +
      (ROTULO_STATUS[ordem.status] || ordem.status) + ".";
    if (ordem.prazo) {
      mensagem += " Prazo previsto: " + formatarData(ordem.prazo) + ".";
    }
  }
  return "https://wa.me/" + digitos + "?text=" + encodeURIComponent(mensagem);
}

function escaparHtml(texto) {
  return String(texto || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function campoCsv(valor) {
  return '"' + String(valor === undefined || valor === null ? "" : valor).replace(/"/g, '""') + '"';
}

function dinheiroCsv(valor) {
  return (Number(valor) || 0).toFixed(2).replace(".", ",");
}

if (typeof document === "undefined") {
  // Ambiente de teste (Node): exporta só a lógica pura.
  module.exports = {
    STATUS: STATUS,
    dadosExemplo: dadosExemplo,
    semAcento: semAcento,
    formatarData: formatarData,
    formatarDinheiro: formatarDinheiro,
    restante: restante,
    formatarNumero: formatarNumero,
    proximoStatus: proximoStatus,
    alertaPrazo: alertaPrazo,
    linkWhatsApp: linkWhatsApp,
    escaparHtml: escaparHtml,
    campoCsv: campoCsv,
    dinheiroCsv: dinheiroCsv
  };
} else {
  iniciar();
}

function iniciar() {
  var ordens = carregar();
  var idEditando = null;

  var el = {};
  [
    "totalAbertas", "totalAndamento", "totalProntas", "valorReceber", "alertaPrazos",
    "btnAbrirOrdem", "blocoFormulario", "tituloFormulario", "formOrdem",
    "cliente", "telefone", "aparelho", "modelo", "defeito",
    "valor", "entrada", "prazo", "status",
    "btnSalvar", "btnCancelar",
    "busca", "filtroStatus", "contador",
    "listaOrdens", "mensagemVazia", "btnExportar", "btnRestaurar"
  ].forEach(function (id) {
    el[id] = document.getElementById(id);
  });

  function salvar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(ordens));
    } catch (erro) {
      // Sem localStorage, os dados ficam só nesta sessão.
    }
  }

  function atualizarPainel() {
    var abertas = ordens.filter(function (o) {
      return o.status !== "pronto" && o.status !== "entregue";
    });
    var andamento = ordens.filter(function (o) {
      return o.status === "analise" || o.status === "aguardando-peca" || o.status === "conserto";
    });
    var prontas = ordens.filter(function (o) { return o.status === "pronto"; });
    var aReceber = ordens
      .filter(function (o) { return o.status !== "entregue"; })
      .reduce(function (soma, o) { return soma + restante(o); }, 0);

    el.totalAbertas.textContent = abertas.length;
    el.totalAndamento.textContent = andamento.length;
    el.totalProntas.textContent = prontas.length;
    el.valorReceber.textContent = formatarDinheiro(aReceber);

    var vencidas = ordens.filter(function (o) { return alertaPrazo(o) === "vencido"; });
    if (vencidas.length > 0) {
      el.alertaPrazos.hidden = false;
      el.alertaPrazos.textContent = "⚠️ " + vencidas.length +
        (vencidas.length === 1 ? " ordem com prazo vencido: " : " ordens com prazo vencido: ") +
        vencidas.map(function (o) { return formatarNumero(o.numero); }).join(", ");
    } else {
      el.alertaPrazos.hidden = true;
    }
  }

  function ordensFiltradas() {
    var termo = semAcento(el.busca.value.trim());
    var status = el.filtroStatus.value;

    return ordens
      .filter(function (o) {
        if (status && o.status !== status) {
          return false;
        }
        if (!termo) {
          return true;
        }
        var texto = semAcento(
          o.cliente + " " + (ROTULO_APARELHO[o.aparelho] || "") + " " + o.modelo +
          " " + formatarNumero(o.numero) + " " + o.numero
        );
        return texto.indexOf(termo) !== -1;
      })
      .sort(function (a, b) {
        var entregueA = a.status === "entregue" ? 1 : 0;
        var entregueB = b.status === "entregue" ? 1 : 0;
        if (entregueA !== entregueB) {
          return entregueA - entregueB;
        }
        return (a.prazo || "9999-12-31").localeCompare(b.prazo || "9999-12-31");
      });
  }

  function renderizar() {
    atualizarPainel();

    var lista = ordensFiltradas();
    el.contador.textContent = "Mostrando " + lista.length + " de " + ordens.length + " ordens";
    el.mensagemVazia.hidden = lista.length !== 0;

    el.listaOrdens.innerHTML = lista.map(function (o) {
      var alerta = alertaPrazo(o);
      var classe = "ordem";
      if (o.status === "entregue") {
        classe += " entregue";
      } else if (alerta === "vencido") {
        classe += " prazo-vencido";
      } else if (alerta === "proximo") {
        classe += " prazo-proximo";
      }

      var seloStatus = '<span class="selo ' +
        (o.status === "pronto" ? "selo-pronto" : o.status === "entregue" ? "selo-entregue" : "selo-status") +
        '">' + ROTULO_STATUS[o.status] + "</span>";
      var seloAparelho = '<span class="selo selo-aparelho">' + ROTULO_APARELHO[o.aparelho] + "</span>";
      var seloPrazo = "";
      if (alerta === "vencido") {
        seloPrazo = ' <span class="selo selo-vencido">⚠️ Prazo vencido</span>';
      } else if (alerta === "proximo") {
        seloPrazo = ' <span class="selo selo-proximo">⏰ Prazo próximo</span>';
      }

      var proximo = proximoStatus(o.status);
      var botaoAvancar = proximo
        ? '<button type="button" class="botao-pequeno botao-avancar" data-acao="avancar" data-id="' + o.id +
          '">➡️ ' + ROTULO_STATUS[proximo] + "</button>"
        : '<button type="button" class="botao-pequeno botao-avancar" disabled>✓ Entregue</button>';

      var html = '<article class="' + classe + '">';
      html += "<h3>" + formatarNumero(o.numero) + " — " + escaparHtml(o.cliente) +
        " " + seloStatus + " " + seloAparelho + seloPrazo + "</h3>";
      html += "<p>🔧 " + escaparHtml((ROTULO_APARELHO[o.aparelho] || "") +
        (o.modelo ? " — " + o.modelo : "")) + "</p>";
      html += "<p>📝 " + escaparHtml(o.defeito) + "</p>";
      html += "<p>📱 " + escaparHtml(o.telefone) + "</p>";
      html += "<p>💰 Valor " + formatarDinheiro(o.valor) +
        " · Entrada " + formatarDinheiro(o.entrada) +
        " · <strong>Restante " + formatarDinheiro(restante(o)) + "</strong></p>";
      html += "<p>📅 Entrada em " + formatarData(o.dataEntrada) +
        (o.prazo ? " · Prazo " + formatarData(o.prazo) : "") + "</p>";
      html += '<div class="acoes-ordem">';
      html += botaoAvancar;
      html += '<a class="botao-pequeno" href="' + linkWhatsApp(o) +
        '" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>';
      html += '<button type="button" class="botao-pequeno botao-opcoes" data-acao="opcoes" data-id="' + o.id +
        '">⋯ Mais opções</button>';
      html += "</div>";
      html += '<div class="mais-opcoes" id="opcoes-' + o.id + '">';
      html += '<button type="button" class="botao-pequeno" data-acao="editar" data-id="' + o.id + '">✏️ Editar</button>';
      html += '<button type="button" class="botao-pequeno botao-excluir" data-acao="excluir" data-id="' + o.id + '">🗑️ Excluir</button>';
      html += "</div>";
      html += "</article>";
      return html;
    }).join("");
  }

  function abrirFormulario() {
    el.blocoFormulario.hidden = false;
    el.blocoFormulario.scrollIntoView({ behavior: "smooth", block: "start" });
    el.cliente.focus();
  }

  function fecharFormulario() {
    el.blocoFormulario.hidden = true;
    el.formOrdem.reset();
    idEditando = null;
    el.tituloFormulario.textContent = "Nova ordem de serviço";
    el.btnSalvar.textContent = "Salvar ordem";
  }

  function proximoId() {
    return ordens.reduce(function (maior, o) {
      return Math.max(maior, o.id || 0);
    }, 0) + 1;
  }

  function proximoNumero() {
    return ordens.reduce(function (maior, o) {
      return Math.max(maior, o.numero || 0);
    }, 0) + 1;
  }

  el.btnAbrirOrdem.addEventListener("click", function () {
    fecharFormulario();
    el.prazo.value = diasDeHojeISO(3);
    abrirFormulario();
  });

  el.btnCancelar.addEventListener("click", fecharFormulario);

  el.formOrdem.addEventListener("submit", function (evento) {
    evento.preventDefault();

    var dados = {
      cliente: el.cliente.value.trim(),
      telefone: el.telefone.value.trim(),
      aparelho: el.aparelho.value,
      modelo: el.modelo.value.trim(),
      defeito: el.defeito.value.trim(),
      valor: Number(el.valor.value) || 0,
      entrada: Number(el.entrada.value) || 0,
      prazo: el.prazo.value,
      status: el.status.value
    };

    if (!dados.cliente || !dados.telefone || !dados.defeito) {
      alert("Preencha pelo menos o cliente, o telefone e o defeito relatado.");
      return;
    }
    if (dados.entrada > dados.valor && dados.valor > 0) {
      alert("A entrada não pode ser maior que o valor do serviço.");
      return;
    }

    if (idEditando !== null) {
      ordens = ordens.map(function (o) {
        if (o.id === idEditando) {
          return Object.assign({}, o, dados);
        }
        return o;
      });
    } else {
      ordens.push(Object.assign({
        id: proximoId(),
        numero: proximoNumero(),
        dataEntrada: hojeISO()
      }, dados));
    }

    salvar();
    fecharFormulario();
    renderizar();
  });

  el.listaOrdens.addEventListener("click", function (evento) {
    var botao = evento.target.closest("button[data-acao]");
    if (!botao) {
      return;
    }

    var id = Number(botao.getAttribute("data-id"));
    var acao = botao.getAttribute("data-acao");
    var ordem = ordens.find(function (o) { return o.id === id; });
    if (!ordem) {
      return;
    }

    if (acao === "opcoes") {
      document.getElementById("opcoes-" + id).classList.toggle("aberto");
    } else if (acao === "avancar") {
      var proximo = proximoStatus(ordem.status);
      if (proximo) {
        ordem.status = proximo;
        salvar();
        renderizar();
      }
    } else if (acao === "editar") {
      idEditando = id;
      el.cliente.value = ordem.cliente;
      el.telefone.value = ordem.telefone;
      el.aparelho.value = ordem.aparelho;
      el.modelo.value = ordem.modelo || "";
      el.defeito.value = ordem.defeito;
      el.valor.value = ordem.valor || "";
      el.entrada.value = ordem.entrada || "";
      el.prazo.value = ordem.prazo || "";
      el.status.value = ordem.status;
      el.tituloFormulario.textContent = "Editar " + formatarNumero(ordem.numero);
      el.btnSalvar.textContent = "Salvar alterações";
      abrirFormulario();
    } else if (acao === "excluir") {
      if (confirm("Excluir a ordem " + formatarNumero(ordem.numero) + " de " +
          ordem.cliente + "? Essa ação não pode ser desfeita.")) {
        ordens = ordens.filter(function (o) { return o.id !== id; });
        if (idEditando === id) {
          fecharFormulario();
        }
        salvar();
        renderizar();
      }
    }
  });

  ["input", "change"].forEach(function (nomeEvento) {
    el.busca.addEventListener(nomeEvento, renderizar);
    el.filtroStatus.addEventListener(nomeEvento, renderizar);
  });

  el.btnExportar.addEventListener("click", function () {
    if (ordens.length === 0) {
      alert("Não há ordens para exportar.");
      return;
    }

    var linhas = ["Número;Cliente;Telefone;Aparelho;Modelo;Defeito;Status;Valor (R$);Entrada (R$);Restante (R$);Data de entrada;Prazo"];
    ordens
      .slice()
      .sort(function (a, b) { return a.numero - b.numero; })
      .forEach(function (o) {
        linhas.push([
          campoCsv(formatarNumero(o.numero)),
          campoCsv(o.cliente),
          campoCsv(o.telefone),
          campoCsv(ROTULO_APARELHO[o.aparelho] || o.aparelho),
          campoCsv(o.modelo),
          campoCsv(o.defeito),
          campoCsv(ROTULO_STATUS[o.status] || o.status),
          campoCsv(dinheiroCsv(o.valor)),
          campoCsv(dinheiroCsv(o.entrada)),
          campoCsv(dinheiroCsv(restante(o))),
          campoCsv(formatarData(o.dataEntrada)),
          campoCsv(o.prazo ? formatarData(o.prazo) : "")
        ].join(";"));
      });

    var conteudo = "﻿" + linhas.join("\r\n");
    var blob = new Blob([conteudo], { type: "text/csv;charset=utf-8" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "ordens-de-servico-" + hojeISO() + ".csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  });

  el.btnRestaurar.addEventListener("click", function () {
    if (confirm("Restaurar os dados de exemplo? As ordens atuais serão substituídas.")) {
      ordens = dadosExemplo();
      fecharFormulario();
      salvar();
      renderizar();
    }
  });

  salvar();
  renderizar();
}
