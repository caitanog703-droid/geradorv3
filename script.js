const fabricCanvas = new fabric.Canvas("arte", {
  preserveObjectStacking: true,
  selection: true
});

fabricCanvas.setDimensions({ width: 1080, height: 1920 });
fabricCanvas.setDimensions({ width: 360, height: 640 }, { cssOnly: true });

const base = document.createElement("canvas");
base.width = 1080;
base.height = 1920;
const ctx = base.getContext("2d");

const temas = {
  mega: {
    nome: "MEGA-SENA",
    recibo: "mega-sena",
    fundo: "MEGA",
    cor1: "#003b29",
    cor2: "#00965e",
    cor3: "#006b47",
    destaque: "#ffdf29",
    trevo: "#00a859"
  },
  quina: {
    nome: "QUINA",
    recibo: "quina",
    fundo: "QUINA",
    cor1: "#163c67",
    cor2: "#4f91c7",
    cor3: "#244f7f",
    destaque: "#ffdf29",
    trevo: "#6f5db7"
  },
  lotofacil: {
    nome: "LOTOFÁCIL",
    recibo: "lotofácil",
    fundo: "LOTOFÁCIL",
    cor1: "#f7d400",
    cor2: "#c0009a",
    cor3: "#8c007a",
    destaque: "#ffdf29",
    trevo: "#b00094"
  },
  milionaria: {
    nome: "+MILIONÁRIA",
    recibo: "+milionária",
    fundo: "MILIONÁRIA",
    cor1: "#061b40",
    cor2: "#00849a",
    cor3: "#00395c",
    destaque: "#ffdf29",
    trevo: "#00a8c6"
  }
};

function valor(id) {
  return document.getElementById(id)?.value || "";
}

function loteriaAtual() {
  return valor("loteria") || "mega";
}

function modeloAtual() {
  return Number(valor("templateArte") || 1);
}

function temaAtual() {
  return temas[loteriaAtual()] || temas.mega;
}

function linhasNumericas(texto) {
  return String(texto || "")
    .split("\n")
    .map(l => l.trim())
    .filter(l => /^[0-9 ]+$/.test(l));
}

function gruposNumericos(texto) {
  const grupos = String(texto || "")
    .split(/\n\s*\n/)
    .map(g => g.split("\n").map(l => l.trim()).filter(l => /^[0-9 ]+$/.test(l)))
    .filter(g => g.length);

  return grupos.length ? grupos : [linhasNumericas(texto)];
}

function atualizarArte() {
  const tema = temaAtual();
  const modelo = modeloAtual();

  limparCanvasBase();
  desenharFundo(tema, modelo);

  if (modelo === 1) templateHero(tema);
  if (modelo === 2) templatePremioCentral(tema);
  if (modelo === 3) templateTicketGrande(tema);
  if (modelo === 4) templateVendedor(tema);

  const dataURL = base.toDataURL("image/png");

  fabric.Image.fromURL(dataURL, function (img) {
    fabricCanvas.setBackgroundImage(img, fabricCanvas.renderAll.bind(fabricCanvas), {
      scaleX: 1,
      scaleY: 1
    });
  });
}

function limparCanvasBase() {
  ctx.clearRect(0, 0, base.width, base.height);
}

function desenharFundo(tema, modelo) {
  const tipo = loteriaAtual();
  const grad = ctx.createLinearGradient(0, 0, 0, 1920);

  if (tipo === "lotofacil") {
    grad.addColorStop(0, "#ffd400");
    grad.addColorStop(0.25, "#d600b8");
    grad.addColorStop(1, "#7c006d");
  } else if (tipo === "quina") {
    grad.addColorStop(0, "#0bb7e8");
    grad.addColorStop(0.45, "#164f93");
    grad.addColorStop(1, "#06245c");
  } else if (tipo === "milionaria") {
    grad.addColorStop(0, "#244b91");
    grad.addColorStop(0.45, "#092a59");
    grad.addColorStop(1, "#061426");
  } else {
    grad.addColorStop(0, "#c9ff00");
    grad.addColorStop(0.35, "#00965e");
    grad.addColorStop(1, "#003b29");
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 190px Arial";
  ctx.textAlign = "center";

  for (let y = 150; y < 1900; y += 240) {
    ctx.fillText(tema.fundo, 540, y);
  }

  ctx.restore();

  if (modelo === 1 || modelo === 2) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(540, 430, 360, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (modelo === 3 || modelo === 4) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#000";
    ctx.translate(-260, 1040);
    ctx.rotate(-9 * Math.PI / 180);
    ctx.fillRect(0, 0, 1600, 330);
    ctx.restore();
  }

  trevosFundo();
}

function trevosFundo() {
  ctx.save();
  ctx.globalAlpha = 0.10;

  for (let i = 0; i < 9; i++) {
    trevoColorido(
      120 + (i % 3) * 420,
      360 + Math.floor(i / 3) * 470,
      42,
      "#ffffff"
    );
  }

  ctx.restore();
}

function barraLoteria(tema, y = 70) {
  sombra();
  ctx.fillStyle = tema.cor1;
  arredondarRetangulo(95, y, 890, 150, 70);
  ctx.fill();
  limparSombra();

  ctx.strokeStyle = tema.destaque;
  ctx.lineWidth = 10;
  arredondarRetangulo(95, y, 890, 150, 70);
  ctx.stroke();

  trevoColorido(185, y + 45, 38, tema.trevo);
  texto(tema.nome, 595, y + 100, 78, "#ffffff", 5);
}

function premioLuxo(x, y, size) {
  texto(valor("premio"), x, y, size, "#ffdf29", 14);
  texto(valor("textoPremio").toLowerCase(), x, y + size * 0.42, size * 0.28, "#fff", 7);
}

function chamada(txt, x, y, size = 44, rot = 0) {
  texto(txt, x, y, size, "#ffffff", 6, rot);
}

function textoDourado(txt, x, y, size, rot = 0) {
  texto(txt, x, y, size, "#ffdf29", 7, rot);
}

function faixaPreta(y, h = 115) {
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.58)";
  ctx.fillRect(0, y, 1080, h);
  ctx.restore();
}

function templateHero(tema) {
  barraLoteria(tema, 60);
  premioLuxo(360, 535, 300);

  chamada("PARTICIPE DOS NOSSOS BOLÕES!", 300, 720, 32);
  chamada(`SORTEIO: ${valor("dataSorteio")}`, 300, 775, 34);

  textoDourado("BOLÃO\nESPECIAL", 785, 935, 58, -12);
  textoDourado(valor("cotas").toUpperCase(), 285, 1075, 58);

  const ticket = ticketLayout(90, 1130, 610);
  ticketCaixa(ticket.x, ticket.y, ticket.w, ticket.h, tema);

  texto("Apenas:", 305, 1530, 50, "#fff", 5);
  texto(valor("valor"), 445, 1612, 68, tema.destaque, 7);

  rodape(1715);
}

function templatePremioCentral(tema) {
  barraLoteria(tema, 55);
  premioLuxo(540, 500, 370);

  chamada("AUMENTE\nSUAS\nCHANCES!!!", 165, 675, 34, -10);
  chamada("É HOJE!", 860, 675, 46, 8);

  faixaPreta(835, 115);
  texto("BOLÃO ESPECIAL", 540, 914, 66, "#ffffff", 8);

  textoDourado(valor("cotas").toUpperCase(), 540, 1075, 66);

  const ticket = ticketLayout(235, 1135, 610);
  ticketCaixa(ticket.x, ticket.y, ticket.w, ticket.h, tema);

  texto("Apenas:", 360, 1510, 52, "#fff", 5);
  texto(valor("valor"), 585, 1592, 70, tema.destaque, 7);

  rodape(1715);
}

function templateTicketGrande(tema) {
  barraLoteria(tema, 55);
  premioLuxo(420, 480, 300);

  chamada("PARTICIPE\nDOS NOSSOS\nBOLÕES!", 160, 740, 32, -8);
  chamada("É HOJE!", 850, 755, 50, 8);

  textoDourado("BOLÃO ESPECIAL", 540, 880, 64);

  const ticket = ticketLayout(85, 1005, 600, true);
  ticketCaixa(ticket.x, ticket.y, ticket.w, ticket.h, tema);

  textoDourado(valor("cotas").toUpperCase(), 815, 1050, 56);
  texto("Apenas:", 815, 1175, 48, "#fff", 5);
  texto(valor("valor"), 815, 1255, 62, tema.destaque, 7);

  rodape(1715);
}

function templateVendedor(tema) {
  barraLoteria(tema, 60);
  premioLuxo(540, 485, 320);

  chamada("APOSTE\nAGORA", 865, 235, 42, 12);

  faixaPreta(725, 105);
  chamada(`SORTEIO: ${valor("dataSorteio")}`, 285, 795, 34);
  textoDourado("PARTICIPE DOS NOSSOS BOLÕES!", 760, 795, 26);

  textoDourado(valor("cotas").toUpperCase(), 300, 955, 56);

  const ticket = ticketLayout(75, 1015, 580, true);
  ticketCaixa(ticket.x, ticket.y, ticket.w, ticket.h, tema);

  texto("Apenas:", 320, 1510, 52, "#fff", 5);
  texto(valor("valor"), 480, 1592, 68, tema.destaque, 7);

  rodape(1715);
}

function ticketLayout(x, y, w, vertical = false) {
  const tipo = loteriaAtual();
  const linhas = linhasNumericas(valor("numeros"));
  const qtd = Math.max(3, linhas.length);

  let h = 320;

  if (tipo === "lotofacil") h = 245 + qtd * 54;
  else if (tipo === "quina") h = 240 + qtd * 56;
  else if (tipo === "milionaria") h = 255 + qtd * 58;
  else h = 240 + qtd * 54;

  if (vertical) h = Math.max(h, 520);

  const limiteInferior = 1490;
  const alturaMaxima = Math.max(300, limiteInferior - y);

  return {
    x,
    y,
    w,
    h: Math.min(h, alturaMaxima)
  };
}

function ticketCaixa(x, y, w, h, tema) {
  sombra();
  ctx.fillStyle = "#fff";
  arredondarRetangulo(x, y, w, h, 4);
  ctx.fill();

  ctx.strokeStyle = "#111";
  ctx.lineWidth = 2;
  ctx.stroke();
  limparSombra();

  ctx.save();
  ctx.beginPath();
  arredondarRetangulo(x, y, w, h, 4);
  ctx.clip();
  lateraisCaixa(x, y, w, h);
  ctx.restore();

  trevoCinza(x + 90, y + 40, 30);

  ctx.fillStyle = "#111";
  ctx.textAlign = "left";
  ctx.font = "bold 46px Arial";
  ctx.fillText(tema.recibo, x + 145, y + 70);

  ctx.textAlign = "center";
  ctx.font = "bold 24px Arial";
  ctx.fillText("BOLÃO CAIXA", x + w / 2, y + 112);

  ctx.font = "bold 30px Arial";
  ctx.textAlign = "left";
  ctx.fillText(`CONC ${valor("concurso")}`, x + 70, y + 180);

  ctx.textAlign = "right";
  ctx.fillText(formatarData(valor("dataSorteio")), x + w - 65, y + 180);

  linhaPontilhada(x + 55, y + 205, x + w - 55);

  numerosTicket(x, y, w, h);

  linhaPontilhada(x + 55, y + h - 65, x + w - 55);

  ctx.fillStyle = "#111";
  ctx.font = "bold 22px Arial";
  ctx.textAlign = "left";
  ctx.fillText(`TOTAL DE ${limparCotas(valor("cotas"))} COTAS`, x + 70, y + h - 25);
}

function numerosTicket(x, y, w, h) {
  const tipo = loteriaAtual();
  const grupos = gruposNumericos(valor("numeros"));

  ctx.fillStyle = "#111";
  ctx.textAlign = "left";

  let posY = y + 260;

  if (tipo === "lotofacil") {
    ctx.font = "bold 34px Arial";

    grupos.forEach((grupo, i) => {
      grupo.forEach(l => {
        ctx.fillText(l, x + 70, posY);
        posY += 42;
      });

      if (i < grupos.length - 1) {
        linhaPontilhada(x + 55, posY - 8, x + w - 55);
        posY += 36;
      }
    });

    return;
  }

  ctx.font = tipo === "quina" ? "bold 42px Arial" : "bold 36px Arial";

  grupos.flat().forEach(l => {
    ctx.fillText(l, x + 70, posY);
    posY += tipo === "quina" ? 52 : 46;
  });
}

function lateraisCaixa(x, y, w, h) {
  ctx.fillStyle = "#139fd3";
  ctx.font = "bold 17px Arial";

  for (let posY = y + 65; posY < y + h; posY += 110) {
    logoCaixa(x + 8, posY - 42, 11);
    logoCaixa(x + w - 31, posY - 42, 11);

    ctx.save();
    ctx.translate(x + 24, posY);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("Loterias CAIXA", 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(x + w - 10, posY);
    ctx.rotate(Math.PI / 2);
    ctx.fillText("Loterias CAIXA", 0, 0);
    ctx.restore();
  }
}

function tituloComLogo(tema, y, grande = false) {
  trevoColorido(115, y - 5, grande ? 32 : 25, tema.trevo);
  texto(tema.nome, grande ? 620 : 570, y, grande ? 110 : 76, "#fff", 6);
}

function faixaTopo(tema) {
  sombra();
  ctx.fillStyle = "#fff";
  arredondarRetangulo(260, 55, 760, 135, 60);
  ctx.fill();
  limparSombra();

  ctx.strokeStyle = tema.cor3;
  ctx.lineWidth = 4;
  ctx.setLineDash([6, 8]);
  arredondarRetangulo(275, 70, 730, 105, 52);
  ctx.stroke();
  ctx.setLineDash([]);

  texto(tema.nome, 570, 140, 70, tema.cor3, 0);
  trevoColorido(875, 80, 34, tema.trevo);
}

function premioGigante(x, y, size) {
  texto(valor("premio"), x, y, size, "#ffdf29", 12);
  texto(valor("textoPremio").toLowerCase(), x, y + size * 0.43, size * 0.28, "#fff", 5);
}

function caixaPreco(x, y, w, h) {
  sombra();
  ctx.fillStyle = "#ffdf29";
  arredondarRetangulo(x, y, w, h, 22);
  ctx.fill();
  limparSombra();

  ctx.fillStyle = "#111";
  ctx.textAlign = "center";
  ctx.font = "bold 38px Arial";
  ctx.fillText(valor("cotas").toUpperCase(), x + w / 2, y + 60);
  ctx.font = "bold 50px Arial";
  ctx.fillText(valor("valor"), x + w / 2, y + 125);
}

function rodape(y) {
  const yy = Math.min(y, 1715);

  sombra();
  ctx.fillStyle = "rgba(0,0,0,0.58)";
  arredondarRetangulo(80, yy, 920, 125, 22);
  ctx.fill();
  limparSombra();

  texto("OS MELHORES BOLÕES", 540, yy + 50, 44, "#ffdf29", 3);
  texto("VOCÊ ENCONTRA AQUI", 540, yy + 97, 38, "#fff", 3);
  texto(valor("nomeLoterica").toUpperCase(), 540, 1885, 28, "#fff", 2);
}

function texto(txt, x, y, size, cor, contorno = 0, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot * Math.PI / 180);
  ctx.font = `bold ${size}px Arial`;
  ctx.textAlign = "center";
  ctx.fillStyle = cor;

  if (contorno) {
    ctx.strokeStyle = "rgba(0,0,0,0.7)";
    ctx.lineWidth = contorno;
  }

  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 4;

  String(txt).split("\n").forEach((linha, i) => {
    const yy = i * size * 0.95;
    if (contorno) ctx.strokeText(linha, 0, yy);
    ctx.fillText(linha, 0, yy);
  });

  ctx.restore();
}

function linhaPontilhada(x1, y, x2) {
  ctx.strokeStyle = "#555";
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.setLineDash([]);
}

function trevoCinza(x, y, s) {
  ctx.fillStyle = "#555";
  ctx.beginPath();
  ctx.arc(x, y, s / 2, 0, Math.PI * 2);
  ctx.arc(x + s, y, s / 2, 0, Math.PI * 2);
  ctx.arc(x, y + s, s / 2, 0, Math.PI * 2);
  ctx.arc(x + s, y + s, s / 2, 0, Math.PI * 2);
  ctx.fill();
}

function trevoColorido(x, y, s, cor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = cor;

  function folha(rot) {
    ctx.save();
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-s * 0.9, -s * 1.3, -s * 2.1, -s * 0.4, -s * 1.35, s * 0.75);
    ctx.bezierCurveTo(-s * 0.5, s * 1.9, s * 0.7, s * 1.1, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  folha(0);
  folha(Math.PI / 2);
  folha(Math.PI);
  folha(Math.PI * 1.5);

  ctx.beginPath();
  ctx.moveTo(6, 18);
  ctx.bezierCurveTo(10, 55, 20, 75, 38, 95);
  ctx.lineWidth = Math.max(4, s * 0.18);
  ctx.strokeStyle = cor;
  ctx.stroke();

  ctx.restore();
}

function logoCaixa(x, y, s) {
  ctx.fillStyle = "#f28c00";
  ctx.fillRect(x, y, s, s);
  ctx.fillStyle = "#139fd3";
  ctx.fillRect(x + s, y, s, s);
  ctx.fillRect(x, y + s, s, s);
  ctx.fillRect(x + s, y + s, s, s);
}

function formatarData(data) {
  return String(data).replaceAll("/", "");
}

function limparCotas(cotas) {
  return String(cotas).replace(/[^0-9]/g, "") || cotas;
}

function arredondarRetangulo(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function sombra() {
  ctx.shadowColor = "rgba(0,0,0,0.38)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 8;
}

function limparSombra() {
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

function baixarPNG() {
  fabricCanvas.discardActiveObject();
  fabricCanvas.renderAll();

  const link = document.createElement("a");
  link.download = "arte-loterica.png";
  link.href = fabricCanvas.toDataURL({ format: "png", quality: 1, multiplier: 1 });
  link.click();
}

function apagarImagem() {
  const obj = fabricCanvas.getActiveObject();
  if (obj) {
    fabricCanvas.remove(obj);
    fabricCanvas.renderAll();
  }
}

document.getElementById("imagemUpload").addEventListener("change", function () {
  const arquivo = this.files[0];
  if (!arquivo) return;

  const reader = new FileReader();

  reader.onload = function (e) {
    fabric.Image.fromURL(e.target.result, function (img) {
      img.scaleToWidth(350);
      img.set({
        left: 350,
        top: 1220,
        cornerColor: "#ffcc00",
        cornerStyle: "circle",
        borderColor: "#00ffff",
        transparentCorners: false
      });

      fabricCanvas.add(img);
      fabricCanvas.setActiveObject(img);
      fabricCanvas.renderAll();
    });
  };

  reader.readAsDataURL(arquivo);
});

document.addEventListener("keydown", e => {
  if (e.key === "Delete") apagarImagem();
});

[
  "loteria",
  "templateArte",
  "nomeLoterica",
  "premio",
  "textoPremio",
  "concurso",
  "dataSorteio",
  "cotas",
  "valor",
  "numeros"
].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("input", atualizarArte);
    el.addEventListener("change", atualizarArte);
  }
});

const biblioteca = {
  personagens:[
    "assets/personagens/personagem1.png",
    "assets/personagens/personagem2.png"
  ],

  carros:[
    "assets/carros/porscheamarela.png",
    "assets/carros/porscheazul.png",
    "assets/carros/porscheprata.png",
    "assets/carros/shelbygt500.png"
  ],

  casas:[
    "assets/casas/casadeluxo1.png",
    "assets/casas/casadeluxo2.png",
    "assets/casas/casadeluxo3.png"
  ],

  avioes:[
    "assets/avioes/airbus.png",
    "assets/avioes/jatinho.png"
  ],

  iates:[
    "assets/iates/iatedeluxo1.png",
    "assets/iates/iatedeluxo2.png"
  ],

  dinheiro:[
    "assets/dinheiro/maocomdinheiro.png",
    "assets/dinheiro/notasde50e100reais.png",
    "assets/dinheiro/notasde100caindo.png"
  ],

  ouro:[
    "assets/ouro/doisblocosdeouro.png",
    "assets/ouro/pilhadeouro.png"
  ]
};

function carregarCategoria(nome){
  document.querySelectorAll(".miniaturas").forEach(div => div.innerHTML = "");

  const box = document.getElementById(`miniaturas-${nome}`);
  if (!box || !biblioteca[nome]) return;

  biblioteca[nome].forEach(src => {
    const img = document.createElement("img");
    img.src = src;
    img.onclick = () => adicionarBiblioteca(src);
    box.appendChild(img);
  });
}

function adicionarBiblioteca(src){
  fabric.Image.fromURL(src, function(img){
    img.scaleToWidth(300);

    img.set({
      left: 390,
      top: 1200,
      selectable: true,
      hasControls: true,
      hasBorders: true,
      cornerColor: "#ffcc00",
      cornerStyle: "circle",
      borderColor: "#00ffff",
      transparentCorners: false
    });

    fabricCanvas.add(img);
    fabricCanvas.setActiveObject(img);
    fabricCanvas.renderAll();
  });
}

function inverterObjeto(){
  const obj = fabricCanvas.getActiveObject();
  if (!obj) return;

  obj.set("flipX", !obj.flipX);
  fabricCanvas.renderAll();
}

function trazerFrente(){
  const obj = fabricCanvas.getActiveObject();
  if (!obj) return;

  obj.bringToFront();
  fabricCanvas.renderAll();
}

function enviarTras(){
  const obj = fabricCanvas.getActiveObject();
  if (!obj) return;

  obj.sendToBack();
  fabricCanvas.renderAll();
}

atualizarArte();