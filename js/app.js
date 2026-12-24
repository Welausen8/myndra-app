/* MyndraLife: app (PWA). Sem etapa de build: arquivos estaticos. */
(function () {
  "use strict";

  var CFG = window.MYNDRA_CONFIG;
  var sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  var app = document.getElementById("app");

  /* ---------- utilitarios ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function hojeISO() {
    // data de hoje no fuso de Sao Paulo, formato AAAA-MM-DD
    return new Intl.DateTimeFormat("en-CA", { timeZone: CFG.fusoHorario }).format(new Date());
  }

  function diasEntre(isoA, isoB) {
    var a = Date.parse(isoA + "T00:00:00Z");
    var b = Date.parse(isoB + "T00:00:00Z");
    return Math.round((b - a) / 86400000);
  }

  function dataLocalISO(timestamp) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: CFG.fusoHorario }).format(new Date(timestamp));
  }

  function saudacaoDoHorario() {
    var h = Number(new Intl.DateTimeFormat("en-US", { timeZone: CFG.fusoHorario, hour: "numeric", hour12: false }).format(new Date()));
    if (h < 5) return "Boa madrugada";
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
  }

  var DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

  /* ---------- telas ---------- */
  function telaCarregando() {
    app.innerHTML = '<div class="carregando"><img src="icons/logo-myndra.png" alt="Myndra" width="170"><span>Rotina com Alma</span></div>';
  }

  function marcaCentral() {
    return '<div class="marca"><img class="logo-img" src="icons/logo-myndra.png" alt="Myndra" width="190"><div class="lema">Rotina com Alma</div></div>';
  }
  var inicialNome = "";
  function cabecalhoMarca() {
    return '<div class="topo"><div><img class="logo-img" src="icons/logo-myndra.png" alt="Myndra" width="150"><div class="lema">Rotina com Alma</div></div>' +
      '<a class="avatar-wrap" href="#/perfil" aria-label="Abrir o meu perfil"><span class="avatar">' + esc(inicialNome || "·") + '</span><span class="avatar-l">Perfil</span></a></div>';
  }

  var BOCAS = {
    esgotada: '<path d="M8.5 16.5c1-1.1 2.2-1.7 3.5-1.7s2.5.6 3.5 1.7"></path>',
    cansada: '<path d="M8.5 15.8c2.2-.9 4.8-.9 7 0"></path>',
    empaz: '<path d="M8.5 15.5h7"></path>',
    bem: '<path d="M8.5 14.2c1 1.4 2.2 2.1 3.5 2.1s2.5-.7 3.5-2.1"></path>',
    inteira: '<path d="M7.8 13.6c.8 2.5 2.5 3.8 4.2 3.8s3.4-1.3 4.2-3.8z"></path>'
  };

  var HUMORES = [["1", "esgotada", "Esgotada"], ["2", "cansada", "Cansada"], ["3", "empaz", "Em paz"], ["4", "bem", "Bem"], ["5", "inteira", "Inteira"]];

  function rosto(tipo) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"></circle><circle cx="9" cy="10" r=".6" fill="currentColor"></circle><circle cx="15" cy="10" r=".6" fill="currentColor"></circle>' + BOCAS[tipo] + "</svg>";
  }

  function topoInicio(nome) {
    if (nome) inicialNome = nome.trim().charAt(0).toUpperCase();
    return cabecalhoMarca();
  }

  function dataPorExtenso() {
    try {
      var t = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
      return t.charAt(0).toUpperCase() + t.slice(1);
    } catch (e) { return ""; }
  }

  function lembrarSenha(sim) {
    try { if (sim) localStorage.setItem("myndra_usa_senha", "1"); else localStorage.removeItem("myndra_usa_senha"); } catch (e) {}
  }
  function usaSenha() {
    try { return localStorage.getItem("myndra_usa_senha") === "1"; } catch (e) { return false; }
  }

  function telaLogin(aviso, modo, nota) {
    modo = modo || (usaSenha() ? "senha" : "codigo");
    var senha = modo === "senha";
    var info = nota || "";
    try {
      if (sessionStorage.getItem("myndra_saiu")) { sessionStorage.removeItem("myndra_saiu"); info = info || "Você saiu da conta. Até breve."; }
    } catch (e) {}
    app.innerHTML =
      '<main class="centro">' +
      marcaCentral() +
      '<h1 style="font-size:30px;margin-top:34px;text-align:center">Todas estamos em movimento, cada uma na sua semana.</h1>' +
      '<p id="intro" class="suave" style="text-align:center;margin-top:12px">' +
      (senha ? "Entre com o seu e-mail e a sua senha." : "Digite seu e-mail e enviamos um código para você entrar. Sem senha.") + "</p>" +
      '<form id="f-login" novalidate>' +
      '<label for="email">Seu e-mail</label>' +
      '<input id="email" type="email" inputmode="email" autocomplete="username" placeholder="voce@exemplo.com" required>' +
      (senha
        ? '<label for="senha">Sua senha</label><input id="senha" type="password" autocomplete="current-password" required>'
        : "") +
      '<button class="btn" type="submit">' + (senha ? "Entrar" : "Enviar código de acesso") + "</button>" +
      '<p id="msg" class="msg' + (aviso ? " erro" : (info ? " ok" : "")) + '" role="status">' + esc(aviso || info) + "</p>" +
      (senha ? '<button class="sair" type="button" id="esqueci">Esqueci minha senha</button>' : "") +
      '<button class="sair" type="button" id="trocar">' + (senha ? "Prefiro receber um código por e-mail" : "Entrar com e-mail e senha") + "</button>" +
      "</form>" +
      '<form id="f-codigo" novalidate hidden>' +
      '<label for="codigo">Código recebido por e-mail</label>' +
      '<input id="codigo" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="Digite o código" style="letter-spacing:.3em;text-align:center;font-size:22px">' +
      '<button class="btn" type="submit">Entrar</button>' +
      '<p id="msg2" class="msg" role="status"></p>' +
      '<button class="sair" type="button" id="outro">Usar outro e-mail</button>' +
      "</form>" +
      "</main>";

    var fLogin = document.getElementById("f-login");
    var fCodigo = document.getElementById("f-codigo");
    var emailEnviado = "";

    document.getElementById("trocar").addEventListener("click", function () {
      telaLogin("", senha ? "codigo" : "senha");
    });
    var esq = document.getElementById("esqueci");
    if (esq) esq.addEventListener("click", function () {
      try { sessionStorage.setItem("myndra_recuperar", "1"); } catch (e) {}
      telaLogin("", "codigo", "Sem problema. Digite seu e-mail e enviamos um código. Depois de entrar, você cria uma nova senha.");
    });

    fLogin.addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var campo = document.getElementById("email");
      var msg = document.getElementById("msg");
      var botao = fLogin.querySelector("button.btn");
      var email = campo.value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.className = "msg erro";
        msg.textContent = "Confira o e-mail digitado.";
        return;
      }

      if (senha) {
        var pw = document.getElementById("senha").value;
        if (!pw) { msg.className = "msg erro"; msg.textContent = "Digite a sua senha."; return; }
        botao.disabled = true;
        msg.className = "msg";
        msg.textContent = "Entrando...";
        var rs = await sb.auth.signInWithPassword({ email: email, password: pw });
        botao.disabled = false;
        if (rs.error) {
          msg.className = "msg erro";
          msg.textContent = (rs.error.status === 429)
            ? "Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo."
            : "E-mail ou senha não conferem. Confira os dados, ou toque em \"Esqueci minha senha\".";
        }
        // se deu certo, onAuthStateChange abre o Inicio
        return;
      }

      botao.disabled = true;
      msg.className = "msg";
      msg.textContent = "Enviando...";
      var r = await sb.auth.signInWithOtp({
        email: email,
        options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true }
      });
      botao.disabled = false;
      if (r.error) {
        msg.className = "msg erro";
        msg.textContent = (r.error.status === 429 || /rate/i.test(r.error.code || r.error.message || ""))
          ? "Já enviamos alguns códigos. Aguarde um pouco e tente de novo."
          : "Não consegui enviar agora. Tente de novo em instantes.";
        return;
      }
      emailEnviado = email;
      fLogin.hidden = true;
      fCodigo.hidden = false;
      document.getElementById("intro").textContent = "Enviamos um código para " + email + ". Digite o código abaixo. Vale olhar também o spam.";
      document.getElementById("codigo").focus();
    });

    fCodigo.addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var msg = document.getElementById("msg2");
      var botao = fCodigo.querySelector("button.btn");
      var codigo = document.getElementById("codigo").value.replace(/\D/g, "");
      if (codigo.length < 6 || codigo.length > 10) {
        msg.className = "msg erro";
        msg.textContent = "Confira o código: só números, como no e-mail.";
        return;
      }
      botao.disabled = true;
      msg.className = "msg";
      msg.textContent = "Entrando...";
      var r = await sb.auth.verifyOtp({ email: emailEnviado, token: codigo, type: "email" });
      botao.disabled = false;
      if (r.error) {
        msg.className = "msg erro";
        msg.textContent = "Esse código não funcionou. Confira os números ou peça um novo.";
      }
    });

    document.getElementById("outro").addEventListener("click", function () {
      telaLogin("", modo);
    });
  }

  /* ---------- Perfil (por enquanto: conta e senha) ---------- */
  function telaPerfil(user, opts) {
    var recuperar = !!(opts && opts.recuperar);
    app.innerHTML =
      '<main class="tela">' + cabecalhoMarca() +
      (recuperar ? '<div class="card"><div class="rotulo">Você entrou</div><h2>Agora crie uma nova senha</h2><p class="suave" style="margin-top:6px">Assim, da próxima vez você entra com e-mail e senha.</p></div>' : "") +
      '<div class="card" id="cartao-voce"><div class="rotulo">Você</div><h2>' + esc(user.email || "") + "</h2></div>" +
      '<div class="card" id="cartao-foco" hidden></div>' +
      '<div class="card" id="cartao-aprovar" hidden><div class="rotulo">Life Bloom</div><h2>Imagens para aprovar</h2><a class="btn" href="#/aprovar" style="display:block;text-align:center;text-decoration:none">Abrir a fila</a></div>' +
      '<div class="card" id="cartao-rit-adm" hidden><div class="rotulo">Life Rituals</div><h2>Intranet do Ritual</h2><p class="suave" style="margin-top:6px">Calendário das semanas: textos, fotos, links e publicação.</p><a class="btn" href="#/admin/rituais" style="display:block;text-align:center;text-decoration:none">Abrir o calendário</a></div>' +
      '<div class="card" id="cartao-jogos-adm" hidden><div class="rotulo">Jogos</div><h2>Intranet dos jogos</h2><p class="suave" style="margin-top:6px">Memória e perguntas: edições, prévia e publicação.</p><a class="btn" href="#/admin/jogos" style="display:block;text-align:center;text-decoration:none">Abrir os jogos</a></div>' +
      '<div class="card"><div class="rotulo">Suporte</div><h2>Fale com a Myndra</h2><p class="suave" style="margin-top:6px">Dúvidas sobre o acesso ou sobre uma imagem do Life Bloom.</p><a class="btn btn-sec" href="#/suporte" style="display:block;text-align:center;text-decoration:none">Escrever para a Myndra</a></div>' +
      '<div class="card" id="cartao-senha"></div>' +
      '<div class="card"><div class="rotulo">Privacidade</div><h2>Seus dados são seus</h2>' +
      '<p class="suave" style="margin-top:6px">O que você escreve e o que registra no Life Body só você vê. As imagens que você compartilha em Life Bloom aparecem para as outras mulheres depois de aprovadas. Em breve você poderá escolher, de forma anônima e sempre começando desligado, se quer ajudar a Myndra a entender melhor como o app é usado.</p>' +
      '<button type="button" class="btn btn-sec" id="apagar-body" style="margin-top:14px;width:100%">Apagar meu histórico do Life Body</button><p id="apagar-msg" class="suave" role="status" aria-live="polite" style="margin-top:10px"></p></div>' +
      '<button class="sair" id="sair">Sair da conta</button></main>' + abas("perfil");
    document.getElementById("sair").addEventListener("click", sair);
    document.getElementById("apagar-body").addEventListener("click", function () {
      var gatilho = this;
      var ov = document.createElement("div");
      ov.className = "modal-ov";
      ov.innerHTML = '<div class="modal-cx" role="alertdialog" aria-modal="true" aria-labelledby="mdl-t"><h2 id="mdl-t">Apagar histórico do Life Body</h2>' +
        '<p>Ao confirmar, todos os seus registros do Life Body serão apagados e não poderão ser recuperados. O resto da sua conta continua como está.</p>' +
        '<button type="button" class="btn" id="mdl-ok">Apagar tudo</button><button type="button" class="btn btn-sec" id="mdl-no">Cancelar</button><p class="suave" id="mdl-er" role="alert"></p></div>';
      document.body.appendChild(ov);
      function fechar() { ov.remove(); gatilho.focus(); }
      document.getElementById("mdl-no").focus();
      document.getElementById("mdl-no").addEventListener("click", fechar);
      ov.addEventListener("click", function (e) { if (e.target === ov) fechar(); });
      document.getElementById("mdl-ok").addEventListener("click", async function () {
        var b = this; b.disabled = true; b.textContent = "Apagando...";
        var r = await sb.rpc("apagar_historico_body");
        if (r.error) { b.disabled = false; b.textContent = "Apagar tudo"; document.getElementById("mdl-er").textContent = "Não foi possível apagar agora. Tente de novo em instantes."; return; }
        ov.remove();
        document.getElementById("apagar-msg").textContent = "Registros apagados";
      });
    });

    sb.rpc("sou_administradora").then(function (r) {
      var ca = document.getElementById("cartao-aprovar");
      if (ca && r.data === true) ca.hidden = false;
      var cr = document.getElementById("cartao-rit-adm");
      if (cr && r.data === true) cr.hidden = false;
      var cj = document.getElementById("cartao-jogos-adm");
      if (cj && r.data === true) cj.hidden = false;
    });

    (async function () {
      try {
        var rp = await sb.from("perfis").select("nome").eq("id", user.id).maybeSingle();
        var nome = rp.data && rp.data.nome ? rp.data.nome : "";
        var cv = document.getElementById("cartao-voce");
        if (cv && nome) cv.innerHTML = '<div class="rotulo">Você</div><h2>' + esc(nome) + '</h2><p class="suave" style="margin-top:4px">' + esc(user.email || "") + "</p>";
        var ra = await sb.from("acessos_flow").select("macrofase_id,tipo,inicio_em").eq("status", "ativo").order("inicio_em", { ascending: true }).limit(1).maybeSingle();
        var cf = document.getElementById("cartao-foco");
        if (cf && ra.data) {
          var f = FOCOS.filter(function (x) { return x.id === ra.data.macrofase_id; })[0];
          var quando = new Date(dataLocalISO(ra.data.inicio_em) + "T12:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
          if (f) { cf.innerHTML = '<div class="rotulo">Seu foco</div><h2>' + esc(f.nome) + '</h2><p class="suave" style="margin-top:4px">Você começou em ' + esc(quando) + (ra.data.tipo === "gratuito" ? ". Três semanas gratuitas, uma de cada vez.</p>" : ". Seis semanas, uma de cada vez.</p>"); cf.hidden = false; }
        }
      } catch (e) {}
    })();

    function cartaoCriada(mensagem) {
      var c = document.getElementById("cartao-senha");
      c.innerHTML =
        '<div class="rotulo">Senha</div><h2>Senha criada</h2>' +
        '<p class="suave" style="margin-top:6px">Você já pode entrar com e-mail e senha neste aparelho. Se esquecer, é só pedir um código por e-mail.</p>' +
        (mensagem ? '<p class="msg ok" role="status">' + esc(mensagem) + "</p>" : "") +
        '<button class="btn btn-sec" type="button" id="trocar-senha">Trocar senha</button>';
      document.getElementById("trocar-senha").addEventListener("click", function () { cartaoForm(false); });
    }

    function cartaoForm(primeira) {
      var c = document.getElementById("cartao-senha");
      c.innerHTML =
        '<div class="rotulo">Senha</div><h2>' + (primeira ? "Criar senha" : "Trocar senha") + "</h2>" +
        '<p class="suave" style="margin-top:6px">Use pelo menos 8 caracteres. O seu celular pode guardar a senha para você. Você continua podendo entrar por código, se preferir.</p>' +
        '<form id="f-senha" novalidate>' +
        '<input type="text" autocomplete="username" value="' + esc(user.email || "") + '" hidden>' +
        '<label for="nova">Nova senha</label>' +
        '<input id="nova" type="password" autocomplete="new-password" minlength="8" required>' +
        '<label for="repete">Repita a nova senha</label>' +
        '<input id="repete" type="password" autocomplete="new-password" minlength="8" required>' +
        '<button class="btn" type="submit">Salvar senha</button>' +
        '<p id="msg" class="msg" role="status"></p></form>';
      document.getElementById("f-senha").addEventListener("submit", async function (ev) {
        ev.preventDefault();
        var msg = document.getElementById("msg");
        var botao = ev.target.querySelector("button.btn");
        var pw = document.getElementById("nova").value;
        var pw2 = document.getElementById("repete").value;
        if (pw.length < 8) { msg.className = "msg erro"; msg.textContent = "Use pelo menos 8 caracteres."; return; }
        if (pw !== pw2) { msg.className = "msg erro"; msg.textContent = "As duas senhas não são iguais. Digite de novo."; return; }
        if (pw.toLowerCase() === (user.email || "").toLowerCase()) { msg.className = "msg erro"; msg.textContent = "A senha não pode ser igual ao e-mail."; return; }
        botao.disabled = true;
        msg.className = "msg";
        msg.textContent = "Salvando...";
        var r = await sb.auth.updateUser({ password: pw });
        botao.disabled = false;
        if (r.error) {
          msg.className = "msg erro";
          var t = r.error.message || "";
          msg.textContent = /different|same/i.test(t)
            ? "Essa já é a sua senha atual. Escolha uma diferente."
            : (/weak|short|least|characters/i.test(t)
              ? "Essa senha é fraca demais. Use 8 ou mais caracteres, misturando letras e números."
              : "Não consegui salvar agora. Tente de novo em instantes.");
          return;
        }
        lembrarSenha(true);
        cartaoCriada("Senha salva com sucesso. Da próxima vez, entre com e-mail e senha.");
      });
    }

    if (usaSenha() && !recuperar) cartaoCriada(""); else cartaoForm(true);
  }

  var ICONES = {
    inicio: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><path d="M9 22V12h6v10"></path>',
    flow: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path>',
    body: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path><path d="M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"></path>',
    "life-bloom": '<path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"></path><circle cx="12" cy="8" r="2"></circle><path d="M12 10v12"></path><path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z"></path><path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z"></path>',
    cadeado: '<rect x="3" y="11" width="18" height="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>',
    perfil: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>'
  };

  function icone(nome) {
    return '<svg class="ic-' + nome + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONES[nome] + "</svg>";
  }

  var SEMANAS_GRATIS = 3;
  var CONVITE_URL = "https://myndralife.com/myndra-365/"; // endereço da página de vendas; vazio = o convite aparece sem botão
  // Life Body: aberto para quem tem acesso pago (e para a administradora)
  var bodyAberto = false, bodyDe = null, admAcesso = false;
  async function verBody(user) {
    if (bodyDe === user.id) return;
    var pago = await sb.from("acessos_flow").select("tipo").in("status", ["ativo", "concluido"]).eq("tipo", "pago").limit(1);
    var adm = await sb.rpc("sou_administradora");
    admAcesso = adm.data === true;
    bodyAberto = !!((pago.data && pago.data.length) || admAcesso);
    if (!pago.error && !adm.error) bodyDe = user.id;
  }

  function abas(atual) {
    var itens = [
      ["inicio", "Início"],
      ["flow", "Life Flow"],
      ["body", "Life Body"],
      ["life-bloom", "Life Bloom"]
    ];
    return (
      '<nav class="abas" aria-label="Navegação">' +
      itens.map(function (i) {
        return '<a href="#/' + i[0] + '"' + (i[0] === atual ? ' aria-current="page"' : "") + '><span class="ic" aria-hidden="true">' + icone(i[0]) + (i[0] === "body" && !bodyAberto ? '<span class="cadeado">' + icone("cadeado") + "</span>" : "") + "</span>" + i[1] + (i[0] === "body" && !bodyAberto ? '<span class="so-leitor">, faz parte do Myndra365</span>' : "") + "</a>";
      }).join("") +
      "</nav>"
    );
  }

  function telaEmBreve(aba, titulo, texto) {
    app.innerHTML =
      '<main class="tela">' + cabecalhoMarca() +
      '<div class="card"><div class="rotulo">Em breve</div><h2>' + esc(titulo) + "</h2>" +
      '<p class="suave" style="margin-top:8px">' + esc(texto) + "</p></div>" +
      '<button class="sair" id="sair">Sair da conta</button></main>' + abas(aba);
    document.getElementById("sair").addEventListener("click", sair);
  }

  function telaBodyFechado() {
    app.innerHTML =
      '<main class="tela">' + cabecalhoMarca() +
      '<div class="card"><div class="rotulo">Life Body</div><h2>Faz parte do Myndra365</h2>' +
      '<p class="suave" style="margin-top:8px">Um espaço para acompanhar o seu corpo no seu ritmo: sintomas, ciclo, hábitos, medicamentos e anotações.</p></div>' +
      '<a class="voltar" href="#/inicio">‹ Início</a></main>' + abas("body");
    window.scrollTo(0, 0);
  }

  /* ---------- dados ---------- */
  async function carregarInicio(user) {
    var out = { perfil: null, acesso: null, ritual: null, ritualSemana: null, passo: null, diasComRegistro: 0, humor: null, semana: 1, diaDaSemana: 1 };

    var rp = await sb.from("perfis").select("nome,visibilidade").eq("id", user.id).maybeSingle();
    out.perfil = rp.data;

    var ra = await sb.from("acessos_flow").select("macrofase_id,tipo,inicio_em").eq("status", "ativo").order("inicio_em", { ascending: true }).limit(1).maybeSingle();
    out.acesso = ra.data;
    if (!ra.data) {
      var rc = await sb.from("acessos_flow").select("id").eq("status", "concluido").limit(1);
      out.temConcluido = !!(rc.data && rc.data.length);
    }

    var hoje = hojeISO();
    var rh = await sb.from("corpo_registros").select("dia_nivel").eq("data", hoje).maybeSingle();
    out.humor = rh.data ? rh.data.dia_nivel : null;

    // Life Rituals: a semana do calendario (domingo a sabado), igual para todas.
    // Mostra a mais recente publicada ate hoje; se a proxima nao estiver pronta, continua a ultima.
    var rrit = await sb.from("rituais").select("semana_inicio,encerramento,itens")
      .eq("publicado", true).lte("semana_inicio", hoje).order("semana_inicio", { ascending: false }).limit(1).maybeSingle();
    out.ritualSemana = rrit.data || null;

    if (!out.acesso) return out;

    var inicio = dataLocalISO(out.acesso.inicio_em);
    var dias = Math.max(0, diasEntre(inicio, hoje));
    out.semana = Math.floor(dias / 7) + 1;
    out.diaDaSemana = (dias % 7) + 1;

    // Ritual da semana: n-esima semana da macrofase
    var rr = await sb.from("flow_semanas")
      .select("numero,microfase,palavra_tema,frase")
      .eq("macrofase_id", out.acesso.macrofase_id)
      .order("numero", { ascending: true })
      .limit(Math.min(out.semana, 7));
    if (rr.data && rr.data.length) out.ritual = rr.data[rr.data.length - 1];

    return out;
  }

  /* ---------- Life Flow (linha do tempo das semanas) ---------- */
  /* ---------- mandala Myndra365: cada Flow com sua cor ---------- */
  var CORES = ["#7E5AAE", "#90712C", "#70875A", "#333D29", "#D5A021", "#A49694"];
  var CORES_SUAVES = ["#EDE6F6", "#F4EEDD", "#E9EFE3", "#E6E8E1", "#FBF2D9", "#F1ECEB"];
  var ORDEM_MANDALA = [1, 2, 3, 4, 5, 6]; // id da macrofase na ordem da mandala
  var FASES = [
    ["Identidade e Essência", "Ciclo Emocional Consciente"],
    ["Clareza e Direcionamento", "Atualização Interna"],
    ["Autocuidado e Corpo", "Ritmo Energético Saudável"],
    ["Espiritualidade e Intuição", "Legado em Construção"],
    ["Carreira e Vocação", "Riqueza e Relação com o Dinheiro"],
    ["Laços de Origem", "Vínculos Escolhidos"]
  ];
  function mandala(area, fase) {
    function pt(r, a) { var t = (a - 90) * Math.PI / 180; return (100 + r * Math.cos(t)).toFixed(1) + "," + (100 + r * Math.sin(t)).toFixed(1); }
    function arco(r0, r1, a0, a1) { return "M" + pt(r1, a0) + " A" + r1 + "," + r1 + " 0 0 1 " + pt(r1, a1) + " L" + pt(r0, a1) + " A" + r0 + "," + r0 + " 0 0 0 " + pt(r0, a0) + " Z"; }
    var h = '<svg class="mandala" viewBox="0 0 200 200" role="img" aria-label="Mandala Myndra365, fase ' + (area * 2 + fase + 1) + ' em destaque">';
    for (var i = 0; i < 12; i++) {
      var atual = i === area * 2 + fase;
      h += '<path d="' + arco(36, atual ? 92 : 86, i * 30, (i + 1) * 30) + '" fill="' + (atual ? CORES[area] : (Math.floor(i / 2) === area ? CORES_SUAVES[area] : "#fff")) + '" stroke="#CFC8B8" stroke-width="1"></path>';
      var p = pt(64, i * 30 + 15).split(",");
      h += '<text x="' + p[0] + '" y="' + (Number(p[1]) + 4.5).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="600" fill="' + (atual ? "#fff" : "#5F6054") + '">' + (i + 1) + "</text>";
    }
    for (var a = 0; a < 6; a++) h += '<path d="' + arco(95, 99, a * 60 + 2, (a + 1) * 60 - 2) + '" fill="' + CORES[a] + '"></path>';
    return h + '<text x="100" y="106" text-anchor="middle" font-size="17" font-weight="600" fill="#6A5BB5" class="mandala-m">Myndra</text></svg>';
  }
  function corDoFlow(macro) { var a = ORDEM_MANDALA.indexOf(macro); return "--flow:" + CORES[a] + ";--flow-suave:" + CORES_SUAVES[a]; }
  function topoFlow(macro, semana, rotulo, titulo) {
    var a = ORDEM_MANDALA.indexOf(macro), f = semana > 3 ? 1 : 0;
    return '<div class="topo-flow"><div><div class="rotulo">' + esc(rotulo) + '</div><h1 class="titulo-pg">' + esc(titulo) + '</h1><span class="selo-fase">' + (a * 2 + f + 1) + ". " + esc(FASES[a][f]) + "</span></div>" + mandala(a, f) + "</div>";
  }

  // sem Flow ativo: quem nunca começou escolhe o gratuito; quem já fez algum escolhe o próximo
  async function destinoSemFlow() {
    var r = await sb.from("acessos_flow").select("id").eq("status", "concluido").limit(1);
    return r.data && r.data.length ? "#/proximo" : "#/escolher";
  }

  async function telaFlow(user, macroVer) {
    telaCarregando();
    var ra = macroVer
      ? await sb.from("acessos_flow").select("macrofase_id,tipo,inicio_em,status").eq("macrofase_id", macroVer).in("status", ["ativo", "concluido"]).maybeSingle()
      : await sb.from("acessos_flow").select("macrofase_id,tipo,inicio_em,status").eq("status", "ativo").order("inicio_em", { ascending: true }).limit(1).maybeSingle();
    if (!ra.data) { location.hash = macroVer ? "#/flow" : await destinoSemFlow(); return; }
    var revendo = !!macroVer && ra.data.status === "concluido";
    if (macroVer && !revendo) { location.hash = "#/flow"; return; }
    var concl = await sb.from("acessos_flow").select("macrofase_id,inicio_em").eq("status", "concluido").order("inicio_em", { ascending: true });
    var concluidos = (concl.data || []).filter(function (x) { return x.macrofase_id !== ra.data.macrofase_id; });
    var foco = FOCOS.filter(function (f) { return f.id === ra.data.macrofase_id; })[0] || FOCOS[0];
    var dias = Math.max(0, diasEntre(dataLocalISO(ra.data.inicio_em), hojeISO()));
    var semana = revendo ? 99 : Math.floor(dias / 7) + 1;
    var gratis = !revendo && ra.data.tipo === "gratuito" && !admAcesso;
    var limite = gratis ? SEMANAS_GRATIS : 6;
    var registros = 0;
    var pre = revendo ? "#/flow/m/" + ra.data.macrofase_id + "/semana/" : "#/flow/semana/";
    if (!revendo && semana <= limite) {
      var rr = await sb.from("flow_semanas").select("numero").eq("macrofase_id", ra.data.macrofase_id).order("numero", { ascending: true }).limit(semana);
      var atual = rr.data && rr.data.length ? rr.data[rr.data.length - 1] : null;
      if (atual) { var rd = await sb.rpc("dias_com_registro", { p_semana: atual.numero }); registros = rd.data || 0; }
    }
    var escritosPorSemana = {};
    for (var w = 1; w <= (admAcesso || revendo ? 6 : Math.min(semana, limite)); w++) {
      if (!window.MYNDRA_FLOW[foco.id + "-" + w]) continue;
      var ds = await dadosSemana(foco.id, w);
      if (ds) escritosPorSemana[w] = diasEscritos(ds.textos);
    }
    var certo = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';
    var itens = foco.semanas.map(function (palavra, i) {
      var n = i + 1;
      var fechada = n > limite;
      var estado = fechada ? "futura" : n < semana ? "feita" : (n === semana ? "atual" : "futura");
      var sub = fechada ? "Faz parte do Myndra365"
        : estado === "atual" ? (registros === 1 ? "1 dia com registro" : registros + " dias com registro")
        : estado === "feita" ? "Semana concluída"
        : (n === semana + 1 ? "Chega no domingo, às 18:08" : "Em breve");
      var rot = estado === "atual" ? "Esta semana · Semana " + n : "Semana " + n;
      var miolo = '<span class="lt-txt"><span class="lt-rot">' + esc(rot) + '</span><span class="lt-nome">' + esc(palavra) + '</span><span class="lt-sub">' + esc(sub) + "</span></span>" +
        (estado === "atual" ? '<span class="lt-seta" aria-hidden="true">›</span>' : "");
      var temConteudo = (estado !== "futura" || admAcesso) && window.MYNDRA_FLOW[foco.id + "-" + n];
      if (temConteudo) {
        var escritos = escritosPorSemana[n] || 0;
        if (escritos) miolo = miolo.replace('<span class="lt-sub">' + esc(sub), '<span class="lt-sub">' + esc(escritos === 1 ? "1 dia escrito" : escritos + " dias escritos"));
        if (estado !== "atual") miolo += '<span class="lt-seta" aria-hidden="true">›</span>';
        return '<div class="lt-item"><span class="lt-no ' + estado + '">' + (estado === "feita" ? certo : "") + '</span><a class="lt-cartao ' + estado + '" href="' + pre + n + '">' + miolo + "</a></div>";
      }
      return '<div class="lt-item"><span class="lt-no ' + estado + '">' + (estado === "feita" ? certo : "") + "</span>" +
        (estado === "atual" ? '<a class="lt-cartao ' + estado + '" href="#/ritual">' + miolo + "</a>" : '<div class="lt-cartao ' + estado + '">' + miolo + "</div>") + "</div>";
    }).map(function (html, i) {
      if (i !== 0 && i !== 3) return html;
      var a = ORDEM_MANDALA.indexOf(foco.id), f = i ? 1 : 0;
      return '<div class="lt-fase">' + (a * 2 + f + 1) + ". " + esc(FASES[a][f]) + "</div>" + html;
    }).join("");
    var reflexao = '<div class="lt-item"><span class="lt-no reflexao"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path></svg></span>' +
      (function () {
        var abre = !gratis && window.MYNDRA_FLOW[foco.id + "-7"] && (semana >= 7 || admAcesso || revendo);
        var corpo = '<span class="lt-txt"><span class="lt-rot">Semana 7 · Reflexão</span><span class="lt-nome">Integração</span><span class="lt-sub">' + (gratis ? "Faz parte do Myndra365" : (abre ? "Olhar para trás" : "Chega depois da semana 6")) + "</span></span>" + (abre ? '<span class="lt-seta" aria-hidden="true">›</span>' : "");
        return abre ? '<a class="lt-cartao" href="' + pre + '7">' + corpo + "</a></div>" : '<div class="lt-cartao futura">' + corpo + "</div></div>";
      })();
    app.innerHTML =
      '<main class="tela" style="' + corDoFlow(foco.id) + '">' + cabecalhoMarca() +
      (revendo ? '<a class="voltar" href="#/flow">' + svgi('<path d="m15 18-6-6 6-6"></path>') + "Voltar ao meu Flow de agora</a>" : "") +
      '<div style="margin-top:22px">' + topoFlow(foco.id, Math.min(semana, limite), revendo ? "Flow concluído" : (concluidos.length ? "Seu Life Flow de agora" : "Seu primeiro Life Flow"), foco.nome) + "</div>" +
      '<p class="suave" style="margin-top:8px;font-size:14.5px">' + (revendo ? "Você concluiu este Flow. Pode reler tudo o que escreveu, sem alterar nada." : gratis ? "Três semanas gratuitas, uma de cada vez, com o Life Flow e o Life Ritual." : "Seis semanas, uma de cada vez, e uma semana final para olhar para trás.") + "</p>" +
      '<div class="linha-tempo">' + itens + reflexao + "</div>" +
      (!revendo && !gratis && (semana >= 8 || admAcesso) ? '<div class="card"><div class="rotulo">Quando você quiser</div><h2>Qual vem agora?</h2><p class="suave" style="margin-top:8px">' + (semana >= 8 ? "Este Flow chegou ao fim. O que você escreveu fica guardado, e o próximo só começa quando você decidir." : "Para a administradora: abre a escolha do próximo Flow.") + '</p><a class="btn" href="#/proximo" style="display:block;text-align:center;text-decoration:none;margin-top:12px">Escolher o próximo Flow</a></div>' : "") +
      (!revendo && concluidos.length ? '<div class="card"><div class="rotulo">Flows que você já fez</div>' + concluidos.map(function (x) {
        var f2 = FOCOS.filter(function (f) { return f.id === x.macrofase_id; })[0];
        return f2 ? '<a class="lt-cartao" href="#/flow/m/' + f2.id + '" style="display:flex;margin-top:8px"><span class="lt-txt"><span class="lt-nome">' + esc(f2.nome) + '</span><span class="lt-sub">Reler o que você escreveu</span></span><span class="lt-seta" aria-hidden="true">›</span></a>' : "";
      }).join("") + "</div>" : "") +
      (gratis ? '<div class="nota-areia">' + (semana > limite ? "As suas três semanas gratuitas foram concluídas." : "Quando as três semanas terminarem, você decide se o Myndra365 é para você.") + " O que você viveu fica guardado.</div>" : "") +
      '<p class="bordao">Todas estamos em movimento, cada uma na sua semana.</p></main>' + abas("flow");
    window.scrollTo(0, 0);
  }

  /* ---------- Life Flow: a semana (contexto, tarefa e os 7 dias) ---------- */
  // número da semana no calendário de 52, os 7 dias e o que ela já escreveu
  async function dadosSemana(macro, n) {
    var rs = await sb.from("flow_semanas").select("numero").eq("macrofase_id", macro).order("numero", { ascending: true }).limit(n);
    if (rs.error || !rs.data || rs.data.length < n) return null;
    var numero = rs.data[n - 1].numero;
    var rt = await sb.from("flow_tarefas").select("id,dia").eq("semana_numero", numero);
    if (rt.error || !rt.data) return null;
    var ids = {}, textos = {};
    rt.data.forEach(function (t) { ids[t.dia] = t.id; });
    if (rt.data.length) {
      var rr = await sb.from("registros_tarefa").select("tarefa_id,texto,como_foi").in("tarefa_id", rt.data.map(function (t) { return t.id; }));
      if (rr.error) return null;
      (rr.data || []).forEach(function (r) {
        rt.data.forEach(function (t) {
          if (t.id === r.tarefa_id) { textos["d" + t.dia] = r.texto || ""; textos["p" + t.dia] = r.como_foi || ""; }
        });
      });
    }
    return { numero: numero, ids: ids, textos: textos };
  }
  function diaEscrito(textos, k) { return !!((textos["d" + k] || "").trim() || (textos["p" + k] || "").trim()); }
  function diasEscritos(textos) {
    var n = 0;
    for (var d = 1; d <= 7; d++) if (diaEscrito(textos, d)) n++;
    return n;
  }

  async function telaFlowSemana(user, n, macroVer) {
    telaCarregando();
    var ra = macroVer
      ? await sb.from("acessos_flow").select("macrofase_id,tipo,inicio_em,status").eq("macrofase_id", macroVer).eq("status", "concluido")
      : await sb.from("acessos_flow").select("macrofase_id,tipo,inicio_em,status").eq("status", "ativo").order("inicio_em", { ascending: true });
    if (!ra.data || !ra.data.length) { location.hash = macroVer ? "#/flow" : await destinoSemFlow(); return; }
    var acesso = ra.data[0];
    var macro = acesso.macrofase_id;
    var revendo = !!macroVer;
    var voltaPara = revendo ? "#/flow/m/" + macro : "#/flow";
    var c = window.MYNDRA_FLOW[macro + "-" + n];
    var dias = Math.max(0, diasEntre(dataLocalISO(acesso.inicio_em), hojeISO()));
    var semana = revendo ? 99 : Math.floor(dias / 7) + 1;
    if (!c || (!revendo && !admAcesso && (n > semana || (acesso.tipo === "gratuito" && n > SEMANAS_GRATIS)))) { location.hash = voltaPara; return; }
    var foco = FOCOS.filter(function (f) { return f.id === macro; })[0];
    var sem = await dadosSemana(macro, n);
    if (!sem) {
      app.innerHTML = '<main class="tela">' + cabecalhoMarca() + '<p class="suave" style="margin-top:24px">Não consegui abrir a sua semana agora. Confira a internet e tente de novo.</p><a class="voltar" href="' + voltaPara + '">Voltar ao Life Flow</a></main>' + abas("flow");
      return;
    }
    var textos = sem.textos;
    function ler(campo) { return textos[campo] || ""; }
    var diaHoje = n === semana ? (dias % 7) + 1 : 0;
    var paginaTres = "";
    function cartaoJournal(arq, microfase, texto) {
      return '<div class="card journal-card"><div class="rotulo">Life Journal · ' + esc(microfase) + '</div>' +
        '<p class="lin">' + esc(texto) + '</p>' +
        '<button type="button" class="btn" id="baixar-journal" data-arq="' + arq + '" data-nome="Life Journal ' + esc(microfase.normalize("NFD").replace(/[\u0300-\u036f]/g, "")) + '.pdf" style="margin-top:12px;width:100%">Baixar o Journal em PDF</button>' +
        '<p class="msg" id="msg-journal" role="status" style="margin-top:8px"></p></div>';
    }
    if (n === 3 && macro === 1) {
      var s1 = await dadosSemana(macro, 1), s2 = await dadosSemana(macro, 2);
      var blocos = [
        ["O seu retrato", s1 && s1.textos.d7], ["Os seus valores", s2 && s2.textos.d2], ["O padrão que você nomeou", textos.d2]
      ].filter(function (b) { return b[1] && b[1].trim(); }).map(function (b) {
        return '<div class="pag-bloco"><div class="rotulo">' + esc(b[0]) + '</div><p class="reler-t">' + esc(b[1].trim()) + "</p></div>";
      }).join("");
      paginaTres = '<div class="card pag-tres"><div class="rotulo">A sua página das três semanas</div><p class="suave" style="margin:6px 0 4px">Com as suas palavras, para guardar.</p>' +
        (blocos || '<p class="reler-t">Quando você escrever o retrato, os valores e o nome do padrão, eles aparecem aqui.</p>') + "</div>" +
        cartaoJournal("1-1.pdf", "Identidade e Essência", "Para imprimir e desenhar o que você escreveu no app, com a roda do agora, a linha da energia e a carta para a sua reação. São 9 páginas, em A4.") +
        (acesso.tipo === "gratuito" && !admAcesso ? '<div class="card convite"><div class="rotulo">Se quiser continuar</div>' +
          '<p class="lin">Você passou três semanas olhando para quem é hoje, para o que importa e para o que se repete. O que você escreveu fica guardado na sua conta.</p>' +
          '<p class="lin">As próximas três semanas, o Ciclo Emocional Consciente, olham para o que você sente, para a pausa antes de responder e para os limites. Fazem parte do Myndra365, que também abre os outros cinco Flows.</p>' +
          '<p class="suave" style="margin-top:8px">Sem pressa. Esta página continua sua, seguindo ou não.</p>' +
          (CONVITE_URL ? '<a class="btn" href="' + CONVITE_URL + '" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none;margin-top:14px">Conhecer o Myndra365</a>' : "") + "</div>" : "");
    }

    if (macro === 2 && n === 3) {
      paginaTres = cartaoJournal("2-1.pdf", "Clareza e Direcionamento", "Para imprimir e desenhar o que você escreveu no app, com a sua lista, o que estava pela metade e os dois caminhos da sua decisão. São 9 páginas, em A4.");
    }
    if (macro === 2 && n >= 4 && n <= 6) {
      paginaTres = cartaoJournal("2-2.pdf", "Atualização Interna", "Para imprimir e desenhar o que você escreveu no app, com o canto da semana, o seu dia em dois tempos e a revisão semanal. São 9 páginas, em A4.");
    }
    if (macro === 3 && n === 3) {
      paginaTres = cartaoJournal("3-1.pdf", "Autocuidado e Corpo", "Para imprimir e desenhar o que você escreveu no app, com as três pausas, o movimento com prazer e o que o corpo vem pedindo. São 9 páginas, em A4.");
    }
    if (macro === 3 && n >= 4 && n <= 6) {
      paginaTres = cartaoJournal("3-2.pdf", "Ritmo Energético Saudável", "Para imprimir e desenhar o que você escreveu no app, com a lista da sua saúde, a comida e o corpo, e a energia ao longo do dia. São 9 páginas, em A4.");
    }
    if (macro === 4 && n === 3) {
      paginaTres = cartaoJournal("4-1.pdf", "Espiritualidade e Intuição", "Para imprimir e desenhar o que você escreveu no app, com o seu silêncio, o caderno de palpites e o que sustenta a sua confiança. São 9 páginas, em A4.");
    }
    if (macro === 4 && n >= 4 && n <= 6) {
      paginaTres = cartaoJournal("4-2.pdf", "Legado em Construção", "Para imprimir e desenhar o que você escreveu no app, com o que preenche os seus dias, as seis dimensões e as suas escolhas para 2027. São 9 páginas, em A4.");
    }
    if (macro === 5 && n === 3) {
      paginaTres = cartaoJournal("5-1.pdf", "Carreira e Vocação", "Para imprimir e desenhar o que você escreveu no app, com o seu dia comum, o passo pequeno e os blocos do seu talento. São 9 páginas, em A4.");
    }
    if (macro === 5 && n >= 4 && n <= 6) {
      paginaTres = cartaoJournal("5-2.pdf", "Riqueza e Relação com o Dinheiro", "Para imprimir e desenhar o que você escreveu no app, com o que entra e sai, o que cansa e vale no trabalho e a frase sobre o seu valor. São 9 páginas, em A4.");
    }
    if (macro === 6 && n === 3) {
      paginaTres = cartaoJournal("6-1.pdf", "Laços de Origem", "Para imprimir e desenhar o que você escreveu no app, com o mapa das pessoas, o que aprendeu em casa e o seu papel nas relações. São 9 páginas, em A4.");
    }
    if (macro === 6 && n >= 4 && n <= 6) {
      paginaTres = cartaoJournal("6-2.pdf", "Vínculos Escolhidos", "Para imprimir e desenhar o que você escreveu no app, com os grupos de amizades, o limite pequeno e o pedido de apoio. São 9 páginas, em A4.");
    }
    if (macro === 1 && n >= 4 && n <= 6) {
      paginaTres = cartaoJournal("1-2.pdf", "Ciclo Emocional Consciente", "Para imprimir e desenhar o que você escreveu no app, com a palavra de cada dia, o desenho da pausa e a frase do seu limite. São 9 páginas, em A4.");
    }

    var rp = await sb.from("perfis").select("prioridade_1,prioridade_2").eq("id", user.id).maybeSingle();
    var doMapa = rp.data && (rp.data.prioridade_1 === macro || rp.data.prioridade_2 === macro);
    var abertura = !c.abertura ? "" : ra.data.length > 1 ? c.abertura.outroFlow : (doMapa ? c.abertura.lifesense : "");

    // o que ela escreveu em semanas anteriores e esta semana pede para reler
    var antigos = {};
    var pedidas = [];
    c.dias.forEach(function (d) { (d.antes || []).forEach(function (x) { if (pedidas.indexOf(x.semana) < 0) pedidas.push(x.semana); }); });
    for (var j = 0; j < pedidas.length; j++) {
      var anterior = await dadosSemana(macro, pedidas[j]);
      if (anterior) antigos[pedidas[j]] = anterior.textos;
    }
    function blocoAntes(d) {
      var itens = (d.antes || []).map(function (x) {
        var t = ((antigos[x.semana] || {})["d" + x.dia] || "").trim();
        return t ? '<p class="reler-t"><strong>' + esc(x.rotulo) + "</strong> " + esc(t) + "</p>" : "";
      }).join("");
      return itens ? '<div class="reler">' + itens + "</div>" : "";
    }

    function ps(lista) { return lista.map(function (t) { return '<p class="lin">' + t + "</p>"; }).join(""); }
    function secao(titulo, corpo, aberta) {
      return '<details class="secao"' + (aberta ? " open" : "") + "><summary>" + esc(titulo) + '</summary><div class="corpo">' + corpo + "</div></details>";
    }
    var listaDias = c.dias.map(function (d, i) {
      var k = i + 1;
      var feito = diaEscrito(textos, k);
      return '<details class="dia-flow' + (k === diaHoje ? " hoje" : "") + '" data-dia="' + k + '"' + (k === diaHoje ? " open" : "") + ">" +
        '<summary><span class="tarefa-dia">Dia ' + k + '</span><span class="tarefa-txt"><span class="tarefa-t">' + esc(d.titulo) + '</span><span class="tarefa-s">' +
        (k === diaHoje ? "Hoje" : "") + '<span class="dia-ok">' + (feito ? (k === diaHoje ? " · " : "") + "Escrito" : "") + "</span></span></span></summary>" +
        '<div class="corpo"><p class="lin">' + esc(d.texto) + "</p>" +
        blocoAntes(d) +
        (d.reler ? '<div class="reler" data-reler="' + d.reler.join(",") + '"></div>' : "") +
        '<textarea class="campo-obs" data-campo="d' + k + '" rows="' + (d.linhas || 5) + '" aria-label="Seu texto do dia ' + k + '" placeholder="Escreva aqui...">' + esc(ler("d" + k)) + "</textarea>" +
        '<label for="p' + n + "-" + k + '">Hoje eu percebi...</label><input type="text" id="p' + n + "-" + k + '" data-campo="p' + k + '" value="' + esc(ler("p" + k)) + '">' +
        (k === 7 ? '<section class="subir"><div class="rotulo">' + esc(c.refletirTitulo || "Para refletir, com o retrato pronto") + '</div>' + c.refletir.map(function (t) { return '<p class="lin">' + esc(t) + "</p>"; }).join("") + "</section>" + (revendo ? "" : blocoImagens()) : "") + "</div></details>";
    }).join("");

    app.innerHTML =
      '<main class="tela" style="' + corDoFlow(macro) + '">' + cabecalhoMarca() +
      '<a class="voltar" href="' + voltaPara + '">' + svgi('<path d="m15 18-6-6 6-6"></path>') + "Voltar ao Life Flow</a>" +
      (revendo ? '<div class="nota-areia" style="margin-top:14px">Você está relendo um Flow concluído. Dá para ler tudo, mas não para alterar.</div>' : "") +
      '<div style="margin-top:18px">' + topoFlow(macro, n, foco.nome + " · Semana " + n, foco.semanas[n - 1] || "Integração") + "</div>" +
      (abertura ? '<div class="nota-areia" style="margin-top:14px">' + esc(abertura) + "</div>" : "") +
      secao("Por que olhar para isso", ps(c.porque), true) +
      '<div class="card card-tarefa"><div class="rotulo">Sua tarefa da semana</div><h2>' + esc(c.resumo) + "</h2>" + ps(c.tarefa) + "</div>" +
      secao("Como fazer", '<ol class="passos">' + c.como.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>", false) +
      secao("Um exemplo", [].concat(c.exemplo).map(function (t) { return '<p class="lin exemplo">' + esc(t) + "</p>"; }).join(""), false) +
      '<h2 class="titulo-sec">Sua semana</h2><p class="suave" style="margin-top:4px">Um pedaço por dia. O que ficar para depois continua com você.</p>' +
      '<div class="tarefas">' + listaDias + "</div>" +
      '<p class="humor-ok" id="flow-ok" role="status"></p><p class="suave pequeno" style="margin-top:6px">O que você escreve fica guardado na sua conta.</p>' +
      '<div class="card"><div class="rotulo">Antes de fechar a semana</div><p style="font-size:15px">' + esc(c.leva) + "</p></div>" + paginaTres +
      "</main>" + abas("flow");

    function montarReler() {
      app.querySelectorAll(".reler[data-reler]").forEach(function (el) {
        var itens = el.dataset.reler.split(",").map(function (k) {
          var t = ler("d" + k).trim();
          return t ? '<p class="reler-t"><strong>Dia ' + k + "</strong> " + esc(t) + "</p>" : "";
        }).join("");
        el.innerHTML = itens ? '<div class="rotulo">O que você escreveu</div>' + itens : "";
      });
    }
    montarReler();
    ligarImagens(user, sem.numero);
    var bj = document.getElementById("baixar-journal");
    if (bj) bj.addEventListener("click", async function () {
      var msgj = document.getElementById("msg-journal");
      msgj.textContent = "Preparando o seu arquivo...";
      try {
        var ses = await sb.auth.getSession();
        var tk = ses.data && ses.data.session ? ses.data.session.access_token : "";
        var resp = await fetch(CFG.supabaseUrl + "/functions/v1/journal?arq=" + encodeURIComponent(bj.dataset.arq), {
          headers: { Authorization: "Bearer " + tk, apikey: CFG.supabaseKey }
        });
        if (!resp.ok) throw new Error("x");
        var blob = await resp.blob();
        var href = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = href; a.download = bj.dataset.nome || "Life Journal.pdf";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(href); }, 60000);
        msgj.textContent = "";
      } catch (e) {
        msgj.textContent = "O Journal ainda não está disponível. Fale com a Myndra pelo Perfil, que a gente resolve.";
      }
    });

    var espera = {};
    async function guardar(k) {
      clearTimeout(espera[k]); delete espera[k];
      var aviso = document.getElementById("flow-ok");
      var r = await sb.from("registros_tarefa").upsert(
        { perfil_id: user.id, tarefa_id: sem.ids[k], texto: ler("d" + k), como_foi: ler("p" + k), atualizado_em: new Date().toISOString() },
        { onConflict: "perfil_id,tarefa_id" });
      if (aviso) aviso.textContent = r.error ? "Não consegui guardar agora. Não saia da página e tente escrever mais um pouco." : "Guardado.";
    }
    app.querySelectorAll("[data-campo]").forEach(function (campo) {
      var bloco = campo.closest(".dia-flow"), k = Number(bloco.dataset.dia);
      if (revendo) { campo.readOnly = true; return; }
      campo.addEventListener("input", function () {
        textos[campo.dataset.campo] = campo.value;
        bloco.querySelector(".dia-ok").textContent = diaEscrito(textos, k) ? (k === diaHoje ? " · " : "") + "Escrito" : "";
        clearTimeout(espera[k]);
        espera[k] = setTimeout(function () { guardar(k); }, 900);
      });
      campo.addEventListener("change", function () { if (espera[k]) guardar(k); montarReler(); });
    });
    window.scrollTo(0, 0);
  }

  /* ---------- Life Bloom: imagens da semana ---------- */
  var MAX_IMAGENS = 3, fotosAbertas = {};
  async function pedirFoto(caminho, opcoes) {
    var s = await sb.auth.getSession();
    opcoes = opcoes || {};
    opcoes.headers = { "X-Myndra-Token": s.data.session ? s.data.session.access_token : "" };
    return fetch("api/foto.php?" + caminho, opcoes);
  }
  // as fotos só saem do servidor com o login, e só são baixadas quando chegam perto da tela
  function carregarFotos(area) {
    async function abrir(img) {
      var id = img.dataset.foto;
      try {
        if (!fotosAbertas[id]) {
          var r = await pedirFoto("a=ver&id=" + id);
          if (!r.ok) throw new Error();
          fotosAbertas[id] = URL.createObjectURL(await r.blob());
        }
        img.src = fotosAbertas[id];
      } catch (e) { img.alt = "Não foi possível carregar a imagem"; }
    }
    var imgs = area.querySelectorAll("img[data-foto]");
    if (!window.IntersectionObserver) { imgs.forEach(abrir); return; }
    var olho = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) { if (i.isIntersecting) { olho.unobserve(i.target); abrir(i.target); } });
    }, { rootMargin: "300px" });
    imgs.forEach(function (i) { olho.observe(i); });
  }
  // redesenha a foto menor: pesa menos e não leva junto local, data nem modelo do celular
  function reduzirImagem(arquivo) {
    return new Promise(function (ok, erro) {
      var url = URL.createObjectURL(arquivo), img = new Image();
      img.onload = function () {
        var e = Math.min(1, 1080 / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * e); c.height = Math.round(img.height * e);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = function () { URL.revokeObjectURL(url); erro(); };
      img.src = url;
    });
  }

  function blocoImagens() {
    return '<section class="subir" id="subir"></section>';
  }

  async function ligarImagens(user, semanaNumero) {
    var el = document.getElementById("subir");
    if (!el) return;
    var rp = await sb.from("perfis").select("nome").eq("id", user.id).maybeSingle();
    var nome = ((rp.data && rp.data.nome) || "").split(" ")[0];
    var escolhidas = [], quem = "sem", apelido = "", aviso = "", enviando = false;
    var jaEnviadas = 0;
    async function contar() {
      var r = await sb.from("momentos").select("id").eq("semana_numero", semanaNumero);
      jaEnviadas = r.data ? r.data.length : 0;
    }
    await contar();
    if (!el.isConnected) return;
    try { apelido = localStorage.getItem("myndra_apelido_" + user.id) || ""; } catch (e) {}

    function desenhar() {
      var vagas = MAX_IMAGENS - jaEnviadas;
      var opcoes = [["sem", "Sem nome", "Só a imagem aparece"], ["apelido", "Um apelido", "Você escolhe como"]];
      if (nome) opcoes.push(["nome", esc(nome), "Só o primeiro nome"]);
      el.innerHTML = '<div class="rotulo">Life Bloom</div><h3>As imagens da sua semana</h3>' +
        '<p class="lin">Se quiser, escolha até ' + MAX_IMAGENS + " imagens do que você viveu ou do que representa esta semana. Não precisa explicar. Compartilhar é opcional.</p>" +
        (jaEnviadas ? '<p class="suave pequeno" style="margin-top:10px">' + (jaEnviadas === 1 ? "1 imagem sua desta semana está" : jaEnviadas + " imagens suas desta semana estão") + ' em <a href="#/life-bloom">Life Bloom</a>.</p>' : "") +
        (vagas > 0 ?
          '<div class="miniaturas">' + escolhidas.map(function (s, i) { return '<button type="button" class="mini" data-tirar="' + i + '" aria-label="Tirar esta imagem"><img src="' + s + '" alt=""><span>×</span></button>'; }).join("") +
          (escolhidas.length < vagas ? '<label class="mini mais">+<input type="file" accept="image/*" multiple id="arquivos" aria-label="Escolher imagens"></label>' : "") + "</div>" +
          (escolhidas.length ?
            '<p class="pergunta">Como você quer aparecer?</p><div class="quem">' +
            opcoes.map(function (o) { return '<button type="button" data-quem="' + o[0] + '" aria-pressed="' + (quem === o[0]) + '"><strong>' + o[1] + "</strong><span>" + o[2] + "</span></button>"; }).join("") + "</div>" +
            (quem === "apelido" ? '<input type="text" id="apelido" maxlength="20" placeholder="Seu apelido" aria-label="Seu apelido" value="' + esc(apelido) + '">' : "") +
            '<p class="suave pequeno" style="margin-top:12px">As outras mulheres do app vão ver a imagem depois que a Myndra aprovar. Cuide para não aparecer o rosto de quem não autorizou (crianças, principalmente), endereço, documentos ou informações de saúde. Você pode apagar quando quiser.</p>' +
            '<button type="button" class="btn" id="compartilhar">Compartilhar</button>' : "")
          : "") +
        '<p class="msg" role="status">' + esc(aviso) + "</p>";

      var arq = el.querySelector("#arquivos");
      if (arq) arq.addEventListener("change", async function () {
        var lista = Array.prototype.slice.call(arq.files, 0, vagas - escolhidas.length);
        aviso = "";
        for (var i = 0; i < lista.length; i++) {
          try { escolhidas.push(await reduzirImagem(lista[i])); } catch (e) { aviso = "Não consegui abrir uma das imagens. Tente outra."; }
        }
        desenhar();
      });
      el.querySelectorAll("[data-tirar]").forEach(function (b) { b.addEventListener("click", function () { escolhidas.splice(Number(b.dataset.tirar), 1); desenhar(); }); });
      el.querySelectorAll("[data-quem]").forEach(function (b) { b.addEventListener("click", function () { quem = b.dataset.quem; aviso = ""; desenhar(); }); });
      var ap = el.querySelector("#apelido");
      if (ap) ap.addEventListener("input", function () { apelido = ap.value; });
      var env = el.querySelector("#compartilhar");
      if (env) env.addEventListener("click", async function () {
        if (enviando) return;
        var assinatura = quem === "nome" ? nome : (quem === "apelido" ? apelido.trim() : "");
        if (quem === "apelido" && !assinatura) { aviso = "Escreva o apelido ou escolha outra opção."; desenhar(); return; }
        if (quem === "apelido") { try { localStorage.setItem("myndra_apelido_" + user.id, assinatura); } catch (e) {} }
        enviando = true; env.disabled = true; env.textContent = "Enviando...";
        var falhou = false;
        while (escolhidas.length && !falhou) {
          try {
            var dados = new FormData();
            dados.append("foto", await (await fetch(escolhidas[0])).blob(), "foto.jpg");
            dados.append("semana", semanaNumero);
            dados.append("assinatura", assinatura);
            var r = await pedirFoto("a=enviar", { method: "POST", body: dados });
            if (!r.ok) falhou = true; else escolhidas.shift();
          } catch (e) { falhou = true; }
        }
        enviando = false;
        await contar();
        aviso = falhou ? "Não consegui enviar agora. Tente de novo em instantes." : "Enviado. Aparece para as outras depois de aprovado.";
        desenhar();
      });
    }
    desenhar();
  }

  var FLOR = '<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"></path><circle cx="12" cy="8" r="2"></circle><path d="M12 10v12"></path><path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z"></path><path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z"></path></svg>';

  async function telaEntreNos(user) {
    telaCarregando();
    var r = await sb.rpc("mural_entre_nos");
    var lista = r.data || [];
    function desenhar() {
      var colunas = ["", ""];
      lista.forEach(function (i, k) {
        var situacao = i.minha
          ? (i.situacao === "aguardando" ? "Aguardando aprovação" : (i.situacao === "recusada" ? "Não publicada" : (i.recebeu_flor ? FLOR + "Recebeu flores" : "")))
          : "";
        colunas[k % 2] += '<figure class="foto"><img data-foto="' + i.id + '" alt="Imagem compartilhada' + (i.assinatura ? " por " + esc(i.assinatura) : "") + '">' +
          (i.assinatura ? "<figcaption>" + esc(i.assinatura) + "</figcaption>" : "") +
          (i.minha ? '<button type="button" data-apagar="' + i.id + '">Apagar</button>' : "") +
          (i.minha ? (situacao ? '<span class="recebeu">' + situacao + "</span>" : "")
            : '<button type="button" class="flor" data-flor="' + i.id + '" aria-pressed="' + !!i.dei_flor + '" aria-label="Deixar uma flor">' + FLOR + "</button>") + "</figure>";
      });
      app.innerHTML = '<main class="tela">' + cabecalhoMarca() +
        '<div class="rotulo" style="margin-top:18px">Life Bloom</div><h1 style="font-size:32px">Semanas de muitas mulheres</h1>' +
        '<p class="suave" style="margin-top:6px">Pequenos momentos, diferentes histórias, muitas formas de florescer. Compartilhe um pouco do que você viveu nesta semana e ofereça flores às experiências que tocaram você.</p>' +
        (lista.length ? '<div class="mural"><div>' + colunas[0] + "</div><div>" + colunas[1] + "</div></div>"
          : '<p class="suave" style="margin-top:18px">' + (r.error ? "Não consegui abrir as imagens agora. Tente de novo em instantes." : "Ainda não há imagens por aqui.") + "</p>") +
        (lista.length ? '<p class="suave fim-mural">Alguma imagem não combinou com este espaço? <a href="#/suporte">Fale com a Myndra</a>.</p>' : "") +
        '<p class="msg" role="status" id="entre-ok"></p></main>' + abas("life-bloom");
      carregarFotos(app);
      function falha() { document.getElementById("entre-ok").textContent = "Não consegui agora. Tente de novo."; }
      app.querySelectorAll("[data-flor]").forEach(function (b) { b.addEventListener("click", async function () {
        var item = lista.filter(function (i) { return String(i.id) === b.dataset.flor; })[0];
        var dar = !item.dei_flor;
        var rf = dar ? await sb.from("momentos_flores").insert({ momento_id: item.id })
          : await sb.from("momentos_flores").delete().eq("momento_id", item.id).eq("perfil_id", user.id);
        if (rf.error) { falha(); return; }
        item.dei_flor = dar; b.setAttribute("aria-pressed", String(dar));
      }); });
      app.querySelectorAll("[data-apagar]").forEach(function (b) { b.addEventListener("click", async function () {
        if (b.dataset.certeza !== "1") { b.dataset.certeza = "1"; b.textContent = "Apagar mesmo?"; return; }
        var ra = await pedirFoto("a=apagar&id=" + b.dataset.apagar, { method: "POST" });
        if (!ra.ok) { falha(); return; }
        lista = lista.filter(function (i) { return String(i.id) !== b.dataset.apagar; }); desenhar();
      }); });
    }
    desenhar();
    window.scrollTo(0, 0);
  }

  /* ---------- Fale com a Myndra ---------- */
  function telaSuporte(user) {
    app.innerHTML = '<main class="tela">' + cabecalhoMarca() +
      '<a class="voltar" href="#/perfil">Voltar ao Perfil</a>' +
      '<div class="rotulo" style="margin-top:18px">Suporte</div><h1 style="font-size:32px">Fale com a Myndra</h1>' +
      '<p class="suave" style="margin-top:6px">Escreva com calma. Se for sobre uma imagem do Life Bloom, conte como ela é, para a gente encontrar. Respondemos pelo seu e-mail.</p>' +
      '<form id="sup-form" class="card" style="margin-top:16px">' +
      '<label class="suave" for="sup-assunto">Assunto</label>' +
      '<select id="sup-assunto" class="campo-lin"><option value="imagem">Uma imagem do Life Bloom</option><option value="acesso">O meu acesso</option><option value="outro">Outro assunto</option></select>' +
      '<label class="suave" for="sup-msg" style="display:block;margin-top:12px">Mensagem</label>' +
      '<textarea id="sup-msg" class="campo-obs" rows="6" maxlength="1500"></textarea>' +
      '<button class="btn" type="submit" id="sup-env">Enviar</button>' +
      '<p class="msg" role="status" id="sup-ok"></p></form></main>' + abas("perfil");
    document.getElementById("sup-form").addEventListener("submit", async function (e) {
      e.preventDefault();
      var msg = document.getElementById("sup-msg").value.trim(), ok = document.getElementById("sup-ok"), bt = document.getElementById("sup-env");
      if (msg.length < 5) { ok.textContent = "Escreva um pouco mais, para a gente entender."; return; }
      bt.disabled = true; ok.textContent = "Enviando...";
      try {
        var s = await sb.auth.getSession();
        var r = await fetch("api/suporte.php", { method: "POST",
          headers: { "Content-Type": "application/json", "X-Myndra-Token": s.data.session ? s.data.session.access_token : "" },
          body: JSON.stringify({ assunto: document.getElementById("sup-assunto").value, mensagem: msg }) });
        if (r.ok) { document.getElementById("sup-form").innerHTML = '<div class="rotulo">Mensagem enviada</div><h2>Recebemos a sua mensagem</h2><p class="suave" style="margin-top:6px">Obrigada por avisar. Respondemos pelo seu e-mail.</p>'; return; }
        ok.textContent = r.status === 429 ? "Você já enviou algumas mensagens hoje. Tente de novo amanhã." : "Não consegui enviar agora. Tente de novo em instantes.";
      } catch (x) { ok.textContent = "Não consegui enviar agora. Confira a internet e tente de novo."; }
      bt.disabled = false;
    });
  }

  /* ---------- aprovação das imagens (só a administradora) ---------- */
  /* ---------- Intranet: calendario do Life Rituals (so administradora) ---------- */
  var RIT_TIPOS = [
    ["assistir", "Assistir", "Filme, série ou documentário", "Link para saber mais"],
    ["ouvir", "Ouvir", "Playlist, podcast ou álbum", "Link da playlist"],
    ["aroma", "Aroma", "Aroma da semana", "Link (opcional)"],
    ["provar", "Provar", "Receita ou bebida", "Link do passo a passo"],
    ["gesto", "Um gesto de 10 minutos", "Nome do gesto", "Link no site"],
    ["ler", "Ler", "Texto ou livro", "Link para ler (opcional)"]
  ];
  var TAGS_RIT = { provar: "Life Body", gesto: "Life Glow" };
  var BOTOES_RIT = { assistir: "Saiba mais", ouvir: "Abrir a playlist", aroma: "Saiba mais", provar: "Ver o passo a passo", gesto: "Ver no site", ler: "Ler no site" };
  var FOTOS_RIT = [["", "A do próprio quadro"], ["assistir", "Tela"], ["ouvir", "Fones"], ["aroma", "Aroma"], ["provar", "Comida"], ["gesto", "Gesto"], ["ler", "Leitura"], ["body", "Corpo"], ["bussola", "Bússola"], ["lanterna", "Lanterna"]];
  function fotoPadrao(tipo, p) { return p || (/^extra\d+$/.test(tipo) ? "lanterna" : tipo); }
  var MESES_ADM = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

  function isoMais(iso, n) {
    var d = new Date(iso + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function domingoDe(iso) {
    return isoMais(iso, -new Date(iso + "T12:00:00Z").getUTCDay());
  }
  function dataCurta(iso) { var p = iso.split("-"); return p[2] + "/" + p[1]; }

  // reduz a foto no proprio aparelho antes de enviar (fica leve e rapida no app)
  function reduzirImagem(arquivo, maxLado) {
    return new Promise(function (ok, erro) {
      var img = new Image(), url = URL.createObjectURL(arquivo);
      img.onload = function () {
        var k = Math.min(1, maxLado / Math.max(img.width, img.height));
        var c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * k));
        c.height = Math.max(1, Math.round(img.height * k));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { if (b) ok(b); else erro(new Error("sem imagem")); }, "image/jpeg", 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); erro(new Error("imagem invalida")); };
      img.src = url;
    });
  }

  // aceita só links http(s); sem esquema, completa com https://
  function linkLimpo(txt) {
    var u = String(txt || "").trim();
    if (!u) return "";
    if (/^https?:\/\//i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return null;
    return "https://" + u;
  }

  async function telaAdminRituais(user) {
    if (!admAcesso) { location.hash = "#/inicio"; return; }
    telaCarregando();
    document.body.classList.add("adm-larga");
    var rr = await sb.from("rituais").select("semana_inicio,encerramento,itens,publicado").order("semana_inicio", { ascending: true });
    if (rr.error) {
      app.innerHTML = '<main class="tela"><a class="voltar" href="#/perfil">‹ Perfil</a><div class="card"><h2>Não consegui abrir o calendário agora.</h2><p class="suave" style="margin-top:8px">Tente de novo em instantes.</p></div></main>';
      return;
    }
    var linhas = {};
    (rr.data || []).forEach(function (x) { linhas[x.semana_inicio] = x; });
    var hoje = hojeISO(), semanaHoje = domingoDe(hoje);
    var mes = hoje.slice(0, 7), sel = semanaHoje;
    var fotos = {}, sujo = false;

    app.innerHTML =
      '<main class="tela adm"><a class="voltar" href="#/perfil">‹ Perfil</a>' +
      '<div class="rotulo" style="margin-top:14px">Intranet</div><h1 class="adm-titulo">Life Rituals</h1>' +
      '<p class="suave" style="margin-top:4px">Cada semana vai de domingo a sábado. A semana publicada entra no app sozinha no domingo.</p>' +
      '<div class="ad-grade"><section id="ad-cal" class="ad-cal"></section><section id="ad-ed" class="ad-ed"></section></div>' +
      '<section class="ad-glow card" id="ad-glow"><div class="rotulo">Life Glow</div><h2>Cartão fixo no Início</h2>' +
      '<p class="suave" style="margin:4px 0 10px">Aparece antes do Life Lab. Atualize sempre que houver assunto novo na seção do site.</p>' +
      '<label for="gl-t">Título</label><input type="text" id="gl-t" maxlength="90" placeholder="Ex.: Novo no Life Glow">' +
      '<label for="gl-d">Texto curto</label><textarea id="gl-d" rows="3" maxlength="240" placeholder="Uma ou duas frases sobre o assunto"></textarea>' +
      '<label for="gl-u">Link da página no site</label><input type="text" id="gl-u" inputmode="url" placeholder="https://...">' +
      '<label for="gl-b">Texto do botão</label><input type="text" id="gl-b" maxlength="30" placeholder="Ver no site">' +
      '<label class="gl-chk"><input type="checkbox" id="gl-p"> Mostrar no Início</label>' +
      '<div class="ad-acoes"><button type="button" class="btn" id="gl-salvar">Salvar o cartão</button></div><p class="msg" role="status" id="gl-msg"></p></section>' +
      '<div id="ad-previa" class="ad-previa" hidden></div></main>';
    (async function () {
      var g = await sb.from("life_glow_cartao").select("titulo,texto,url,botao,publicado").eq("id", 1).maybeSingle();
      var d = g.data || {};
      document.getElementById("gl-t").value = d.titulo || "";
      document.getElementById("gl-d").value = d.texto || "";
      document.getElementById("gl-u").value = d.url || "";
      document.getElementById("gl-b").value = d.botao || "";
      document.getElementById("gl-p").checked = !!d.publicado;
      document.getElementById("gl-salvar").addEventListener("click", async function () {
        var m = document.getElementById("gl-msg"), t = document.getElementById("gl-t").value.trim(), u = linkLimpo(document.getElementById("gl-u").value);
        var pub = document.getElementById("gl-p").checked;
        if (u === null) { m.textContent = "O link precisa começar com https://"; return; }
        if (pub && !t) { m.textContent = "Escreva um título para mostrar o cartão."; return; }
        var r = await sb.from("life_glow_cartao").upsert({ id: 1, titulo: t, texto: document.getElementById("gl-d").value.trim(), url: u || null, botao: document.getElementById("gl-b").value.trim() || "Ver no site", publicado: pub, atualizado_em: new Date().toISOString() });
        m.textContent = r.error ? "Não consegui salvar agora. Tente de novo." : (pub ? "Salvo. O cartão já aparece no Início." : "Salvo. O cartão está escondido do Início.");
      });
    })();
    var calEl = document.getElementById("ad-cal"), edEl = document.getElementById("ad-ed"), preEl = document.getElementById("ad-previa");

    function resumoSemana(r) {
      var n = r && Array.isArray(r.itens) ? r.itens.length : 0;
      return n ? n + (n === 1 ? " quadro" : " quadros") : "Sem quadros";
    }

    function selo(s) {
      var r = linhas[s];
      if (!r) return ['Vazia', 'vazia'];
      if (!r.publicado) return ['Rascunho', 'rascunho'];
      return s > hoje ? ['Agendada', 'agendada'] : ['Publicada', 'publicada'];
    }

    function pintarCal() {
      var ano = Number(mes.slice(0, 4)), m = Number(mes.slice(5, 7));
      var ultimoDia = new Date(Date.UTC(ano, m, 0)).getUTCDate();
      var ultimo = mes + "-" + (ultimoDia < 10 ? "0" : "") + ultimoDia;
      var s = domingoDe(mes + "-01"), linhasHtml = "";
      while (s <= ultimo) {
        var dias = "";
        for (var i = 0; i < 7; i++) {
          var di = isoMais(s, i);
          dias += '<span class="' + (di.slice(0, 7) === mes ? "" : "fora") + (di === hoje ? " hoje" : "") + '">' + Number(di.slice(8, 10)) + "</span>";
        }
        var sl = selo(s), r = linhas[s];
        linhasHtml += '<button type="button" class="ad-sem' + (s === sel ? " sel" : "") + (s === semanaHoje ? " atual" : "") + '" data-s="' + s + '">' +
          '<span class="ad-dias">' + dias + "</span>" +
          '<span class="ad-info"><b>' + esc(resumoSemana(r)) + '</b><i class="ad-selo ' + sl[1] + '">' + sl[0] + "</i></span></button>";
        s = isoMais(s, 7);
      }
      calEl.innerHTML =
        '<div class="ad-mes"><button type="button" class="ad-nav" data-nav="-1" aria-label="Mês anterior">‹</button>' +
        "<div>" + MESES_ADM[m - 1] + " de " + ano + '</div><button type="button" class="ad-nav" data-nav="1" aria-label="Próximo mês">›</button></div>' +
        '<div class="ad-cab"><span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span></div>' +
        linhasHtml + '<button type="button" class="ad-hoje" data-hoje="1">Ir para a semana de hoje</button>';
    }

    function blocoHtml(tipo, rotulo, ph1, ph2, it) {
      it = it || {};
      var foto = fotos[tipo] || "";
      return '<div class="ad-bloco" data-k="' + tipo + '"><div class="ad-bt">' + esc(rotulo) + "</div>" +
        '<input type="text" class="ad-t" placeholder="' + esc(ph1) + '" value="' + esc(it.t || "") + '">' +
        '<textarea class="ad-d" rows="2" placeholder="Texto curto">' + esc(it.d || "") + "</textarea>" +
        '<input type="text" class="ad-u" inputmode="url" placeholder="' + esc(ph2) + '" value="' + esc(it.u || "") + '">' +
        '<details class="ad-pers"' + (it.r || it.g !== undefined || it.b || it.p ? " open" : "") + "><summary>Personalizar este quadro</summary>" +
        '<label>Nome do quadro</label><input type="text" class="ad-r" placeholder="' + esc(rotulo) + '" value="' + esc(it.r || "") + '">' +
        '<label>Etiqueta (opcional)</label><input type="text" class="ad-g" placeholder="Sem etiqueta" value="' + esc(it.g !== undefined ? it.g : (TAGS_RIT[tipo] || "")) + '">' +
        '<label>Texto do botão</label><input type="text" class="ad-b" placeholder="' + esc(BOTOES_RIT[tipo] || "") + '" value="' + esc(it.b || "") + '">' +
        '<label>Foto padrão (quando não houver foto sua)</label><select class="ad-p">' +
        FOTOS_RIT.map(function (f) { return '<option value="' + f[0] + '"' + ((it.p || "") === f[0] ? " selected" : "") + ">" + f[1] + "</option>"; }).join("") + "</select></details>" +
        '<div class="ad-foto"><span class="ad-mini" style="background-image:url(' + (foto ? esc(foto) : "img/rit/" + fotoPadrao(tipo, it.p) + ".jpg") + ')"></span>' +
        '<label class="ad-up">Escolher foto<input type="file" accept="image/*" hidden></label>' +
        (foto ? '<button type="button" class="ad-limpa">Usar a foto padrão</button>' : '<span class="ad-pad">Foto padrão</span>') + "</div></div>";
    }

    function blocoExtraHtml(k, it) {
      var h = blocoHtml(k, "Mais uma sugestão", "Título da sugestão", "Link (opcional)", it);
      return h.replace('<div class="ad-bt">Mais uma sugestão</div>', '<div class="ad-bt">Quadro extra <button type="button" class="ad-rm">Remover este quadro</button></div>');
    }

    function pintarEd(base) {
      var r = base || linhas[sel] || null;
      var itens = r && Array.isArray(r.itens) ? r.itens : [];
      fotos = {};
      itens.forEach(function (x) { if (x.f && x.k !== "lab") fotos[x.k] = x.f; });
      var labs = itens.filter(function (x) { return x.k === "lab"; }).slice(0, 3);
      var fim = isoMais(sel, 6), sl = selo(sel);
      var outras = Object.keys(linhas).filter(function (k) { return k !== sel; }).sort().reverse();
      var corpo = RIT_TIPOS.map(function (t) {
        return blocoHtml(t[0], t[1], t[2], t[3], itens.filter(function (x) { return x.k === t[0]; })[0]);
      }).join("");
      var extras = itens.filter(function (x) { return /^extra\d+$/.test(x.k); }).map(function (x) { return blocoExtraHtml(x.k, x); }).join("");
      var lab = "";
      for (var i = 0; i < 3; i++) {
        var l = labs[i] || {};
        lab += '<div class="ad-bloco" data-lab="1"' + (l.f ? ' data-f="' + esc(l.f) + '"' : "") + '><div class="ad-bt">Indicação ' + (i + 1) + "</div>" +
          '<input type="text" class="ad-t" placeholder="Nome do produto" value="' + esc(l.t || "") + '">' +
          '<textarea class="ad-d" rows="2" placeholder="Por que indicar (curto)">' + esc(l.d || "") + "</textarea>" +
          '<input type="text" class="ad-u" inputmode="url" placeholder="Link de afiliada" value="' + esc(l.u || "") + '">' +
          '<div class="ad-foto"><span class="ad-mini" style="background-image:url(' + (l.f ? esc(l.f) : "img/rit/lab.jpg") + ')"></span>' +
          '<label class="ad-up">Foto do produto<input type="file" accept="image/*" hidden></label>' +
          (l.f ? '<button type="button" class="ad-limpa">Tirar a foto</button>' : '<span class="ad-pad">Sem foto</span>') + "</div></div>";
      }
      var publicada = !!(linhas[sel] && linhas[sel].publicado);
      edEl.innerHTML =
        '<div class="ad-ed-topo"><div><div class="rotulo">Semana de ' + dataCurta(sel) + " a " + dataCurta(fim) + '</div><span class="ad-selo ' + sl[1] + '">' + sl[0] + "</span></div></div>" +
        '<div class="ad-sec">Quadros</div>' + corpo + '<div id="ad-extras">' + extras + "</div>" +
        '<button type="button" class="btn btn-sec" id="ad-add" style="margin-top:14px">+ Adicionar um quadro</button>' +
        '<div class="ad-sec">Life Lab · até 3 indicações</div>' + lab +
        '<label for="ad-enc">Frase final (fecha a semana)</label><textarea id="ad-enc" rows="2" placeholder="Uma frase curta para fechar a semana">' + esc(r && r.encerramento || "") + "</textarea>" +
        (outras.length
          ? '<div class="ad-copia"><label for="ad-de">Copiar de outra semana</label><div class="ad-copia-l"><select id="ad-de">' +
            outras.map(function (k) { return '<option value="' + k + '">Semana de ' + dataCurta(k) + " · " + esc(resumoSemana(linhas[k])) + "</option>"; }).join("") +
            '</select><button type="button" class="btn btn-sec" id="ad-copiar">Copiar</button></div></div>'
          : "") +
        '<div class="ad-acoes"><button type="button" class="btn btn-sec" id="ad-prev">Ver prévia</button>' +
        '<button type="button" class="btn btn-sec" id="ad-salvar">Salvar</button>' +
        '<button type="button" class="btn" id="ad-pub">' + (publicada ? "Voltar para rascunho" : "Publicar") + "</button></div>" +
        '<p class="msg" role="status" id="ad-msg"></p>';
      sujo = !!base;
    }

    function msg(t) { var el = document.getElementById("ad-msg"); if (el) el.textContent = t; }

    function coletar() {
      var itens = [], erroLink = false;
      function lerBloco(b, k, comFoto) {
        var t = b.querySelector(".ad-t").value.trim();
        if (!t) return;
        var it = { k: k, t: t };
        var d = b.querySelector(".ad-d").value.trim(); if (d) it.d = d;
        var u = linkLimpo(b.querySelector(".ad-u").value);
        if (u === null) erroLink = true; else if (u) it.u = u;
        if (comFoto && fotos[k]) it.f = fotos[k];
        if (comFoto) {
          var rr2 = b.querySelector(".ad-r").value.trim(); if (rr2) it.r = rr2;
          var gg = b.querySelector(".ad-g").value.trim(); if (gg !== (TAGS_RIT[k] || "")) it.g = gg;
          var bb = b.querySelector(".ad-b").value.trim(); if (bb) it.b = bb;
          var pp = b.querySelector(".ad-p").value; if (pp) it.p = pp;
        }
        itens.push(it);
      }
      edEl.querySelectorAll(".ad-bloco[data-k]").forEach(function (b) { lerBloco(b, b.dataset.k, true); });
      edEl.querySelectorAll(".ad-bloco[data-lab]").forEach(function (b) {
        var n0 = itens.length; lerBloco(b, "lab", false);
        if (itens.length > n0 && b.dataset.f) itens[itens.length - 1].f = b.dataset.f;
      });
      return {
        erroLink: erroLink,
        semana_inicio: sel,
        encerramento: document.getElementById("ad-enc").value.trim() || null,
        itens: itens
      };
    }

    async function salvar(novoPublicado) {
      var p = coletar();
      if (p.erroLink) { msg("Um dos links não parece um endereço da internet. Confira e tente de novo."); return false; }
      delete p.erroLink;
      var atual = linhas[sel] ? !!linhas[sel].publicado : false;
      p.publicado = novoPublicado === null ? atual : novoPublicado;
      if (p.publicado && !p.itens.length) { msg("Preencha ao menos um quadro antes de publicar."); return false; }
      p.atualizado_em = new Date().toISOString();
      msg("Salvando...");
      var rs = await sb.from("rituais").upsert(p, { onConflict: "semana_inicio" }).select("semana_inicio,encerramento,itens,publicado").single();
      if (rs.error || !rs.data) { msg("Não consegui salvar agora. Tente de novo."); return false; }
      linhas[sel] = rs.data;
      sujo = false;
      return true;
    }

    function ligarEd() {
      edEl.querySelectorAll("input, textarea").forEach(function (el) { el.addEventListener("input", function () { sujo = true; }); });
      function ligarBloco(b) {
        b.querySelectorAll("input, textarea").forEach(function (el) { el.addEventListener("input", function () { sujo = true; }); });
        var rm = b.querySelector(".ad-rm");
        if (rm) rm.addEventListener("click", function () {
          if (!window.confirm("Remover este quadro extra desta semana?")) return;
          delete fotos[b.dataset.k]; b.remove(); sujo = true;
        });
        var k = b.dataset.k, arq = b.querySelector('input[type="file"]');
        arq.addEventListener("change", async function () {
          var f = arq.files && arq.files[0];
          if (!f) return;
          msg("Enviando a foto...");
          try {
            var blob = await reduzirImagem(f, 1400);
            var caminho = sel + "/" + k + "-" + Date.now() + ".jpg";
            var up = await sb.storage.from("rituais").upload(caminho, blob, { contentType: "image/jpeg" });
            if (up.error) throw up.error;
            fotos[k] = sb.storage.from("rituais").getPublicUrl(caminho).data.publicUrl;
            sujo = true;
            b.querySelector(".ad-mini").style.backgroundImage = "url(" + fotos[k] + ")";
            var pad = b.querySelector(".ad-pad");
            if (pad) { var bt = document.createElement("button"); bt.type = "button"; bt.className = "ad-limpa"; bt.textContent = "Usar a foto padrão"; pad.replaceWith(bt); bt.addEventListener("click", limpar); }
            msg("Foto enviada. Clique em Salvar para guardar.");
          } catch (e) { msg("Não consegui enviar a foto. Tente outra imagem."); }
          arq.value = "";
        });
        b.querySelector(".ad-p").addEventListener("change", function () {
          if (!fotos[k]) b.querySelector(".ad-mini").style.backgroundImage = "url(img/rit/" + fotoPadrao(k, b.querySelector(".ad-p").value) + ".jpg)";
        });
        var lb = b.querySelector(".ad-limpa");
        function limpar() {
          delete fotos[k]; sujo = true;
          b.querySelector(".ad-mini").style.backgroundImage = "url(img/rit/" + fotoPadrao(k, b.querySelector(".ad-p").value) + ".jpg)";
          var x = b.querySelector(".ad-limpa");
          if (x) { var sp = document.createElement("span"); sp.className = "ad-pad"; sp.textContent = "Foto padrão"; x.replaceWith(sp); }
        }
        if (lb) lb.addEventListener("click", limpar);
      }
      edEl.querySelectorAll(".ad-bloco[data-k]").forEach(ligarBloco);
      edEl.querySelectorAll(".ad-bloco[data-lab]").forEach(function (b) {
        var arq = b.querySelector('input[type="file"]'), mini = b.querySelector(".ad-mini");
        function tirar() {
          delete b.dataset.f; sujo = true; mini.style.backgroundImage = "url(img/rit/lab.jpg)";
          var x = b.querySelector(".ad-limpa");
          if (x) { var sp = document.createElement("span"); sp.className = "ad-pad"; sp.textContent = "Sem foto"; x.replaceWith(sp); }
        }
        var lb = b.querySelector(".ad-limpa"); if (lb) lb.addEventListener("click", tirar);
        arq.addEventListener("change", async function () {
          var f = arq.files && arq.files[0];
          if (!f) return;
          msg("Enviando a foto...");
          try {
            var blob = await reduzirImagem(f, 1400);
            var ordem = Array.prototype.indexOf.call(edEl.querySelectorAll(".ad-bloco[data-lab]"), b) + 1;
            var caminho = sel + "/lab" + ordem + "-" + Date.now() + ".jpg";
            var up = await sb.storage.from("rituais").upload(caminho, blob, { contentType: "image/jpeg" });
            if (up.error) throw up.error;
            b.dataset.f = sb.storage.from("rituais").getPublicUrl(caminho).data.publicUrl;
            sujo = true; mini.style.backgroundImage = "url(" + b.dataset.f + ")";
            var pad = b.querySelector(".ad-pad");
            if (pad) { var bt = document.createElement("button"); bt.type = "button"; bt.className = "ad-limpa"; bt.textContent = "Tirar a foto"; pad.replaceWith(bt); bt.addEventListener("click", tirar); }
            msg("Foto enviada. Clique em Salvar para guardar.");
          } catch (e) { msg("Não consegui enviar a foto. Tente outra imagem."); }
          arq.value = "";
        });
      });
      document.getElementById("ad-add").addEventListener("click", function () {
        var usados = {};
        edEl.querySelectorAll(".ad-bloco[data-k]").forEach(function (b) { usados[b.dataset.k] = true; });
        var n = 1;
        while (usados["extra" + n] && n <= 8) n++;
        if (n > 8) { msg("São no máximo 8 quadros extras por semana."); return; }
        var cx = document.createElement("div");
        cx.innerHTML = blocoExtraHtml("extra" + n, {});
        var novo = cx.firstChild;
        document.getElementById("ad-extras").appendChild(novo);
        ligarBloco(novo);
        sujo = true;
        novo.querySelector(".ad-t").focus();
      });
      var cp = document.getElementById("ad-copiar");
      if (cp) cp.addEventListener("click", function () {
        var de = linhas[document.getElementById("ad-de").value];
        if (!de) return;
        pintarEd({ encerramento: de.encerramento, itens: de.itens });
        ligarEd();
        msg("Copiado. Revise e clique em Salvar.");
      });
      document.getElementById("ad-prev").addEventListener("click", function () {
        var p = coletar();
        preEl.innerHTML = '<div class="ad-previa-caixa"><button type="button" class="ad-fechar" id="ad-fechar">Fechar a prévia</button>' +
          '<div class="home" style="background:#fff">' + ritualItensHtml(p) + "</div></div>";
        preEl.hidden = false;
        document.getElementById("ad-fechar").addEventListener("click", function () { preEl.hidden = true; });
      });
      document.getElementById("ad-salvar").addEventListener("click", async function () {
        if (await salvar(null)) { msg("Salvo."); pintarCal(); }
      });
      document.getElementById("ad-pub").addEventListener("click", async function () {
        var publicada = !!(linhas[sel] && linhas[sel].publicado);
        if (await salvar(!publicada)) {
          var dom = sel > hoje ? " Ela entra no app no domingo, " + dataCurta(sel) + "." : " Já está no app.";
          pintarEd(); ligarEd();
          msg(publicada ? "A semana voltou para rascunho e saiu do app." : "Publicada." + dom);
          pintarCal();
        }
      });
    }

    calEl.addEventListener("click", function (e) {
      var nav = e.target.closest("[data-nav]"), sm = e.target.closest(".ad-sem"), h = e.target.closest("[data-hoje]");
      if (nav) {
        var a = Number(mes.slice(0, 4)), m = Number(mes.slice(5, 7)) + Number(nav.dataset.nav);
        if (m < 1) { m = 12; a--; } else if (m > 12) { m = 1; a++; }
        mes = a + "-" + (m < 10 ? "0" : "") + m;
        pintarCal();
        return;
      }
      var alvo = h ? semanaHoje : (sm ? sm.dataset.s : null);
      if (!alvo) return;
      if (alvo !== sel && sujo && !window.confirm("Você tem alterações sem salvar nesta semana. Trocar de semana mesmo assim?")) return;
      sel = alvo;
      if (h) mes = hoje.slice(0, 7);
      pintarCal(); pintarEd(); ligarEd();
      if (window.innerWidth < 900) edEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    pintarCal(); pintarEd(); ligarEd();
    window.scrollTo(0, 0);
  }

  async function telaAprovar() {
    telaCarregando();
    var r = await sb.rpc("fila_aprovacao");
    var fila = r.data || [];
    app.innerHTML = '<main class="tela">' + cabecalhoMarca() +
      '<a class="voltar" href="#/perfil">Voltar ao Perfil</a>' +
      '<div class="rotulo" style="margin-top:18px">Life Bloom</div><h1 style="font-size:32px">Para aprovar</h1>' +
      (fila.length ? "" : '<p class="suave" style="margin-top:12px">' + (r.error ? "Não consegui abrir a fila agora." : "Nenhuma imagem esperando.") + "</p>") +
      fila.map(function (i) {
        return '<div class="card aprovar" data-id="' + i.id + '"><img data-foto="' + i.id + '" alt="Imagem enviada">' +
          '<p class="suave pequeno">' + (i.assinatura ? "Assina como " + esc(i.assinatura) : "Sem nome") + " · " + esc(new Date(i.enviada_em).toLocaleDateString("pt-BR")) +
          (i.avisos ? " · " + i.avisos + (i.avisos === 1 ? " aviso" : " avisos") : "") + "</p>" +
          '<button type="button" class="btn" data-sim="1">' + (i.no_mural ? "Manter no mural" : "Publicar") + "</button>" +
          '<button type="button" class="btn btn-sec" data-sim="">' + (i.no_mural ? "Tirar do mural" : "Não publicar") + "</button></div>";
      }).join("") + '<p class="msg" role="status" id="aprovar-ok"></p></main>' + abas("perfil");
    carregarFotos(app);
    app.querySelectorAll(".aprovar button").forEach(function (b) { b.addEventListener("click", async function () {
      var c = b.closest(".aprovar");
      var rd = await sb.rpc("decidir_momento", { p_id: Number(c.dataset.id), p_publicar: !!b.dataset.sim });
      if (rd.error) { document.getElementById("aprovar-ok").textContent = "Não consegui agora. Tente de novo."; return; }
      c.remove();
      document.getElementById("aprovar-ok").textContent = b.dataset.sim ? "Publicada." : "Fora do mural.";
    }); });
    window.scrollTo(0, 0);
  }

  /* ---------- Life Body ---------- */
  function svgi(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  var AVISOS = { "Sangramento após a relação": "Sangramento depois da relação merece uma conversa com a sua médica." };
  var CATEGORIAS = [
    [1, "Temperatura corporal", false, ["Fogachos", "Suor noturno", "Calafrios", "Palpitações", "Sem alterações"], '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"></path>'],
    [2, "Sono", false, ["Dificuldade para dormir", "Acordei de madrugada", "Acordei suada", "Acordei cansada", "Sem alterações"], '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>'],
    [3, "Humor e emoções", false, ["Irritação", "Ansiedade", "Tristeza", "Choro fácil", "Oscilações de humor", "Baixa autoestima", "Sem alterações"], '<circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><path d="M9 9h.01M15 9h.01"></path>'],
    [4, "Memória e cognição", false, ["Esquecimentos", "Névoa mental", "Dificuldade de foco", "Sem alterações"], '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path>'],
    [5, "Energia e disposição", false, ["Cansaço", "Desânimo", "Sem alterações"], '<rect width="16" height="10" x="2" y="7" rx="2"></rect><path d="M22 11v2M6 11v2M10 11v2"></path>'],
    [6, "Dores e desconfortos", false, ["Dor de cabeça", "Dor nas articulações", "Dor muscular", "Sensibilidade nos seios", "Tontura", "Formigamento", "Sem alterações"], '<path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>'],
    [7, "Digestão e intestino", false, ["Estufamento", "Prisão de ventre", "Intestino solto", "Azia", "Sem alterações"], '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path><path d="M7 2v20"></path><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path>'],
    [8, "Peso e apetite", false, ["Ganho de peso", "Barriga maior", "Sem alterações"], '<rect x="3" y="3" width="18" height="18" rx="4"></rect><path d="M8 9a4 4 0 0 1 8 0"></path><path d="m12 9 2-2"></path>'],
    [9, "Saúde íntima", true, ["Ressecamento", "Coceira", "Ardência", "Sem alterações"], '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>'],
    [10, "Saúde urinária", true, ["Urgência", "Escape de urina", "Ardência", "Acordar à noite para urinar", "Infecção de repetição", "Sem alterações"], '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"></path>'],
    [11, "Sexualidade", true, ["Desejo baixo", "Dor na relação", "Ressecamento na relação", "Sangramento após a relação", "Sem alterações"], '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>'],
    [12, "Pele e cabelos", false, ["Pele ressecada", "Queda de cabelo", "Unhas fracas", "Cabelo quebradiço", "Pelos no rosto", "Sem alterações"], '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"></path>']
  ];
  var MENSTRUACAO = [["nao_menstruei", "Não menstruei"], ["comecou", "Minha menstruação começou"], ["continua", "Continuo menstruada"], ["terminou", "Minha menstruação terminou"], ["escape", "Tive um sangramento de escape"], ["outro_sangramento", "Tive outro sangramento"]];
  var SETA = svgi('<path d="m9 18 6-6-6-6"></path>');

  /* ---------- Life Body: ciclo (registrado e previsto) ---------- */
  function fmtCurta(iso) {
    var m = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
    var p = iso.split("-"); return Number(p[2]) + " " + m[Number(p[1]) - 1];
  }
  function somaDias(iso, n) {
    var d = new Date(new Date(iso + "T12:00:00").getTime() + n * 86400000);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function cicloResumo(inicios, hoje, naoVeio, habitual, previstos) {
    // inicios: datas ISO ordenadas; ignora inícios a menos de 10 dias do anterior
    // naoVeio: dias marcados como "não veio"; o ciclo que os contém não entra na média
    var ini = [];
    inicios.forEach(function (d) { if (!ini.length || diasEntre(ini[ini.length - 1], d) >= 10) ini.push(d); });
    var duracoes = [], puladas = 0;
    for (var i = 1; i < ini.length; i++) {
      var marcas = (naoVeio || []).filter(function (n) { return n > ini[i - 1] && n < ini[i]; }).length;
      if (marcas) puladas += marcas; else duracoes.push(diasEntre(ini[i - 1], ini[i]));
    }
    var out = { inicios: ini, duracoes: duracoes, puladas: puladas, ultimo: ini.length ? ini[ini.length - 1] : null };
    if (out.ultimo) out.dia = diasEntre(out.ultimo, hoje) + 1;
    // cada "não veio" depois do último início desloca a previsão para a data esperada seguinte
    var depois = (naoVeio || []).filter(function (n) { return out.ultimo && n > out.ultimo; });
    out.base = depois.length ? depois[depois.length - 1] : out.ultimo;
    out.semVir = depois.length;
    out.puladas += depois.length;
    if (duracoes.length >= 2) {
      var rec = duracoes.slice(-6);
      var media = Math.round(rec.reduce(function (a, b) { return a + b; }, 0) / rec.length);
      out.media = media; out.min = Math.min.apply(null, rec); out.max = Math.max.apply(null, rec);
      out.prevDe = somaDias(out.base, out.min); out.prevAte = somaDias(out.base, out.max);
      out.prevMedia = somaDias(out.base, media);
    } else if (out.ultimo && habitual && habitual.ciclo) {
      out.habitual = true;
      out.prevDe = somaDias(out.base, habitual.ciclo - 2); out.prevAte = somaDias(out.base, habitual.ciclo + 2);
      out.prevMedia = somaDias(out.base, habitual.ciclo);
    }
    // datas que a própria usuária marcou como "previsto" valem mais que o cálculo
    var manuais = (previstos || []).filter(function (n) { return out.base && n > out.base; });
    if (manuais.length) {
      out.manual = true;
      out.prevDe = manuais[0]; out.prevAte = manuais[manuais.length - 1]; out.prevMedia = manuais[0];
    }
    return out;
  }

  function linkBody(rota, icone, titulo, sub) {
    return '<a class="item-body" href="#/body/' + rota + '"><span class="ib-ic">' + svgi(icone) + '</span><span class="ib-tx"><span class="ib-t">' + esc(titulo) + '</span><span class="ib-s">' + esc(sub) + '</span></span><span class="ib-seta">' + SETA + "</span></a>";
  }
  var CUIDADO_BASE = "O Life Body é um apoio para acompanhar esta fase tão importante da sua vida. Ele não faz diagnóstico e não substitui consulta, exame ou tratamento. Leve seus registros para conversar com sua médica ou seu médico e busque ajuda profissional sempre que precisar.";
  var CUIDADO_EXTRA = {
    sintomas: "Se algum sintoma for novo, piorar ou atrapalhar o seu dia, procure atendimento. Dor forte, falta de ar ou dor no peito pedem um serviço de urgência. Se a tristeza ou a ansiedade estiverem pesadas, busque ajuda profissional. No Brasil, o CVV atende pelo 188, a qualquer hora.",
    ciclo: "A previsão é uma estimativa e não é método contraceptivo. Atrasos longos, sangramento fora do padrão ou qualquer mudança que preocupe merecem uma conversa com sua médica ou seu médico. Leve este histórico para a consulta.",
    medicamentos: "O app guarda o que você anota e não orienta doses nem trocas. Não comece, pare ou mude medicamento ou suplemento sem orientação de quem acompanha a sua saúde.",
    habitos: "Hábitos ajudam no dia a dia, mas não substituem tratamento. Antes de começar uma atividade física nova ou mudar a alimentação, converse com quem acompanha a sua saúde.",
    anotacoes: "Use suas anotações como roteiro para a consulta. Dúvidas sobre o que você sente devem ser levadas a um profissional de saúde."
  };
  function avisoCuidado(chave, privacidade) {
    return '<div class="nota-areia aviso-cuidado"><p>' + CUIDADO_BASE + "</p>" + (chave && CUIDADO_EXTRA[chave] ? "<p>" + CUIDADO_EXTRA[chave] + "</p>" : "") + (privacidade ? '<p><a href="#/perfil" class="link-lav">Ver privacidade</a></p>' : "") + "</div>";
  }
  function voltarBody() { return '<a class="voltar" href="#/body">' + svgi('<path d="m15 18-6-6 6-6"></path>') + "Voltar ao Life Body</a>"; }
  function datasLonga(iso) {
    var p = iso.split("-"); var m = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
    return Number(p[2]) + " de " + m[Number(p[1]) - 1] + " de " + p[0];
  }

  async function telaSintomas(user) {
    telaCarregando();
    var hoje = hojeISO();
    var rhj = await sb.from("corpo_registros").select("id,dia_nivel,menstruacao,observacao").eq("perfil_id", user.id).eq("data", hoje).maybeSingle();
    var reg = rhj.data || null;
    var sel = {}; // categoria -> [sintomas]
    if (reg) {
      var rc = await sb.from("corpo_registro_categorias").select("categoria_id,sintomas").eq("registro_id", reg.id);
      (rc.data || []).forEach(function (c) { sel[c.categoria_id] = (c.sintomas || []).slice(); });
    }
    var mens = reg ? reg.menstruacao : null;
    var dataTxt = new Date().toLocaleDateString("pt-BR", { day: "numeric", month: "long" });

    function desenharCats() {
      return CATEGORIAS.map(function (c) {
        var n = (sel[c[0]] || []).length;
        return '<button type="button" class="cat-card" data-cat="' + c[0] + '" aria-pressed="' + (n > 0) + '">' + svgi(c[4]) + "<span>" + esc(c[1]) + "</span>" + (n ? '<i class="cat-badge">' + n + "</i>" : "") + "</button>";
      }).join("");
    }

    app.innerHTML =
      '<main class="tela">' + cabecalhoMarca() + voltarBody() +
      '<div class="rotulo" style="margin-top:14px">Life Body · ' + esc(dataTxt) + "</div>" +
      '<h1 class="titulo-pg">Meus sintomas</h1>' +
      '<p class="suave" style="margin-top:8px;font-size:14.5px">Observe seu corpo, suas emoções e sua energia.</p>' +
      '<p class="so-voce">' + svgi('<rect x="3" y="11" width="18" height="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>') + "Só você vê o Life Body. Ele nunca é compartilhado.</p>" +
      '<h2 class="titulo-sec">O que você sentiu hoje?</h2><p class="suave pequeno">Toque numa categoria para ver os sintomas.</p>' +
      '<div class="cat-grade" id="cat-grade">' + desenharCats() + "</div>" +
      '<h2 class="titulo-sec">Algo mais que você gostaria de registrar?</h2>' +
      '<textarea id="obs" class="campo-obs" rows="3" placeholder="Como você se sentiu, o que percebeu de diferente...">' + esc(reg && reg.observacao || "") + "</textarea>" +
      '<button type="button" class="btn" id="salvar-corpo">Salvar meu registro</button><p id="corpo-ok" class="humor-ok" role="status"></p>' +
      avisoCuidado("sintomas", true) + '</main>' + abas("body") +
      '<div class="folha" id="folha-sx" hidden><div class="folha-caixa"><h2 id="sx-titulo" class="titulo-sec" style="margin:0"></h2><div class="chips" id="sx-chips" style="padding-top:14px"></div><p id="sx-aviso" class="aviso-sx" hidden></p><button type="button" class="btn" id="sx-ok">Pronto</button></div></div>';

    // categorias: folha de sintomas
    var catAtual = null;
    var folha = document.getElementById("folha-sx");
    function abrirFolha(id) {
      var c = CATEGORIAS.filter(function (x) { return x[0] === id; })[0];
      catAtual = c;
      document.getElementById("sx-titulo").textContent = c[1];
      document.getElementById("sx-chips").innerHTML = c[3].map(function (sx) {
        return '<button type="button" class="chip" aria-pressed="' + ((sel[id] || []).indexOf(sx) >= 0) + '" data-sx="' + esc(sx) + '">' + esc(sx) + "</button>";
      }).join("");
      function atualizarAviso() {
        var av = document.getElementById("sx-aviso"), txt = "";
        document.querySelectorAll('#sx-chips .chip[aria-pressed="true"]').forEach(function (x) { if (AVISOS[x.dataset.sx]) txt = AVISOS[x.dataset.sx]; });
        av.textContent = txt; av.hidden = !txt;
      }
      document.querySelectorAll("#sx-chips .chip").forEach(function (b) {
        b.addEventListener("click", function () {
          var ligar = b.getAttribute("aria-pressed") !== "true";
          if (ligar) document.querySelectorAll("#sx-chips .chip").forEach(function (o) {
            if (o !== b && (b.dataset.sx === "Sem alterações" || o.dataset.sx === "Sem alterações")) o.setAttribute("aria-pressed", "false");
          });
          b.setAttribute("aria-pressed", ligar ? "true" : "false");
          atualizarAviso();
        });
      });
      atualizarAviso();
      folha.hidden = false;
    }
    function fecharFolha() {
      if (catAtual) {
        var marcados = Array.prototype.map.call(document.querySelectorAll('#sx-chips .chip[aria-pressed="true"]'), function (c) { return c.dataset.sx; });
        if (marcados.length) sel[catAtual[0]] = marcados; else delete sel[catAtual[0]];
        document.getElementById("cat-grade").innerHTML = desenharCats();
        ligarCats();
      }
      folha.hidden = true;
    }
    function ligarCats() {
      app.querySelectorAll(".cat-card").forEach(function (b) { b.addEventListener("click", function () { abrirFolha(Number(b.dataset.cat)); }); });
    }
    ligarCats();
    document.getElementById("sx-ok").addEventListener("click", fecharFolha);
    folha.addEventListener("click", function (e) { if (e.target === folha) fecharFolha(); });

    // salvar
    document.getElementById("salvar-corpo").addEventListener("click", async function () {
      var ok = document.getElementById("corpo-ok");
      var linha = { perfil_id: user.id, data: hojeISO(), menstruacao: mens, observacao: document.getElementById("obs").value.trim() || null, atualizado_em: new Date().toISOString() };
      var r = await sb.from("corpo_registros").upsert(linha, { onConflict: "perfil_id,data" }).select("id").single();
      if (r.error) { ok.textContent = "Não consegui guardar agora. Tente de novo."; return; }
      var rid = r.data.id;
      await sb.from("corpo_registro_categorias").delete().eq("registro_id", rid);
      var linhas = Object.keys(sel).map(function (k) { return { registro_id: rid, categoria_id: Number(k), sintomas: sel[k] }; });
      if (linhas.length) { var r2 = await sb.from("corpo_registro_categorias").insert(linhas); if (r2.error) { ok.textContent = "Não consegui guardar agora. Tente de novo."; return; } }
      ok.textContent = "Guardado. Obrigada por observar o seu dia.";
    });
    window.scrollTo(0, 0);
  }

  /* ---------- Life Body: painel (favoritos) ---------- */
  var FUNCOES = [
    ["sintomas", "Meus sintomas", "Observe o que sentiu", '<path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>'],
    ["ciclo", "Meu ciclo", "Previsto e registrado", '<rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M16 2v4M8 2v4M3 10h18"></path>'],
    ["medicamentos", "Medicamentos e suplementos", "Seus tratamentos", '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"></path><path d="m8.5 8.5 7 7"></path>'],
    ["habitos", "Hábitos de saúde", "Seu cuidado cotidiano", '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path><path d="M3.2 12h4l1.5-3 2.5 6 1.5-3h4"></path>'],
    ["anotacoes", "Minhas anotações", "Percepções pessoais", '<path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path>']
  ];
  var FAVORITOS_PADRAO = ["sintomas", "ciclo", "medicamentos", "habitos"];

  function cartaoFuncao(f) {
    return '<a class="fav-card" href="#/body/' + f[0] + '"><span class="fav-ic">' + svgi(f[3]) + '</span><span class="fav-t">' + esc(f[1]) + '</span><span class="fav-s">' + esc(f[2]) + "</span></a>";
  }

  function gradeFavoritos(lista) {
    return lista.length ? '<div class="fav-grade">' + lista.map(cartaoFuncao).join("") + "</div>" : '<p class="suave pequeno" style="margin-top:10px">Você ainda não escolheu favoritos. Toque em Personalizar ou veja todas as funcionalidades.</p>';
  }

  async function telaBody(user) {
    telaCarregando();
    var hoje = hojeISO();
    var rp = await sb.from("perfis").select("body_favoritos").eq("id", user.id).maybeSingle();
    var favs = rp.data && rp.data.body_favoritos ? rp.data.body_favoritos : FAVORITOS_PADRAO.slice();
    var rh = await sb.from("corpo_registros").select("dia_nivel").eq("perfil_id", user.id).eq("data", hoje).maybeSingle();
    var nivel = rh.data && rh.data.dia_nivel ? String(rh.data.dia_nivel) : null;
    var dataTxt = new Date().toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
    var escolhidas = FUNCOES.filter(function (f) { return favs.indexOf(f[0]) >= 0; });

    app.innerHTML =
      '<main class="tela">' + cabecalhoMarca() +
      '<div class="rotulo hub-data">Life Body · ' + esc(dataTxt) + "</div>" +
      '<h1 class="titulo-pg hub-titulo">Seu corpo, no seu ritmo.</h1>' +
      '<p class="suave hub-sub">Observe seu corpo, suas emoções e sua energia.</p>' +
      '<p class="so-voce">' + svgi('<rect x="3" y="11" width="18" height="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>') + "Seus registros são privados.</p>" +
      '<h2 class="titulo-sec">Como você está chegando hoje?</h2>' +
      '<div class="escala" role="group" aria-label="Como você está chegando hoje?">' +
      HUMORES.map(function (h) { return '<button type="button" data-n="' + h[0] + '" aria-pressed="' + (nivel === h[0]) + '">' + esc(h[2]) + "</button>"; }).join("") + "</div>" +
      '<p id="humor-ok" class="humor-ok" role="status"></p>' +
      '<div class="rot-cab"><h2 class="titulo-sec" style="margin:0">Minha rotina</h2><button type="button" class="personalizar" id="btn-pers">' + svgi('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"></path>') + "Personalizar</button></div>" +
      '<div id="fav-area">' + gradeFavoritos(escolhidas) + "</div>" +
      '<h2 class="titulo-sec">Para acompanhar e levar à consulta</h2>' +
      '<div class="lista-body">' +
      linkBody("resumo", '<path d="M3 3v18h18"></path><path d="m7 15 4-4 3 3 5-6"></path>', "Meu histórico", "Humor e sintomas, por semana ou mês") +
      linkBody("guia", '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"></path><path d="M14 2v6h6M9 13h6M9 17h6"></path>', "Guia de consulta", "Um resumo para abrir durante a consulta") + "</div>" +
      '<a class="todas" href="#/body/todas">Todas as funcionalidades ' + SETA + "</a>" +
      '<p class="bordao">Observar já é cuidar.</p>' + avisoCuidado() + '</main>' + abas("body") +
      '<div class="folha" id="folha-pers" hidden><div class="folha-caixa"><h2 class="titulo-sec" style="margin:0">Minha rotina</h2><p class="suave pequeno" style="margin-top:6px">Toque para marcar o que você quer ter à mão. Cada item marcado aparece no painel. O resto continua em "Todas as funcionalidades", e nada do que você registrou se perde.</p><button type="button" class="link-lav pers-todas" id="pers-todas">Marcar ou desmarcar todas</button>' +
      '<div class="pers-lista">' + FUNCOES.map(function (f) { return '<button type="button" class="pers-item" data-f="' + f[0] + '" aria-pressed="' + (favs.indexOf(f[0]) >= 0) + '"><span class="pers-ic">' + svgi(f[3]) + '</span><span class="pers-t">' + esc(f[1]) + '</span><span class="pers-chk"></span></button>'; }).join("") + "</div>" +
      '<button type="button" class="btn" id="pers-ok">Pronto</button><p id="pers-msg" class="humor-ok" role="status"></p></div></div>';

    app.querySelectorAll(".escala button").forEach(function (b) {
      b.addEventListener("click", async function () {
        var ok = document.getElementById("humor-ok");
        var r = await sb.from("corpo_registros").upsert({ perfil_id: user.id, data: hojeISO(), dia_nivel: Number(b.dataset.n), atualizado_em: new Date().toISOString() }, { onConflict: "perfil_id,data" });
        if (r.error) { ok.textContent = "Não consegui guardar agora. Tente de novo."; return; }
        app.querySelectorAll(".escala button").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        ok.textContent = "Guardado.";
      });
    });
    var folha = document.getElementById("folha-pers");
    document.getElementById("btn-pers").addEventListener("click", function () { folha.hidden = false; });
    app.querySelectorAll(".pers-item").forEach(function (b) {
      b.addEventListener("click", function () { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); });
    });
    async function fecharPers() {
      var novos = Array.prototype.map.call(app.querySelectorAll('.pers-item[aria-pressed="true"]'), function (x) { return x.dataset.f; });
      document.getElementById("fav-area").innerHTML = gradeFavoritos(FUNCOES.filter(function (f) { return novos.indexOf(f[0]) >= 0; }));
      folha.hidden = true;
      var r = await sb.from("perfis").update({ body_favoritos: novos }).eq("id", user.id);
      var ok = document.getElementById("humor-ok");
      if (r.error && ok) ok.textContent = "Não consegui guardar sua rotina agora. Ela volta ao padrão na próxima vez.";
    }
    document.getElementById("pers-todas").addEventListener("click", function () {
      var itens = app.querySelectorAll(".pers-item");
      var todas = Array.prototype.every.call(itens, function (x) { return x.getAttribute("aria-pressed") === "true"; });
      itens.forEach(function (x) { x.setAttribute("aria-pressed", todas ? "false" : "true"); });
    });
    document.getElementById("pers-ok").addEventListener("click", fecharPers);
    folha.addEventListener("click", function (e) { if (e.target === folha) folha.hidden = true; });
    window.scrollTo(0, 0);
  }

  async function telaTodas(user) {
    app.innerHTML = '<main class="tela">' + cabecalhoMarca() + voltarBody() +
      '<div class="rotulo" style="margin-top:14px">Life Body</div><h1 class="titulo-pg">Todas as funcionalidades</h1>' +
      '<div class="lista-body">' + FUNCOES.map(function (f) { return linkBody(f[0], f[3], f[1], f[2]); }).join("") + "</div></main>" + abas("body");
    window.scrollTo(0, 0);
  }

  /* ---------- Life Body: Hábitos de saúde ---------- */
  var HABITOS_CAT = [
    ["movimento", "Movimento", "Marque o que você fez hoje. Escolher algo de que você gosta ajuda a manter o hábito.", ["Caminhada", "Treino de força", "Yoga ou pilates", "Natação", "Dança", "Alongamento", "Outro exercício"], '<path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"></path>'],
    ["sono", "Sono", "Marque o que fez hoje para dormir melhor.", ["Horário regular para dormir", "Quarto fresco", "Evitei cafeína e álcool à noite", "Evitei cochilo longo de dia"], '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"></path>'],
    ["alimentacao", "Alimentação", "Marque o que fez hoje pela sua alimentação.", ["Refeições equilibradas", "Alimentos naturais e pouco processados", "Alimentos ricos em cálcio", "Proteína nas refeições", "Bebi água"], '<path d="M3 2v7a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V2M6 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3Zm0 0v7"></path>'],
    ["ambiente", "Ambiente e sol", "Marque o que fez hoje pelo seu bem-estar no ambiente.", ["Tomar sol", "Contato com a natureza", "Passeio com o pet", "Caminhada na praia", "Pisar na grama", "Banho de mar", "Ambiente arejado", "Roupas leves e confortáveis"], '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>'],
    ["gatilhos", "Gatilhos que reduzi", "Marque o que você reduziu ou evitou hoje.", ["Álcool", "Cafeína", "Cigarro", "Comida picante"], '<circle cx="12" cy="12" r="9"></circle><path d="M8 12h8"></path>'],
    ["calma", "Calma e conexão", "Marque o que fez hoje por você.", ["Respiração ou meditação", "Tempo para algo que gosto", "Conversei com alguém", "Pausa no dia"], '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>']
  ];

  async function telaHabitos(user) {
    telaCarregando();
    var hoje = hojeISO();
    var dataTxt = new Date().toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
    var rr = await sb.from("corpo_habitos").select("habito").eq("perfil_id", user.id).eq("data", hoje);
    var feitos = {}; (rr.data || []).forEach(function (x) { feitos[x.habito] = true; });
    function marcados(c) { return c[3].filter(function (h) { return feitos[h]; }); }
    function desenharCats() {
      return HABITOS_CAT.map(function (c) {
        var n = marcados(c).length;
        return '<button type="button" class="cat-card" data-cat="' + c[0] + '" aria-pressed="' + (n > 0) + '">' + svgi(c[4]) + "<span>" + esc(c[1]) + "</span>" + (n ? '<i class="cat-badge">' + n + "</i>" : "") + "</button>";
      }).join("");
    }
    app.innerHTML = '<main class="tela">' + cabecalhoMarca() + voltarBody() +
      '<div class="rotulo" style="margin-top:14px">Life Body · ' + esc(dataTxt) + "</div>" +
      '<h1 class="titulo-pg">Hábitos de saúde</h1>' +
      '<p class="suave" style="margin-top:8px;font-size:14.5px">Seu cuidado cotidiano, sem meta e sem cobrança.</p>' +
      '<p class="so-voce">' + svgi('<rect x="3" y="11" width="18" height="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>') + "Seus registros são privados.</p>" +
      '<h2 class="titulo-sec">O que você fez por você hoje?</h2><p class="suave pequeno">Toque numa categoria para marcar.</p>' +
      '<div class="cat-grade" id="hab-grade">' + desenharCats() + "</div>" +
      '<p id="hab-msg" class="humor-ok" role="status"></p>' +
      '<p class="suave pequeno" style="margin-top:14px">Cada pessoa tem o seu ritmo, e fazer pouco também conta.</p>' + avisoCuidado("habitos") + '</main>' + abas("body") +
      '<div class="folha" id="folha-hab" hidden><div class="folha-caixa"><h2 id="hab-titulo" class="titulo-sec" style="margin:0"></h2><p id="hab-sub" class="suave pequeno" style="margin:6px 0 0"></p><div class="chips" id="hab-chips" style="padding-top:14px"></div><button type="button" class="btn" id="hab-ok">Pronto</button></div></div>';
    var folha = document.getElementById("folha-hab"), atual = null;
    function ligar() {
      app.querySelectorAll(".cat-card").forEach(function (b) {
        b.addEventListener("click", function () {
          atual = HABITOS_CAT.filter(function (c) { return c[0] === b.dataset.cat; })[0];
          document.getElementById("hab-titulo").textContent = atual[1];
          document.getElementById("hab-sub").textContent = atual[2];
          document.getElementById("hab-chips").innerHTML = atual[3].map(function (h) { return '<button type="button" class="chip" data-h="' + esc(h) + '" aria-pressed="' + (!!feitos[h]) + '">' + esc(h) + "</button>"; }).join("");
          document.querySelectorAll("#hab-chips .chip").forEach(function (x) { x.addEventListener("click", function () { x.setAttribute("aria-pressed", x.getAttribute("aria-pressed") === "true" ? "false" : "true"); }); });
          folha.hidden = false;
        });
      });
    }
    ligar();
    folha.addEventListener("click", function (e) { if (e.target === folha) folha.hidden = true; });
    document.getElementById("hab-ok").addEventListener("click", async function () {
      var m = document.getElementById("hab-msg");
      var novos = Array.prototype.map.call(document.querySelectorAll('#hab-chips .chip[aria-pressed="true"]'), function (x) { return x.dataset.h; });
      var d = await sb.from("corpo_habitos").delete().eq("perfil_id", user.id).eq("data", hojeISO()).in("habito", atual[3]);
      var r = novos.length ? await sb.from("corpo_habitos").insert(novos.map(function (h) { return { perfil_id: user.id, data: hojeISO(), habito: h }; })) : { error: null };
      folha.hidden = true;
      if (d.error || r.error) { m.textContent = "Não consegui guardar agora. Tente de novo."; return; }
      atual[3].forEach(function (h) { delete feitos[h]; });
      novos.forEach(function (h) { feitos[h] = true; });
      document.getElementById("hab-grade").innerHTML = desenharCats();
      ligar();
      m.textContent = "Guardado.";
    });
    window.scrollTo(0, 0);
  }

  /* ---------- Life Body: Minhas anotações ---------- */
  async function telaAnotacoes(user) {
    telaCarregando();
    var hoje = hojeISO();
    var rr = await sb.from("corpo_registros").select("data,observacao").eq("perfil_id", user.id).not("observacao", "is", null).order("data", { ascending: false }).limit(30);
    var regs = rr.data || [];
    var deHoje = regs.filter(function (r) { return r.data === hoje; })[0];
    var antigas = regs.filter(function (r) { return r.data !== hoje; });
    app.innerHTML = '<main class="tela">' + cabecalhoMarca() + voltarBody() +
      '<div class="rotulo" style="margin-top:14px">Life Body</div><h1 class="titulo-pg">Minhas anotações</h1>' +
      '<p class="suave" style="margin-top:8px;font-size:14.5px">Percepções e perguntas para levar à consulta. Só você vê.</p>' +
      '<div class="card"><div class="rotulo">Hoje</div><textarea id="obs" class="campo-obs" rows="4" placeholder="Como você se sentiu, o que percebeu de diferente...">' + esc(deHoje ? deHoje.observacao : "") + '</textarea><button type="button" class="btn" id="obs-ok">Guardar anotação</button><p id="obs-msg" class="humor-ok" role="status"></p></div>' +
      antigas.map(function (r) { return '<div class="hist-item"><div class="hist-d">' + esc(datasLonga(r.data)) + '</div><div class="hist-o">' + esc(r.observacao) + "</div></div>"; }).join("") + avisoCuidado("anotacoes") + "</main>" + abas("body");
    document.getElementById("obs-ok").addEventListener("click", async function () {
      var m = document.getElementById("obs-msg");
      var r = await sb.from("corpo_registros").upsert({ perfil_id: user.id, data: hojeISO(), observacao: document.getElementById("obs").value.trim() || null, atualizado_em: new Date().toISOString() }, { onConflict: "perfil_id,data" });
      if (r.error) { m.textContent = "Não consegui guardar agora. Tente de novo."; return; }
      m.textContent = "Guardado.";
    });
    window.scrollTo(0, 0);
  }

  /* ---------- Life Body: Meu ciclo ---------- */
  var ESTADOS_DIA = ["comecou", "nao_menstruei"];
  var CLASSE_DIA = { comecou: "cal-roxo", continua: "cal-roxo", nao_menstruei: "cal-amarelo", previsto: "cal-prevm" };

  async function dadosCiclo(user) {
    var hoje = hojeISO();
    var rp = await sb.from("perfis").select("ciclo_duracao,menstruacao_duracao,lutea_duracao").eq("id", user.id).maybeSingle();
    var habitual = { ciclo: rp.data && rp.data.ciclo_duracao ? Number(rp.data.ciclo_duracao) : null, mens: rp.data && rp.data.menstruacao_duracao ? Number(rp.data.menstruacao_duracao) : null, lutea: rp.data && rp.data.lutea_duracao ? Number(rp.data.lutea_duracao) : 14 };
    var rci = await sb.from("corpo_registros").select("data,menstruacao").eq("perfil_id", user.id).in("menstruacao", ["comecou", "continua", "nao_menstruei", "previsto"]).order("data", { ascending: true }).limit(120);
    var linhas = rci.data || [];
    var inicios = linhas.filter(function (x) { return x.menstruacao === "comecou"; }).map(function (x) { return x.data; });
    var naoVeio = linhas.filter(function (x) { return x.menstruacao === "nao_menstruei"; }).map(function (x) { return x.data; });
    var previstos = linhas.filter(function (x) { return x.menstruacao === "previsto"; }).map(function (x) { return x.data; });
    // duração de cada menstruação: dias roxos seguidos (aceita um dia sem marcar no meio)
    var roxos = linhas.filter(function (x) { return x.menstruacao === "comecou" || x.menstruacao === "continua"; }).map(function (x) { return x.data; }).sort();
    var corridas = [], ini0 = null, ant = null;
    roxos.forEach(function (dd) {
      if (ini0 && diasEntre(ant, dd) <= 2) { ant = dd; return; }
      if (ini0) corridas.push(diasEntre(ini0, ant) + 1);
      ini0 = dd; ant = dd;
    });
    if (ini0) corridas.push(diasEntre(ini0, ant) + 1);
    return { habitual: habitual, ciclo: cicloResumo(inicios, hoje, naoVeio, habitual, previstos), corridas: corridas };
  }

  function janelaFertil(ciclo, lutea, hoje) {
    if (!ciclo || !ciclo.prevMedia || ciclo.semVir || hoje > ciclo.prevAte) return null;
    var ov = somaDias(ciclo.prevMedia, -(lutea || 14));
    return { ov: ov, de: somaDias(ov, -5), ate: somaDias(ov, 1) };
  }

  function resumoCicloHtml(d) {
    var ciclo = d.ciclo, hoje = hojeISO();
    if (!ciclo.ultimo) {
      return '<p class="suave" style="font-size:14.5px;margin-top:8px">Toque no dia em que sua última menstruação começou, no calendário abaixo. Com isso, o seu ciclo passa a aparecer aqui.</p>';
    }
    var h = '<div class="ciclo-grade"><div><span class="ciclo-n">' + ciclo.dia + '</span><span class="ciclo-l">dia do ciclo</span></div>' +
      '<div><span class="ciclo-n">' + (ciclo.media ? ciclo.media : (d.habitual.ciclo || "–")) + '</span><span class="ciclo-l">' + (ciclo.media ? "dias, em média" : "dias, habitual") + "</span></div></div>" +
      '<p class="lin-c"><strong>Último início</strong> ' + datasLonga(ciclo.ultimo) + "</p>";
    if (ciclo.prevDe) {
      h += '<p class="lin-c"><strong>' + (ciclo.manual ? "Previsto por você" : "Previsto") + "</strong> " + (ciclo.prevDe === ciclo.prevAte ? "para " + fmtCurta(ciclo.prevDe) : "entre " + fmtCurta(ciclo.prevDe) + " e " + fmtCurta(ciclo.prevAte)) + "</p>";
      if (ciclo.manual && hoje <= ciclo.prevAte) h += '<p class="suave pequeno" style="margin-top:6px">Você marcou essa data no calendário. Toque nela de novo para mudar ou limpar.</p>';
      else if (hoje > ciclo.prevAte) h += '<p class="suave pequeno" style="margin-top:6px">Essa data já passou. Se não veio, toque no dia no calendário até ficar amarelo. Se desceu, marque cada dia em roxo.</p>';
      else if (ciclo.habitual) h += '<p class="suave pequeno" style="margin-top:6px">Previsão a partir do seu ciclo habitual. Ela se ajusta quando você registrar mais ciclos.</p>';
      else if (ciclo.max - ciclo.min >= 7) h += '<p class="suave pequeno" style="margin-top:6px">Seus ciclos têm variado, o que é comum nessa fase. A previsão é só uma estimativa.</p>';
    } else {
      h += '<p class="suave pequeno" style="margin-top:8px">Informe seu ciclo habitual abaixo, ou registre mais um início, para o app mostrar uma previsão.</p>';
    }
    if (ciclo.prevMedia && hoje <= ciclo.prevAte && ciclo.semVir) {
      h += '<p class="suave pequeno" style="margin-top:8px">Com uma menstruação que não veio, o app não estima a janela fértil. Ela fica incerta nessa fase.</p>';
    } else if (ciclo.prevMedia && hoje <= ciclo.prevAte) {
      var jf = janelaFertil(ciclo, d.habitual.lutea, hoje);
      h += '<p class="lin-c"><strong>Janela fértil estimada</strong> ' + fmtCurta(jf.de) + " a " + fmtCurta(jf.ate) + '</p><p class="suave pequeno" style="margin-top:4px">Na perimenopausa a ovulação varia e pode nem acontecer. Use como referência, não como garantia.</p>';
    }
    if (ciclo.puladas) h += '<p class="suave pequeno" style="margin-top:8px">Menstruações que não vieram: ' + ciclo.puladas + ". Elas ficam fora da média, e a previsão segue a partir da última data esperada. Vale levar esse registro para a sua consulta.</p>";
    if (ciclo.duracoes.length) h += '<p class="suave pequeno" style="margin-top:8px">Últimos ciclos: ' + ciclo.duracoes.slice(-4).reverse().join(", ") + " dias" + "</p>";
    return h;
  }

  function analiseCicloHtml(d) {
    var c = d.ciclo, du = c.duracoes.slice(-6), cor = d.corridas.slice(-6);
    if (du.length < 2) {
      return '<div class="rotulo">Análise do ciclo</div><p class="suave" style="font-size:14.5px;margin-top:8px">Quando você registrar pelo menos três menstruações, a análise dos seus ciclos aparece aqui.</p>';
    }
    var max = Math.max.apply(null, du), media = Math.round(du.reduce(function (a, b) { return a + b; }, 0) / du.length);
    var barras = du.map(function (n) { return '<div class="an-b"><div class="an-col" style="height:' + Math.max(14, Math.round(n / max * 100)) + 'px"></div><span>' + n + "</span></div>"; }).join("");
    var difs = []; for (var i = 1; i < du.length; i++) difs.push(Math.abs(du[i] - du[i - 1]));
    var variou = difs.some(function (x) { return x >= 7; });
    var ult = du[du.length - 1] - du[du.length - 2];
    var h = '<div class="rotulo">Análise do ciclo</div>' +
      '<div class="an-topo"><div><span class="an-n">' + Math.min.apply(null, du) + "-" + max + '</span><span class="ciclo-l">dias de ciclo</span></div><div><span class="an-n">' + media + '</span><span class="ciclo-l">média, em dias</span></div></div>' +
      '<div class="an-barras" aria-label="Duração dos últimos ciclos, do mais antigo ao mais recente">' + barras + "</div>" +
      '<p class="an-var"><span>Variação entre os dois últimos ciclos</span><strong>' + (ult > 0 ? "+" : "") + ult + " dias</strong></p>" +
      '<p class="suave" style="font-size:14px;margin-top:10px">' + (variou ? "Seus ciclos têm variado 7 dias ou mais de um para o outro. Isso costuma acontecer na transição para a menopausa. Leve este histórico para a sua consulta." : "Seus ciclos têm sido parecidos entre si.") + "</p>";
    if (c.puladas) h += '<p class="suave" style="font-size:14px;margin-top:8px">Menstruações que não vieram: ' + c.puladas + ". Elas ficam fora das contas acima.</p>";
    if (cor.length) h += '<div class="an-sep"></div><div class="an-topo"><div><span class="an-n">' + Math.min.apply(null, cor) + "-" + Math.max.apply(null, cor) + '</span><span class="ciclo-l">dias de menstruação</span></div><div><span class="an-n">' + cor[cor.length - 1] + '</span><span class="ciclo-l">na última</span></div></div>';
    return h;
  }

  async function calendarioCiclo(user, ciclo, mesRef, lutea) {
    var jf = janelaFertil(ciclo, lutea, hojeISO());
    var hoje = hojeISO();
    var ref = mesRef || hoje.slice(0, 7);
    var ano = Number(ref.slice(0, 4)), mes = Number(ref.slice(5, 7));
    var ultimoDia = new Date(ano, mes, 0).getDate();
    var p2 = function (n) { return (n < 10 ? "0" : "") + n; };
    var ini = ano + "-" + p2(mes) + "-01", fim = ano + "-" + p2(mes) + "-" + p2(ultimoDia);
    var rr = await sb.from("corpo_registros").select("data,menstruacao,dia_nivel").eq("perfil_id", user.id).gte("data", ini).lte("data", fim);
    var por = {}; (rr.data || []).forEach(function (x) { por[x.data] = x; });
    var anterior = mes === 1 ? (ano - 1) + "-12" : ano + "-" + p2(mes - 1);
    var proximo = mes === 12 ? (ano + 1) + "-01" : ano + "-" + p2(mes + 1);
    var nomeMes = new Date(ano, mes - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    var primeiroSem = new Date(ano, mes - 1, 1).getDay();
    var cel = "";
    for (var i = 0; i < primeiroSem; i++) cel += '<span class="cal-v"></span>';
    for (var d = 1; d <= ultimoDia; d++) {
      var iso = ano + "-" + p2(mes) + "-" + p2(d);
      var r = por[iso], cls = "cal-d";
      if (r && CLASSE_DIA[r.menstruacao]) cls += " " + CLASSE_DIA[r.menstruacao];
      else if (r && (r.menstruacao === "escape" || r.menstruacao === "outro_sangramento")) cls += " cal-esc";
      else if (ciclo && !ciclo.manual && ciclo.prevDe && iso >= ciclo.prevDe && iso <= ciclo.prevAte) cls += " cal-prev";
      if (jf && cls === "cal-d" && iso >= jf.de && iso <= jf.ate) cls += " cal-fert";
      if (iso === hoje) cls += " cal-hoje";
      cel += '<button type="button" class="' + cls + '" data-d="' + iso + '" aria-label="Dia ' + d + '">' + d + (r && r.dia_nivel && !CLASSE_DIA[r.menstruacao] ? '<i class="cal-pt"></i>' : "") + "</button>";
    }
    return '<div class="cal-cab"><button type="button" class="cal-nav" data-mes="' + anterior + '" aria-label="Mês anterior">‹</button><span class="cal-mes">' + esc(nomeMes) + '</span><button type="button" class="cal-nav" data-mes="' + proximo + '" aria-label="Próximo mês">›</button></div>' +
      '<div class="cal-sem"><span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span></div>' +
      '<div class="cal-grade">' + cel + "</div>" +
      '<p class="suave pequeno" style="margin-top:12px">Dias que já passaram: toque em cada dia em que a menstruação desceu (roxo). Se era esperada e não veio, toque de novo (amarelo). Dias que ainda vão chegar: o app sugere uma data, e você pode tocar em outro dia para marcar quando acha que vai descer. Mais um toque limpa o dia.</p>' +
      '<div class="cal-leg"><span><i class="lg lg-roxo"></i>Desceu</span><span><i class="lg lg-amarelo"></i>Não veio</span><span><i class="lg lg-prev"></i>Previsto</span>' + (jf ? '<span><i class="lg lg-fert"></i>Janela fértil</span>' : "") + "</div>";
  }

  function resumoHabitual(h) {
    var p = [];
    if (h.ciclo) p.push("ciclo de " + h.ciclo + " dias");
    if (h.mens) p.push("menstruação de " + h.mens + " dias");
    return p.length ? p.join(", ") : "Toque para informar";
  }

  async function telaCiclo(user, mesRef) {
    telaCarregando();
    var dados = await dadosCiclo(user);
    var hab = dados.habitual;
    app.innerHTML = '<main class="tela">' + cabecalhoMarca() + voltarBody() +
      '<div class="rotulo" style="margin-top:14px">Life Body</div><h1 class="titulo-pg">Meu ciclo</h1>' +
      '<div class="card" id="resumo-card"></div>' +
      '<div class="card" id="cal-card"></div>' +
      '<div class="card" id="analise-card"></div>' +
      '<details class="card hab-det" id="hab-det"' + (hab.ciclo ? "" : " open") + '><summary><span class="hab-sum-t"><span class="rotulo">Seu ciclo habitual</span><span class="hab-sum-v" id="hab-resumo">' + esc(resumoHabitual(hab)) + '</span></span><span class="hab-seta" aria-hidden="true"></span></summary><p class="suave pequeno" style="margin:12px 0 10px">Informe uma vez. Serve de ponto de partida para a previsão, até você registrar seus próprios ciclos.</p>' +
      '<div class="hab-campos"><label>Seu ciclo costuma durar<span class="hab-un"><input type="number" inputmode="numeric" id="hab-ciclo" min="15" max="90" placeholder="28" value="' + (hab.ciclo || "") + '"> dias</span></label>' +
      '<label>A menstruação costuma durar<span class="hab-un"><input type="number" inputmode="numeric" id="hab-mens" min="1" max="15" placeholder="5" value="' + (hab.mens || "") + '"> dias</span></label>' +
      '<label>Fase lútea (da ovulação à menstruação)<span class="hab-un"><input type="number" inputmode="numeric" id="hab-lut" min="8" max="20" placeholder="14" value="' + (hab.lutea || 14) + '"> dias</span></label></div>' +
      '<button type="button" class="chip" id="hab-ok">Guardar</button><p id="hab-msg" class="humor-ok" role="status"></p></details>' +
      avisoCuidado("ciclo") + '</main>' + abas("body");

    var mesAtual = mesRef || hojeISO().slice(0, 7);
    async function montar() {
      var d = await dadosCiclo(user);
      document.getElementById("resumo-card").innerHTML = resumoCicloHtml(d);
      document.getElementById("analise-card").innerHTML = analiseCicloHtml(d);
      document.getElementById("cal-card").innerHTML = await calendarioCiclo(user, d.ciclo, mesAtual, d.habitual.lutea) + '<p id="cal-msg" class="humor-ok" role="status"></p>';
      app.querySelectorAll(".cal-nav").forEach(function (b) {
        b.addEventListener("click", function () { mesAtual = b.dataset.mes; montar(); });
      });
      app.querySelectorAll(".cal-d[data-d]").forEach(function (b) {
        b.addEventListener("click", async function () {
          var iso = b.dataset.d, futuro = iso > hojeISO();
          var atual = ESTADOS_DIA.filter(function (e) { return b.classList.contains(CLASSE_DIA[e]); })[0];
          var prox;
          if (futuro) prox = b.classList.contains(CLASSE_DIA.previsto) ? null : "previsto";
          else prox = !atual ? ESTADOS_DIA[0] : (ESTADOS_DIA.indexOf(atual) + 1 < ESTADOS_DIA.length ? ESTADOS_DIA[ESTADOS_DIA.indexOf(atual) + 1] : null);
          Object.keys(CLASSE_DIA).forEach(function (e) { b.classList.remove(CLASSE_DIA[e]); });
          b.classList.remove("cal-prev", "cal-esc");
          if (prox) b.classList.add(CLASSE_DIA[prox]);
          var r = await sb.from("corpo_registros").upsert({ perfil_id: user.id, data: iso, menstruacao: prox, atualizado_em: new Date().toISOString() }, { onConflict: "perfil_id,data" });
          if (r.error) { if (prox) b.classList.remove(CLASSE_DIA[prox]); document.getElementById("cal-msg").textContent = "Não consegui guardar agora. Tente de novo."; return; }
          var d2 = await dadosCiclo(user);
          document.getElementById("resumo-card").innerHTML = resumoCicloHtml(d2);
          document.getElementById("analise-card").innerHTML = analiseCicloHtml(d2);
          var luz = !d2.ciclo.manual && d2.ciclo.prevDe;
          var jf2 = janelaFertil(d2.ciclo, d2.habitual.lutea, hojeISO());
          app.querySelectorAll(".cal-d[data-d]").forEach(function (c) {
            var colorido = Object.keys(CLASSE_DIA).some(function (k) { return c.classList.contains(CLASSE_DIA[k]); }) || c.classList.contains("cal-esc");
            c.classList.toggle("cal-prev", !!(luz && !colorido && c.dataset.d >= d2.ciclo.prevDe && c.dataset.d <= d2.ciclo.prevAte));
            c.classList.toggle("cal-fert", !!(jf2 && !colorido && !c.classList.contains("cal-prev") && c.dataset.d >= jf2.de && c.dataset.d <= jf2.ate));
          });
        });
      });
    }
    await montar();

    document.getElementById("hab-ok").addEventListener("click", async function () {
      var m = document.getElementById("hab-msg");
      var c = parseInt(document.getElementById("hab-ciclo").value, 10), n = parseInt(document.getElementById("hab-mens").value, 10), l = parseInt(document.getElementById("hab-lut").value, 10);
      if ((c && (c < 15 || c > 90)) || (n && (n < 1 || n > 15)) || (l && (l < 8 || l > 20))) { m.textContent = "Confira os números: ciclo entre 15 e 90 dias, menstruação entre 1 e 15, fase lútea entre 8 e 20."; return; }
      var r = await sb.from("perfis").update({ ciclo_duracao: c || null, menstruacao_duracao: n || null, lutea_duracao: l || null }).eq("id", user.id);
      if (r.error) { m.textContent = "Não consegui guardar agora. Tente de novo."; return; }
      m.textContent = "";
      document.getElementById("hab-resumo").textContent = resumoHabitual({ ciclo: c || null, mens: n || null, lutea: l || 14 });
      document.getElementById("hab-det").open = false;
      montar();
    });
    window.scrollTo(0, 0);
  }

  /* ---------- Life Body: Meus registros ---------- */
  async function telaHistorico(user) {
    telaCarregando();
    var rr = await sb.from("corpo_registros").select("id,data,dia_nivel,menstruacao,observacao").eq("perfil_id", user.id).order("data", { ascending: false }).limit(60);
    var regs = rr.data || [];
    var ids = regs.map(function (r) { return r.id; });
    var porReg = {};
    if (ids.length) {
      var rc = await sb.from("corpo_registro_categorias").select("registro_id,categoria_id,sintomas").in("registro_id", ids);
      (rc.data || []).forEach(function (c) { (porReg[c.registro_id] = porReg[c.registro_id] || []).push(c); });
    }
    var nomeCat = {}; CATEGORIAS.forEach(function (c) { nomeCat[c[0]] = c[1]; });
    var nomeMens = {}; MENSTRUACAO.forEach(function (m) { nomeMens[m[0]] = m[1]; });
    var itens = regs.map(function (r) {
      var h = r.dia_nivel ? HUMORES[r.dia_nivel - 1][2] : null;
      var cats = (porReg[r.id] || []).map(function (c) { return esc(nomeCat[c.categoria_id]) + ": " + esc((c.sintomas || []).join(", ")); }).join("<br>");
      return '<div class="hist-item"><div class="hist-d">' + esc(datasLonga(r.data)) + (h ? '<span class="hist-h">' + esc(h) + "</span>" : "") + "</div>" +
        (r.menstruacao ? '<div class="hist-l">' + esc(nomeMens[r.menstruacao]) + "</div>" : "") +
        (cats ? '<div class="hist-l">' + cats + "</div>" : "") +
        (r.observacao ? '<div class="hist-o">' + esc(r.observacao) + "</div>" : "") + "</div>";
    }).join("");
    app.innerHTML = '<main class="tela">' + cabecalhoMarca() + voltarBody() +
      '<div class="rotulo" style="margin-top:14px">Life Body</div><h1 class="titulo-pg">Meu histórico</h1>' +
      '<p class="suave" style="margin-top:8px;font-size:14.5px">Os dias que você observou. Só você vê.</p>' +
      (itens || '<div class="card"><p class="suave">Quando você guardar o seu primeiro dia, ele aparece aqui.</p></div>') + "</main>" + abas("body");
    window.scrollTo(0, 0);
  }

  /* ---------- Life Body: Meu histórico (semana e mês) e Guia de consulta ---------- */
  var HUMOR_COR = { 1: "#8E80D6", 2: "#C9BFEA", 3: "#E3D3A6", 4: "#B3C69A", 5: "#5C7148" };
  var DIAS_ABREV = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var AVISO_CURTO = "O Life Body é um apoio para você acompanhar esta fase. Ele não faz diagnóstico nem substitui consulta. Converse com o seu médico sobre o que você registra aqui.";
  function avisoCurto() { return '<div class="nota-areia aviso-cuidado"><p>' + esc(AVISO_CURTO) + "</p></div>"; }
  function diaSemanaDe(iso) { return new Date(iso + "T12:00:00Z").getUTCDay(); }
  function nomeHumor(n) { return n ? HUMORES[n - 1][2] : ""; }

  async function dadosPeriodo(user, ini, fim) {
    var rr = await sb.from("corpo_registros").select("id,data,dia_nivel,menstruacao,observacao").eq("perfil_id", user.id).gte("data", ini).lte("data", fim).order("data", { ascending: true });
    var regs = rr.data || [], ids = regs.map(function (r) { return r.id; });
    var cats = [];
    if (ids.length) { var rc = await sb.from("corpo_registro_categorias").select("registro_id,categoria_id,sintomas").in("registro_id", ids); cats = rc.data || []; }
    var dataDoReg = {}; regs.forEach(function (r) { dataDoReg[r.id] = r.data; });
    var porDia = {}; regs.forEach(function (r) { porDia[r.data] = { reg: r, cats: [] }; });
    cats.forEach(function (c) { var d = dataDoReg[c.registro_id]; if (d && porDia[d]) porDia[d].cats.push(c); });
    var sint = {}; // sintoma -> { dias: {data:1} }
    cats.forEach(function (c) {
      var d = dataDoReg[c.registro_id]; if (!d) return;
      (c.sintomas || []).forEach(function (s) { if (s === "Sem alterações") return; (sint[s] = sint[s] || {})[d] = 1; });
    });
    var lista = Object.keys(sint).map(function (k) { return { nome: k, dias: Object.keys(sint[k]).sort() }; });
    lista.sort(function (a, b) { return b.dias.length - a.dias.length || a.nome.localeCompare(b.nome, "pt-BR"); });
    return { regs: regs, porDia: porDia, sintomas: lista };
  }

  async function telaResumo(user) {
    var hoje = hojeISO();
    var modo = "semana", ancora = hoje;
    app.innerHTML = '<main class="tela">' + cabecalhoMarca() + voltarBody() +
      '<div class="rotulo" style="margin-top:14px">Life Body</div><h1 class="titulo-pg">Meu histórico</h1>' +
      '<p class="suave" style="margin-top:8px;font-size:14.5px">Como foram os seus dias. Só você vê.</p>' +
      '<div class="res-modo" role="group" aria-label="Período"><button type="button" class="chip" data-m="semana" aria-pressed="true">Semana</button><button type="button" class="chip" data-m="mes" aria-pressed="false">Mês</button></div>' +
      '<div class="res-nav"><button type="button" class="chip" id="res-ant" aria-label="Período anterior">‹</button><span id="res-rot" class="res-rot"></span><button type="button" class="chip" id="res-prox" aria-label="Próximo período">›</button></div>' +
      '<div id="res-corpo"></div><div id="res-dia" role="region" aria-live="polite"></div>' +
      '<a class="todas" href="#/body/historico" style="margin-top:18px">Ver todos os meus registros ' + SETA + "</a>" +
      avisoCurto() + "</main>" + abas("body");
    window.scrollTo(0, 0);
    var nomeCat = {}; CATEGORIAS.forEach(function (c) { nomeCat[c[0]] = c[1]; });
    var nomeMens = {}; MENSTRUACAO.forEach(function (m) { nomeMens[m[0]] = m[1]; });

    function limites() {
      if (modo === "semana") { var ini = isoMais(ancora, -diaSemanaDe(ancora)); return { ini: ini, fim: isoMais(ini, 6) }; }
      var p = ancora.split("-"); var ini2 = p[0] + "-" + p[1] + "-01";
      var ult = new Date(Date.UTC(Number(p[0]), Number(p[1]), 0)).getUTCDate();
      return { ini: ini2, fim: p[0] + "-" + p[1] + "-" + String(ult).padStart(2, "0") };
    }
    function legenda() {
      return '<div class="res-leg">' + HUMORES.map(function (h) { return '<span class="res-leg-i"><i style="background:' + HUMOR_COR[h[0]] + '"></i>' + esc(h[2]) + "</span>"; }).join("") + "</div>";
    }
    function mostrarDia(iso, dados) {
      var cx = document.getElementById("res-dia"), d = dados.porDia[iso];
      var tit = '<div class="rotulo">' + esc(datasLonga(iso)) + "</div>";
      if (!d) { cx.innerHTML = '<div class="card res-dia-c">' + tit + '<p class="suave" style="margin-top:6px">Nada registrado neste dia.</p></div>'; return; }
      var r = d.reg, linhas = "";
      if (r.dia_nivel) linhas += '<p class="lin"><b>Humor:</b> ' + esc(nomeHumor(r.dia_nivel)) + "</p>";
      if (r.menstruacao) linhas += '<p class="lin"><b>Ciclo:</b> ' + esc(nomeMens[r.menstruacao] || "") + "</p>";
      d.cats.forEach(function (c) { var s = (c.sintomas || []).join(", "); if (s) linhas += '<p class="lin"><b>' + esc(nomeCat[c.categoria_id] || "") + ":</b> " + esc(s) + "</p>"; });
      if (r.observacao) linhas += '<p class="lin"><b>Anotação:</b> ' + esc(r.observacao) + "</p>";
      cx.innerHTML = '<div class="card res-dia-c">' + tit + (linhas || '<p class="suave" style="margin-top:6px">Nada registrado neste dia.</p>') + "</div>";
      cx.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    async function pintar() {
      var L = limites();
      var ehAtual = L.fim >= hoje;
      document.getElementById("res-prox").disabled = ehAtual;
      document.getElementById("res-rot").textContent = modo === "semana" ? (fmtCurta(L.ini) + " a " + fmtCurta(L.fim)) : (MESES[Number(L.ini.split("-")[1]) - 1] + " de " + L.ini.split("-")[0]);
      var corpo = document.getElementById("res-corpo"); document.getElementById("res-dia").innerHTML = "";
      corpo.innerHTML = '<p class="suave">Carregando...</p>';
      var dados = await dadosPeriodo(user, L.ini, L.fim);
      var temHumor = dados.regs.some(function (r) { return r.dia_nivel; });
      if (!dados.regs.length) {
        corpo.innerHTML = '<div class="card"><p class="suave">Ainda não há registros neste período. Quando você guardar o seu dia, ele aparece aqui, no seu ritmo.</p></div>'; return;
      }
      var h = '<h2 class="titulo-sec">Humor</h2>';
      var dias = []; for (var d = L.ini; d <= L.fim; d = isoMais(d, 1)) dias.push(d);
      if (modo === "semana") {
        h += '<div class="res-semana">' + dias.map(function (iso) {
          var r = dados.porDia[iso] && dados.porDia[iso].reg, n = r && r.dia_nivel;
          return '<button type="button" class="res-dia-b" data-d="' + iso + '" aria-label="' + esc(datasLonga(iso) + (n ? ", " + nomeHumor(n) : ", sem registro de humor")) + '"><span class="res-ds">' + DIAS_ABREV[diaSemanaDe(iso)] + '</span><span class="res-dn">' + Number(iso.slice(8)) + '</span><i class="res-bola" style="' + (n ? "background:" + HUMOR_COR[n] : "") + '"></i><span class="res-pal">' + esc(nomeHumor(n)) + "</span></button>";
        }).join("") + "</div>";
      } else {
        var off = diaSemanaDe(L.ini), cel = "";
        for (var i = 0; i < off; i++) cel += '<span class="res-vazio"></span>';
        dias.forEach(function (iso) {
          var r = dados.porDia[iso] && dados.porDia[iso].reg, n = r && r.dia_nivel;
          cel += '<button type="button" class="res-cel" data-d="' + iso + '" aria-label="' + esc(datasLonga(iso) + (n ? ", " + nomeHumor(n) : ", sem registro de humor")) + '"><span class="res-cn">' + Number(iso.slice(8)) + '</span><i class="res-ponto" style="' + (n ? "background:" + HUMOR_COR[n] : "") + '"></i></button>';
        });
        h += '<div class="res-cab">' + DIAS_ABREV.map(function (x) { return "<span>" + x + "</span>"; }).join("") + '</div><div class="res-mes">' + cel + "</div>";
      }
      h += (temHumor ? legenda() : '<p class="suave pequeno">Nenhum humor registrado neste período.</p>');
      h += '<h2 class="titulo-sec">Sintomas</h2>';
      if (!dados.sintomas.length) h += '<p class="suave">Nenhum sintoma registrado neste período.</p>';
      else if (modo === "semana") {
        h += '<div class="res-grade" role="table" aria-label="Sintomas por dia"><div class="res-gl res-gcab" role="row"><span></span>' + dias.map(function (iso) { return "<span>" + DIAS_ABREV[diaSemanaDe(iso)].charAt(0).toUpperCase() + "</span>"; }).join("") + "</div>" +
          dados.sintomas.slice(0, 14).map(function (s) {
            return '<div class="res-gl" role="row"><span class="res-gn">' + esc(s.nome) + "</span>" + dias.map(function (iso) { var on = s.dias.indexOf(iso) >= 0; return '<span class="res-gm' + (on ? " on" : "") + '" aria-label="' + (on ? "apareceu" : "não apareceu") + '">' + (on ? "●" : "") + "</span>"; }).join("") + "</div>";
          }).join("") + "</div>";
        if (dados.sintomas.length > 14) h += '<p class="suave pequeno">E mais ' + (dados.sintomas.length - 14) + " registrados.</p>";
      } else {
        var max = dados.sintomas[0].dias.length;
        h += '<div class="res-barras">' + dados.sintomas.slice(0, 10).map(function (s) {
          var n = s.dias.length;
          return '<div class="res-barra"><div class="res-bt"><span>' + esc(s.nome) + "</span><b>" + n + (n === 1 ? " dia" : " dias") + '</b></div><div class="res-trilha"><i style="width:' + Math.max(6, Math.round(n / max * 100)) + '%"></i></div></div>';
        }).join("") + "</div>";
        if (dados.sintomas.length > 10) h += '<p class="suave pequeno">E mais ' + (dados.sintomas.length - 10) + " registrados.</p>";
      }
      h += '<p class="suave pequeno" style="margin-top:12px">Toque num dia para ver o que você registrou nele.</p>';
      corpo.innerHTML = h;
      corpo.querySelectorAll("[data-d]").forEach(function (b) { b.addEventListener("click", function () { mostrarDia(b.dataset.d, dados); }); });
    }
    app.querySelectorAll(".res-modo .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        modo = b.dataset.m; ancora = hoje;
        app.querySelectorAll(".res-modo .chip").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        pintar();
      });
    });
    document.getElementById("res-ant").addEventListener("click", function () {
      var L = limites(); ancora = isoMais(L.ini, -1); if (modo === "mes") { /* fim do mês anterior */ } pintar();
    });
    document.getElementById("res-prox").addEventListener("click", function () {
      var L = limites(); ancora = isoMais(L.fim, 1); pintar();
    });
    pintar();
  }

  /* Perguntas para levar ao médico: só entram no app depois da revisão da Pri */
  var GUIA_PERGUNTAS = [];

  async function telaGuia(user) {
    var hoje = hojeISO();
    var dias = 30;
    app.innerHTML = '<main class="tela guia">' + cabecalhoMarca() + voltarBody() +
      '<div class="rotulo" style="margin-top:14px">Life Body</div><h1 class="titulo-pg">Guia de consulta</h1>' +
      '<p class="suave" style="margin-top:8px">Para abrir no celular durante a consulta. Só você vê.</p>' +
      '<div class="res-modo" role="group" aria-label="Período do resumo"><button type="button" class="chip" data-n="30" aria-pressed="true">30 dias</button><button type="button" class="chip" data-n="60" aria-pressed="false">60 dias</button><button type="button" class="chip" data-n="90" aria-pressed="false">90 dias</button></div>' +
      '<div id="g-corpo"></div>' +
      (GUIA_PERGUNTAS.length ? '<h2 class="g-parte">Perguntas para levar ao médico</h2>' + GUIA_PERGUNTAS.map(function (g) {
        return '<div class="card g-card"><div class="rotulo">' + esc(g.t) + "</div><ul class=\"g-perg\">" + g.q.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ul></div>";
      }).join("") : "") +
      avisoCurto() + "</main>" + abas("body");
    window.scrollTo(0, 0);
    var nomeMens = {}; MENSTRUACAO.forEach(function (m) { nomeMens[m[0]] = m[1]; });
    async function pintar() {
      var ini = isoMais(hoje, -(dias - 1));
      var box = document.getElementById("g-corpo");
      box.innerHTML = '<p class="suave">Carregando...</p>';
      var dados = await dadosPeriodo(user, ini, hoje);
      var rm = await sb.from("medicamentos").select("*").eq("perfil_id", user.id).order("nome", { ascending: true });
      var meds = (rm.data || []).filter(function (m) { return !m.fim || m.fim >= ini; });
      var h = '<h2 class="g-parte">O que você registrou</h2><p class="g-per">De ' + esc(datasLonga(ini)) + " a " + esc(datasLonga(hoje)) + ". Você registrou " + dados.regs.length + (dados.regs.length === 1 ? " dia." : " dias.") + "</p>";
      // humor
      var cont = {}; dados.regs.forEach(function (r) { if (r.dia_nivel) cont[r.dia_nivel] = (cont[r.dia_nivel] || 0) + 1; });
      var humores = HUMORES.filter(function (x) { return cont[x[0]]; }).map(function (x) { return esc(x[2]) + ": " + cont[x[0]] + (cont[x[0]] === 1 ? " dia" : " dias"); });
      h += '<div class="card g-card"><div class="rotulo">Humor</div>' + (humores.length ? '<p class="g-txt">' + humores.join("<br>") + "</p>" : '<p class="g-txt suave">Nenhum humor registrado neste período.</p>') + "</div>";
      // sintomas
      h += '<div class="card g-card"><div class="rotulo">Sintomas</div>' + (dados.sintomas.length ? '<ul class="g-lista">' + dados.sintomas.slice(0, 15).map(function (s) { return "<li>" + esc(s.nome) + " <b>" + s.dias.length + (s.dias.length === 1 ? " dia" : " dias") + "</b></li>"; }).join("") + "</ul>" : '<p class="g-txt suave">Nenhum sintoma registrado neste período.</p>') + "</div>";
      // ciclo
      var inicios = dados.regs.filter(function (r) { return r.menstruacao === "comecou"; }).map(function (r) { return datasLonga(r.data); });
      var outros = dados.regs.filter(function (r) { return r.menstruacao === "escape" || r.menstruacao === "outro_sangramento"; }).map(function (r) { return datasLonga(r.data) + " (" + (nomeMens[r.menstruacao] || "").toLowerCase() + ")"; });
      var cicloHtml = "";
      if (inicios.length) cicloHtml += '<p class="g-txt"><b>A menstruação começou em:</b><br>' + inicios.map(esc).join("<br>") + "</p>";
      if (outros.length) cicloHtml += '<p class="g-txt"><b>Outros sangramentos:</b><br>' + outros.map(esc).join("<br>") + "</p>";
      h += '<div class="card g-card"><div class="rotulo">Ciclo</div>' + (cicloHtml || '<p class="g-txt suave">Nenhum registro de ciclo neste período.</p>') + "</div>";
      // medicamentos
      h += '<div class="card g-card"><div class="rotulo">Medicamentos e suplementos</div>' + (meds.length ? '<ul class="g-lista">' + meds.map(function (m) {
        return "<li>" + esc(m.nome) + (m.dose ? ", " + esc(m.dose) : "") + (m.frequencia ? ", " + esc(m.frequencia) : "") + (m.motivo ? '<br><span class="suave">Para: ' + esc(m.motivo) + "</span>" : "") + "</li>";
      }).join("") + "</ul>" : '<p class="g-txt suave">Nada anotado neste período.</p>') + "</div>";
      // anotações
      var obs = dados.regs.filter(function (r) { return r.observacao; });
      if (obs.length) h += '<div class="card g-card"><div class="rotulo">Minhas anotações</div><ul class="g-lista">' + obs.slice(-8).map(function (r) { return "<li><b>" + esc(fmtCurta(r.data)) + "</b> " + esc(r.observacao) + "</li>"; }).join("") + "</ul></div>";
      box.innerHTML = h;
    }
    app.querySelectorAll(".res-modo .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        dias = Number(b.dataset.n);
        app.querySelectorAll(".res-modo .chip").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        pintar();
      });
    });
    pintar();
  }

  /* ---------- Life Body: Medicamentos e suplementos ---------- */
  var TIPOS_MED = [["medicamento", "Medicamento"], ["suplemento", "Suplemento"], ["hormonio", "Hormônio"]];
  async function telaMedicamentos(user) {
    telaCarregando();
    var rm = await sb.from("medicamentos").select("*").eq("perfil_id", user.id).order("fim", { ascending: true, nullsFirst: true }).order("inicio", { ascending: false });
    var lista = rm.data || [];
    var hoje = hojeISO();
    var editando = null;
    function item(m) {
      var ativo = !m.fim || m.fim >= hoje;
      var tipo = TIPOS_MED.filter(function (t) { return t[0] === m.tipo; })[0][1];
      var per = (m.inicio ? "desde " + fmtCurta(m.inicio) : "") + (m.fim ? " até " + fmtCurta(m.fim) : "");
      return '<div class="med-item' + (ativo ? "" : " encerrado") + '"><div class="med-t">' + esc(m.nome) + '<span class="med-tipo">' + esc(tipo) + "</span></div>" +
        '<div class="med-l">' + esc([m.dose, m.frequencia].filter(Boolean).join(" · ")) + "</div>" +
        (m.motivo ? '<div class="med-l">Para: ' + esc(m.motivo) + "</div>" : "") +
        (per ? '<div class="med-l">' + esc(per) + "</div>" : "") +
        (m.observacao ? '<div class="med-l med-obs">' + esc(m.observacao) + "</div>" : "") +
        '<div class="med-acoes"><button type="button" class="chip" data-ed="' + m.id + '">Editar</button>' + (ativo ? '<button type="button" class="chip" data-fim="' + m.id + '">Encerrei</button>' : '<button type="button" class="chip" data-volta="' + m.id + '">Voltei a usar</button>') + '<button type="button" class="chip" data-del="' + m.id + '">Apagar</button></div></div>';
    }
    app.innerHTML = '<main class="tela">' + cabecalhoMarca() + voltarBody() +
      '<div class="rotulo" style="margin-top:14px">Life Body</div><h1 class="titulo-pg">Medicamentos e suplementos</h1>' +
      '<p class="suave" style="margin-top:8px;font-size:14.5px">Uma lista só sua, para levar à consulta.</p>' +
      (lista.length ? lista.map(item).join("") : '<div class="card"><p class="suave">Nada por aqui ainda. Adicione o que você usa, como medicamentos, suplementos ou hormônios.</p></div>') +
      '<div class="card" id="med-form"><div class="rotulo" id="med-form-t">Adicionar</div>' +
      '<p class="pequeno suave" style="margin:8px 0 0">O que é?</p>' +
      '<div class="chips" id="med-tipo" style="padding:6px 0 4px">' + TIPOS_MED.map(function (t, i) { return '<button type="button" class="chip" data-t="' + t[0] + '" aria-pressed="' + (i === 0) + '">' + t[1] + "</button>"; }).join("") + "</div>" +
      '<input class="campo-lin" id="med-nome" placeholder="Nome" autocomplete="off"><input class="campo-lin" id="med-dose" placeholder="Dose (por exemplo, 1 comprimido)" autocomplete="off"><input class="campo-lin" id="med-freq" placeholder="Frequência (por exemplo, de manhã)" autocomplete="off"><input class="campo-lin" id="med-motivo" placeholder="Para que você usa" autocomplete="off">' +
      '<label class="pequeno suave" for="med-obs" style="display:block;margin-top:10px">Outras informações</label><textarea class="campo-obs" id="med-obs" rows="4" placeholder="O que for importante lembrar: quando começou, quem indicou, como tem se sentido..."></textarea>' +
      '<div class="med-botoes"><button type="button" class="btn" id="med-add">Adicionar à lista</button><button type="button" class="chip" id="med-cancel" hidden>Cancelar</button></div><p id="med-msg" class="humor-ok" role="status"></p></div>' +
      avisoCuidado("medicamentos") + '</main>' + abas("body");
    var tipo = "medicamento";
    function marcarTipo(t) { tipo = t; app.querySelectorAll("#med-tipo .chip").forEach(function (o) { o.setAttribute("aria-pressed", o.dataset.t === t ? "true" : "false"); }); }
    app.querySelectorAll("#med-tipo .chip").forEach(function (b) { b.addEventListener("click", function () { marcarTipo(b.dataset.t); }); });
    function limparForm() {
      editando = null; marcarTipo("medicamento");
      ["med-nome", "med-dose", "med-freq", "med-motivo", "med-obs"].forEach(function (i) { document.getElementById(i).value = ""; });
      document.getElementById("med-form-t").textContent = "Adicionar";
      document.getElementById("med-add").textContent = "Adicionar à lista";
      document.getElementById("med-cancel").hidden = true;
    }
    document.getElementById("med-cancel").addEventListener("click", limparForm);
    app.querySelectorAll("[data-ed]").forEach(function (b) {
      b.addEventListener("click", function () {
        var m = lista.filter(function (x) { return String(x.id) === b.dataset.ed; })[0];
        if (!m) return;
        editando = m.id; marcarTipo(m.tipo);
        document.getElementById("med-nome").value = m.nome || "";
        document.getElementById("med-dose").value = m.dose || "";
        document.getElementById("med-freq").value = m.frequencia || "";
        document.getElementById("med-motivo").value = m.motivo || "";
        document.getElementById("med-obs").value = m.observacao || "";
        document.getElementById("med-form-t").textContent = "Editar";
        document.getElementById("med-add").textContent = "Salvar alterações";
        document.getElementById("med-cancel").hidden = false;
        document.getElementById("med-msg").textContent = "";
        document.getElementById("med-form").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    document.getElementById("med-add").addEventListener("click", async function () {
      var msg = document.getElementById("med-msg");
      var nome = document.getElementById("med-nome").value.trim();
      if (!nome) { msg.textContent = "Escreva o nome."; return; }
      var dados = { nome: nome, tipo: tipo, dose: document.getElementById("med-dose").value.trim() || null, frequencia: document.getElementById("med-freq").value.trim() || null, motivo: document.getElementById("med-motivo").value.trim() || null, observacao: document.getElementById("med-obs").value.trim() || null };
      var r = editando
        ? await sb.from("medicamentos").update(Object.assign({ atualizado_em: new Date().toISOString() }, dados)).eq("id", editando)
        : await sb.from("medicamentos").insert(Object.assign({ perfil_id: user.id }, dados));
      if (r.error) { msg.textContent = "Não consegui guardar agora. Tente de novo."; return; }
      telaMedicamentos(user);
    });
    app.querySelectorAll("[data-fim]").forEach(function (b) {
      b.addEventListener("click", async function () { await sb.from("medicamentos").update({ fim: hoje, atualizado_em: new Date().toISOString() }).eq("id", b.dataset.fim); telaMedicamentos(user); });
    });
    app.querySelectorAll("[data-volta]").forEach(function (b) {
      b.addEventListener("click", async function () { await sb.from("medicamentos").update({ fim: null, atualizado_em: new Date().toISOString() }).eq("id", b.dataset.volta); telaMedicamentos(user); });
    });
    app.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", async function () { if (!window.confirm("Apagar este item da lista?")) return; await sb.from("medicamentos").delete().eq("id", b.dataset.del); telaMedicamentos(user); });
    });
    window.scrollTo(0, 0);
  }

  /* ---------- Ritual da semana ---------- */
  function linhasRotuladas(txt) {
    return String(txt || "").split("\n").filter(function (l) { return l.trim(); }).map(function (l) {
      var i = l.indexOf(":");
      if (i > 0 && i < 28) return '<p class="lin"><strong>' + esc(l.slice(0, i)) + "</strong> " + esc(l.slice(i + 1).trim()) + "</p>";
      return '<p class="lin">' + esc(l) + "</p>";
    }).join("");
  }

  async function telaRitual(user) {
    telaCarregando();
    var ra = await sb.from("acessos_flow").select("macrofase_id,tipo,inicio_em").eq("status", "ativo").order("inicio_em", { ascending: true }).limit(1).maybeSingle();
    if (!ra.data) { location.hash = await destinoSemFlow(); return; }
    var dias = Math.max(0, diasEntre(dataLocalISO(ra.data.inicio_em), hojeISO()));
    var semana = Math.floor(dias / 7) + 1;
    if (ra.data.tipo === "gratuito" && !admAcesso && semana > SEMANAS_GRATIS) { location.hash = "#/inicio"; return; }
    var rr = await sb.from("flow_semanas").select("*").eq("macrofase_id", ra.data.macrofase_id).order("numero", { ascending: true }).limit(Math.min(semana, 7));
    var r = rr.data && rr.data.length ? rr.data[rr.data.length - 1] : null;
    if (!r) { location.hash = "#/inicio"; return; }

    function secao(titulo, corpo, aberta) {
      if (!corpo) return "";
      return '<details class="secao"' + (aberta ? " open" : "") + "><summary>" + esc(titulo) + "</summary><div class=\"corpo\">" + corpo + "</div></details>";
    }
    var move = r.move_titulo || r.move_texto
      ? (r.move_titulo ? '<h3 class="move-t">' + esc(r.move_titulo) + "</h3>" : "") + (r.move_texto ? '<p class="lin">' + esc(r.move_texto) + "</p>" : "")
      : "";

    var rtf = await sb.from("flow_tarefas").select("titulo,tipo,dia").eq("semana_numero", r.numero).order("dia", { ascending: true });
    var diaHoje = (dias % 7) + 1;
    var baseDia = new Date(dataLocalISO(ra.data.inicio_em) + "T12:00:00");
    var nomesDia = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
    var listaDias = rtf.data && rtf.data.length
      ? '<div class="tarefas">' + rtf.data.map(function (t) {
          var dt = new Date(baseDia.getTime() + (t.dia - 1) * 86400000);
          return '<div class="tarefa' + (t.dia === diaHoje ? " hoje" : "") + '"><span class="tarefa-dia">' + nomesDia[dt.getDay()].slice(0, 3) + '</span><span class="tarefa-txt"><span class="tarefa-t">' + esc(t.titulo) + '</span><span class="tarefa-s">' + nomesDia[dt.getDay()] + (t.tipo ? " · " + esc(t.tipo) : "") + (t.dia === diaHoje ? " · Hoje" : "") + "</span></span></div>";
        }).join("") + "</div>"
      : '<p class="lin">As tarefas desta semana estão sendo preparadas. Em breve elas aparecem aqui, uma para cada dia.</p>';

    var itens = Array.isArray(r.itens) ? r.itens : null;
    var semanaRit = Math.min(semana, 7);
    function itemRit(tipo, rotulo, tag, textoLink) {
      var it = (itens || []).filter(function (x) { return x.k === tipo; })[0];
      if (!it || (tipo === "ler" && !it.u)) return "";
      return '<div class="rit-item"><div class="rit-rot">' + esc(rotulo) + (tag ? '<span class="rit-tag">' + esc(tag) + "</span>" : "") + "</div>" +
        '<div class="rit-tit">' + esc(it.t) + "</div>" +
        (it.d ? '<p class="rit-txt">' + esc(it.d) + "</p>" : "") +
        (it.u ? '<a class="rit-link" href="' + esc(it.u) + '" target="_blank" rel="noopener">' + esc(textoLink) + " ›</a>" : "") + "</div>";
    }
    var lab = (itens || []).filter(function (x) { return x.k === "lab"; }).slice(0, 3);
    var secaoLab = lab.length
      ? '<div class="rotulo" style="margin:26px 0 0">Life Lab</div><h2 class="titulo-sec">Indicações da semana</h2>' +
        '<div class="rit-lista">' + lab.map(function (it) {
          return '<div class="rit-item"><div class="rit-tit">' + esc(it.t) + "</div>" + (it.d ? '<p class="rit-txt">' + esc(it.d) + "</p>" : "") +
            (it.u ? '<a class="rit-link" href="' + esc(it.u) + '" target="_blank" rel="noopener sponsored">Ver o produto ›</a>' : "") + "</div>";
        }).join("") + '</div><p class="suave pequeno" style="margin-top:10px">Link de afiliada: a Myndra pode receber uma comissão se você comprar por ele.</p>'
      : "";
    var irFlow = window.MYNDRA_FLOW[ra.data.macrofase_id + "-" + semanaRit] ? "#/flow/semana/" + semanaRit : "#/flow";
    var corpoNovo =
      '<p class="suave" style="margin-top:16px">Para o seu domingo e para a sua semana. Não é lista de tarefas: escolha o que combina com você.</p>' +
      '<div class="rit-lista">' +
      itemRit("assistir", "Assistir", "", "Saiba mais") +
      itemRit("ouvir", "Ouvir", "", "Abrir a playlist") +
      itemRit("aroma", "Aroma", "", "Saiba mais") +
      itemRit("provar", "Provar", "Life Body", "Ver o passo a passo") +
      itemRit("gesto", "Um gesto de 10 minutos", "Life Glow", "Ver no site") +
      itemRit("ler", "Ler", "", "Ler no site") + "</div>" + secaoLab +
      '<div class="card" style="margin-top:26px"><div class="rotulo">Life Flow</div><p style="font-size:15px">A tarefa desta semana, com os seus 7 dias, está no Life Flow.</p>' +
      '<a class="btn" href="' + irFlow + '" style="display:block;text-align:center;text-decoration:none;margin-top:12px">Abrir a semana no Life Flow</a></div>';
    var corpoAntigo =
      secao("Por que importa", r.por_que_importa ? '<p class="lin">' + esc(r.por_que_importa) + "</p>" : "", true) +
      secao("O Move da semana", move, true) +
      secao("Reflexão", linhasRotuladas(r.reflexao), false) +
      secao("Plano da semana", linhasRotuladas(r.plano), false) +
      secao("Métrica", r.metrica ? '<p class="lin">' + esc(r.metrica) + "</p>" : "", false) +
      secao("Curadoria", linhasRotuladas(r.curadoria), false) +
      '<div class="rotulo" style="margin:26px 0 0">Life Flow</div><h2 class="titulo-sec">Os seus 7 dias</h2><p class="suave" style="margin-top:4px">Sem pressa. Faça cada passo no dia que preferir: o que ficar para depois continua com você.</p>' + listaDias;
    app.innerHTML =
      '<main class="tela"><a class="voltar" href="#/inicio">‹ Início</a>' +
      '<div class="card"><div class="rotulo">Life Flow · Semana ' + esc(semanaRit) + "</div>" +
      (r.microfase ? '<div class="ritual-fase">' + esc(r.microfase) + "</div>" : "") +
      '<div class="ritual-tema">' + esc(r.palavra_tema) + "</div>" +
      '<p class="ritual-frase">' + esc(r.frase) + "</p>" +
      (r.editorial_curto ? '<p class="suave" style="margin-top:14px">' + esc(r.editorial_curto) + "</p>" : "") + "</div>" +
      (itens && itens.length ? corpoNovo : corpoAntigo) +
      (r.encerramento ? '<p class="encerra">' + esc(r.encerramento) + "</p>" : "") +
      "</main>" + abas("inicio");
    window.scrollTo(0, 0);
  }

  /* ---------- Escolha do Flow gratuito ---------- */
  // Palavras-tema das 6 primeiras semanas de cada foco (mesmo conteudo dos Rituals).
  var FOCOS = [
    { id: 1, nome: "Fundamento Interno", semanas: ["Presença", "Coerência", "Padrão", "Nomeação", "Pausa", "Limite"] },
    { id: 2, nome: "Mente Organizada", semanas: ["Prioridade", "Pendências", "Definição", "Ordem", "Sistema", "Revisão"] },
    { id: 3, nome: "Corpo e Energia", semanas: ["Presença", "Prazer", "Descanso", "Prevenção", "Nutrientes", "Atenção"] },
    { id: 4, nome: "Conexão Ampliada", semanas: ["Silêncio", "Intuição", "Crença", "Sentido", "Alma na rotina", "Legado"] },
    { id: 5, nome: "Expressão e Realização", semanas: ["Presença", "Coragem", "Talento", "Visibilidade", "Alinhamento", "Valor"] },
    { id: 6, nome: "Afetos Conscientes", semanas: ["Origem", "Papel", "Verdade", "Afinidade", "Limite", "Apoio"] }
  ];

  async function telaEscolherFlow(user) {
    telaCarregando();
    var rp = await sb.from("perfis").select("prioridade_1,prioridade_2").eq("id", user.id).maybeSingle();
    var p1 = rp.data ? rp.data.prioridade_1 : null;
    var p2 = rp.data ? rp.data.prioridade_2 : null;
    var temMapa = p1 != null;

    function cartao(f) {
      var prioridade = temMapa && (f.id === p1 || f.id === p2);
      var travado = temMapa && !prioridade;
      return (
        '<button type="button" class="foco' + (prioridade ? " foco-prioridade" : "") + (travado ? " foco-travado" : "") + '" data-id="' + f.id + '"' + (travado ? " disabled" : "") + ">" +
        (prioridade ? '<span class="tag">Prioridade do seu mapa</span>' : "") +
        (travado ? '<span class="tag tag-cinza">Faz parte do Myndra365</span>' : "") +
        '<span class="foco-nome">' + esc(f.nome) + "</span>" +
        '<span class="foco-sem">' + esc(f.semanas.slice(0, SEMANAS_GRATIS).join(" · ")) + "</span>" +
        "</button>"
      );
    }

    var ordenados = FOCOS.slice();
    if (temMapa) {
      ordenados.sort(function (a, b) {
        var pa = (a.id === p1 || a.id === p2) ? 0 : 1;
        var pb = (b.id === p1 || b.id === p2) ? 0 : 1;
        return pa - pb || a.id - b.id;
      });
    }

    app.innerHTML =
      '<main class="tela">' + cabecalhoMarca() +
      '<h1 class="saudacao" style="font-size:28px">Escolha o foco das suas 3 primeiras semanas.</h1>' +
      '<p class="suave saudacao-sub">É a sua escolha gratuita, com o Life Ritual e o Life Flow. Você escolhe uma vez, e depois acompanhamos o seu movimento, uma semana de cada vez.</p>' +
      '<div class="focos">' + ordenados.map(cartao).join("") + "</div>" +
      '<p id="msg" class="msg" role="status"></p>' +
      '<a class="sair" href="#/inicio" style="display:block;text-align:center">Voltar</a>' +
      '</main>' + abas("inicio") +
      '<div id="confirma" class="folha" hidden></div>';

    app.querySelectorAll(".foco:not([disabled])").forEach(function (b) {
      b.addEventListener("click", function () {
        var f = FOCOS.filter(function (x) { return x.id === Number(b.dataset.id); })[0];
        var folha = document.getElementById("confirma");
        folha.innerHTML =
          '<div class="folha-caixa" role="dialog" aria-modal="true">' +
          '<div class="rotulo">Sua escolha</div>' +
          "<h2>" + esc(f.nome) + "</h2>" +
          '<p class="suave" style="margin-top:8px">Você começa hoje as suas 3 primeiras semanas neste foco. Essa escolha gratuita é única, então vale respirar antes de confirmar.</p>' +
          '<button class="btn" id="ok" type="button">Começar este Flow</button>' +
          '<button class="btn btn-sec" id="volta" type="button">Voltar</button>' +
          '<p id="msg2" class="msg" role="status"></p></div>';
        folha.hidden = false;
        document.getElementById("volta").addEventListener("click", function () { folha.hidden = true; });
        document.getElementById("ok").addEventListener("click", async function () {
          var ok = document.getElementById("ok");
          var m = document.getElementById("msg2");
          ok.disabled = true;
          m.className = "msg";
          m.textContent = "Preparando suas semanas...";
          var r = await sb.rpc("escolher_flow_gratuito", { p_macrofase: f.id });
          if (r.error) {
            ok.disabled = false;
            m.className = "msg erro";
            m.textContent = /já foi escolhido/i.test(r.error.message || "")
              ? "O seu Flow gratuito já foi escolhido. Vou te levar ao Início."
              : "Não consegui concluir agora. Tente de novo em instantes.";
            if (/já foi escolhido/i.test(r.error.message || "")) setTimeout(function () { location.hash = "#/inicio"; telaInicio(user); }, 1500);
            return;
          }
          location.hash = "#/inicio";
          telaInicio(user);
        });
      });
    });
  }

  /* ---------- Life Flow: qual vem agora? ---------- */
  async function telaProximo(user) {
    telaCarregando();
    var rs = await sb.from("acessos_flow").select("macrofase_id,tipo,status,inicio_em").in("status", ["ativo", "concluido"]).order("inicio_em", { ascending: true });
    var linhas = rs.data || [];
    var rp = await sb.from("perfis").select("prioridade_1,prioridade_2").eq("id", user.id).maybeSingle();
    var p1 = rp.data ? rp.data.prioridade_1 : null, p2 = rp.data ? rp.data.prioridade_2 : null;
    var ativa = linhas.filter(function (x) { return x.status === "ativo"; })[0];
    var temPago = linhas.some(function (x) { return x.tipo === "pago"; });
    if (!linhas.length) { location.hash = "#/escolher"; return; }
    if (!admAcesso && !temPago) { location.hash = "#/flow"; return; }
    if (ativa && !admAcesso) {
      var semAtiva = Math.floor(Math.max(0, diasEntre(dataLocalISO(ativa.inicio_em), hojeISO())) / 7) + 1;
      if (semAtiva < 8) { location.hash = "#/flow"; return; }
    }
    var feitos = linhas.map(function (x) { return x.macrofase_id; });
    var opcoes = FOCOS.filter(function (f) { return feitos.indexOf(f.id) < 0; });
    var pendentes = opcoes.filter(function (f) { return f.id === p1 || f.id === p2; });
    var demais = opcoes.filter(function (f) { return pendentes.indexOf(f) < 0; });
    function cartao(f, destaque) {
      var pronto = !!window.MYNDRA_FLOW[f.id + "-1"];
      var travado = !pronto && !admAcesso;
      return '<button type="button" class="foco' + (destaque ? " foco-prioridade" : "") + (travado ? " foco-travado" : "") + '" data-id="' + f.id + '"' + (travado ? " disabled" : "") + ">" +
        (destaque ? '<span class="tag">Ficou pendente no seu mapa</span>' : "") +
        (!pronto ? '<span class="tag tag-cinza">Em preparação</span>' : "") +
        '<span class="foco-nome">' + esc(f.nome) + "</span>" +
        '<span class="foco-sem">' + esc(f.semanas.slice(0, 3).join(" · ")) + "</span></button>";
    }
    app.innerHTML =
      '<main class="tela">' + cabecalhoMarca() +
      '<a class="voltar" href="#/flow">' + svgi('<path d="m15 18-6-6 6-6"></path>') + "Voltar ao Life Flow</a>" +
      '<h1 class="saudacao" style="font-size:28px;margin-top:14px">Qual vem agora?</h1>' +
      '<p class="suave saudacao-sub">Você escolhe qual e quando. Um Flow de cada vez, e o que você escreveu nos outros fica guardado para reler.</p>' +
      (pendentes.length ? '<div class="focos">' + pendentes.map(function (f) { return cartao(f, true); }).join("") + "</div>" : "") +
      (demais.length ? (pendentes.length ? '<p class="suave" style="margin:18px 2px 8px;font-size:14px">Ou outro, se fizer mais sentido agora.</p>' : "") + '<div class="focos">' + demais.map(function (f) { return cartao(f, false); }).join("") + "</div>" : "") +
      (!opcoes.length ? '<p class="suave" style="margin-top:18px">Você já passou pelos seis Flows. O que você escreveu continua guardado para reler.</p>' : "") +
      '<p class="bordao">Estamos juntas, mas cada uma na sua semana.</p>' +
      '<p id="msg" class="msg" role="status"></p>' +
      '<a class="sair" href="#/flow" style="display:block;text-align:center">Voltar</a></main>' + abas("flow") +
      '<div id="confirma" class="folha" hidden></div>';

    app.querySelectorAll(".foco:not([disabled])").forEach(function (b) {
      b.addEventListener("click", function () {
        var f = FOCOS.filter(function (x) { return x.id === Number(b.dataset.id); })[0];
        var folha = document.getElementById("confirma");
        folha.innerHTML =
          '<div class="folha-caixa" role="dialog" aria-modal="true">' +
          '<div class="rotulo">Sua escolha</div><h2>' + esc(f.nome) + "</h2>" +
          '<p class="suave" style="margin-top:8px">Você começa hoje. São seis semanas, uma de cada vez, no seu tempo.</p>' +
          '<button class="btn" id="ok" type="button">Começar este Flow</button>' +
          '<button class="btn btn-sec" id="volta" type="button">Voltar</button>' +
          '<p id="msg2" class="msg" role="status"></p></div>';
        folha.hidden = false;
        document.getElementById("volta").addEventListener("click", function () { folha.hidden = true; });
        document.getElementById("ok").addEventListener("click", async function () {
          var ok = document.getElementById("ok"), m = document.getElementById("msg2");
          ok.disabled = true; m.className = "msg"; m.textContent = "Preparando suas semanas...";
          var r = await sb.rpc("iniciar_proximo_flow", { p_macrofase: f.id });
          if (r.error) {
            ok.disabled = false; m.className = "msg erro";
            m.textContent = /Termine o Flow/i.test(r.error.message || "") ? "Este Flow ainda está em andamento. O próximo abre quando ele terminar."
              : /já fez|Myndra365|liberar/i.test(r.error.message || "") ? r.error.message
              : "Não consegui concluir agora. Tente de novo em instantes.";
            return;
          }
          location.hash = "#/flow";
        });
      });
    });
    window.scrollTo(0, 0);
  }

  /* ---------- Boas-vindas: primeiro nome ---------- */
  function telaNome(user) {
    app.innerHTML =
      '<main class="centro">' + marcaCentral() +
      '<h1 style="font-size:30px;margin-top:34px;text-align:center">Que bom ter você aqui.</h1>' +
      '<p class="suave" style="text-align:center;margin-top:12px">Como você gosta de ser chamada?</p>' +
      '<form id="f-nome" novalidate>' +
      '<label for="nome">Seu primeiro nome</label>' +
      '<input id="nome" type="text" autocomplete="given-name" maxlength="40" required>' +
      '<button class="btn" type="submit">Continuar</button>' +
      '<p id="msg" class="msg" role="status"></p>' +
      '</form></main>';
    document.getElementById("f-nome").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var msg = document.getElementById("msg");
      var botao = ev.target.querySelector("button");
      var nome = document.getElementById("nome").value.trim();
      if (nome.length < 2) { msg.className = "msg erro"; msg.textContent = "Digite o seu primeiro nome."; return; }
      botao.disabled = true;
      var r = await sb.from("perfis").update({ nome: nome }).eq("id", user.id);
      botao.disabled = false;
      if (r.error) { msg.className = "msg erro"; msg.textContent = "Não consegui guardar agora. Tente de novo."; return; }
      telaInicio(user);
    });
  }

  /* ---------- Inicio ---------- */
  /* itens do Life Ritual (Assistir, Ouvir, Aroma, Provar, gesto, Ler, Life Lab) */
  var glowCartao = null;
  function ritualItensHtml(r, depois) {
    var itens = Array.isArray(r && r.itens) ? r.itens : [];
    function foto(tipo, it) {
      if (it && it.p && /^[a-z-]+$/.test(it.p)) return it.p;
      if (/^extra\d+$/.test(tipo)) return "lanterna";
      if (tipo === "aroma" && it && /lavanda/i.test(it.t || "")) return "aroma-lavanda";
      if (tipo === "aroma" && it && /eucalipto/i.test(it.t || "")) return "aroma-eucalipto";
      return tipo;
    }
    function cartao(tipo, rotulo, tag, textoLink, rel) {
      var it = itens.filter(function (x) { return x.k === tipo; })[0];
      if (!it) return "";
      if (it.r) rotulo = it.r;
      if (it.g !== undefined) tag = it.g;
      if (it.b) textoLink = it.b;
      return '<div class="rit-cartao rit-' + tipo + '">' +
        '<div class="rit-foto" style="background-image:url(' + (it.f && /^https:\/\//.test(it.f) ? esc(it.f) : "img/rit/" + foto(tipo, it) + ".jpg") + ')"><span class="rit-pilula">' + esc(rotulo) + "</span></div>" +
        '<div class="rit-corpo">' +
        (tag ? '<span class="rit-tag">' + esc(tag) + "</span>" : "") +
        '<div class="rit-tit">' + esc(it.t) + "</div>" +
        (it.d ? '<p class="rit-txt">' + esc(it.d) + "</p>" : "") +
        (it.u ? '<a class="rit-link" href="' + esc(it.u) + '" target="_blank" rel="' + (rel || "noopener") + '">' + esc(textoLink) + " ›</a>" : "") + "</div></div>";
    }
    var lab = itens.filter(function (x) { return x.k === "lab"; }).slice(0, 3);
    var labLinhas = lab.map(function (it) {
      var fotoLab = it.f && /^https:\/\//.test(it.f) ? ' style="background-image:url(' + esc(it.f) + ')"' : "";
      return '<div class="lab-item"><div class="rit-tit lab-tit">' + esc(it.t) + "</div>" + (it.d ? '<p class="rit-txt">' + esc(it.d) + "</p>" : "") +
        '<div class="lab-foto' + (fotoLab ? "" : " lab-sem") + '"' + fotoLab + "></div>" +
        (it.u ? '<a class="rit-link" href="' + esc(it.u) + '" target="_blank" rel="noopener sponsored">Ver o produto ›</a>' : "") + "</div>";
    }).join("");
    var labPontos = lab.length > 1
      ? '<div class="lab-ctl"><button type="button" class="lab-seta" data-dir="-1" aria-label="Indicação anterior">‹</button><div class="lab-pts" aria-hidden="true">' +
        lab.map(function (_, n) { return '<span class="lab-pt' + (n === 0 ? " on" : "") + '"></span>'; }).join("") +
        '</div><button type="button" class="lab-seta" data-dir="1" aria-label="Próxima indicação">›</button></div>'
      : "";
    var glowHtml = (glowCartao && glowCartao.publicado && glowCartao.titulo)
      ? '<div class="rit-cartao rit-glow"><div class="rit-foto" style="background-image:url(img/rit/gesto.jpg)"><span class="rit-pilula">Life Glow</span></div>' +
        '<div class="rit-corpo"><div class="rit-tit">' + esc(glowCartao.titulo) + "</div>" +
        (glowCartao.texto ? '<p class="rit-txt">' + esc(glowCartao.texto) + "</p>" : "") +
        (glowCartao.url && /^https?:\/\//i.test(glowCartao.url) ? '<a class="rit-link" href="' + esc(glowCartao.url) + '" target="_blank" rel="noopener">' + esc(glowCartao.botao || "Ver no site") + " ›</a>" : "") + "</div></div>"
      : "";
    var labHtml = lab.length
      ? '<div class="rit-cartao rit-lab"><div class="rit-foto" style="background-image:url(img/rit/lab.jpg)"><span class="rit-pilula">Life Lab</span></div>' +
        '<div class="rit-corpo"><div class="rit-tit">Indicações da semana</div>' +
        '<p class="rit-txt">Escolhas da Myndra para acompanhar esta semana.</p>' +
        '<div class="lab-lista" role="list" aria-label="Indicações da semana">' + labLinhas + "</div>" + labPontos +
        '<p class="lab-aviso">Link de afiliada: a Myndra pode receber uma comissão se você comprar por ele.</p></div></div>'
      : "";
    return '<section class="rit-bloco"><div class="rotulo">Life Rituals</div>' +
      '<h2 class="rit-titulo">Escolha o que combina com a sua semana</h2>' +
      '<div class="rit-trilho">' +
      cartao("assistir", "Assistir", "", "Saiba mais") +
      cartao("ouvir", "Ouvir", "", "Abrir a playlist") +
      cartao("aroma", "Aroma", "", "Saiba mais") +
      cartao("provar", "Provar", "Life Body", "Ver o passo a passo") +
      cartao("gesto", "Um gesto de 10 minutos", "Life Glow", "Ver no site") +
      cartao("ler", "Ler", "", "Ler no site") +
      itens.filter(function (x) { return /^extra\d+$/.test(x.k); }).map(function (x) { return cartao(x.k, "Mais uma sugestão", "", "Saiba mais"); }).join("") +
      glowHtml + labHtml + "</div>" +
      "</section>" + (depois || "") +
      (r.encerramento ? '<p class="encerra">' + esc(r.encerramento) + "</p>" : "");
  }

  async function telaInicio(user) {
    telaCarregando();
    var d = await carregarInicio(user);
    document.body.classList.add("home-bg");
    var primeiroNome = d.perfil && d.perfil.nome ? d.perfil.nome.split(" ")[0] : "";
    if (!primeiroNome) { return telaNome(user); }

    var humores = HUMORES;

    var cartaoRitual = "", blocoRituais = "";
    var fimGratis = !!(d.acesso && d.acesso.tipo === "gratuito" && d.semana > SEMANAS_GRATIS);
    if (fimGratis) {
      cartaoRitual =
        '<div class="card"><div class="rotulo">Life Flow</div><h2>As suas três semanas gratuitas foram concluídas</h2>' +
        '<p class="suave" style="margin-top:8px">O que você viveu fica guardado. As próximas semanas fazem parte do Myndra365.</p>' +
        '<a class="btn" href="#/flow" style="display:block;text-align:center;text-decoration:none">Rever o meu Life Flow</a></div>';
    } else if (!d.acesso && d.temConcluido) {
      cartaoRitual =
        '<div class="card"><div class="rotulo">Life Flow</div><h2>Qual vem agora?</h2>' +
        '<p class="suave" style="margin-top:8px">O que você escreveu fica guardado. O próximo Flow só começa quando você escolher.</p>' +
        '<a class="btn" href="#/proximo" style="display:block;text-align:center;text-decoration:none">Escolher o próximo Flow</a></div>';
    } else if (!d.acesso) {
      cartaoRitual =
        '<div class="card"><div class="rotulo">Life Flow</div><h2>Seu Life Flow começa quando você escolher</h2>' +
        '<p class="suave" style="margin-top:8px">Escolha o foco das suas 3 primeiras semanas, gratuitas.</p>' +
        '<a class="btn" href="#/escolher" style="display:block;text-align:center;text-decoration:none">Escolher meu Flow</a></div>';
    } else if (d.ritual) {
      cartaoRitual =
        '<div class="card card-ritual"><div class="rotulo">Life Flow · Semana ' + esc(Math.min(d.semana, 7)) + "</div>" +
        (d.ritual.microfase ? '<div class="ritual-fase">' + esc(d.ritual.microfase) + "</div>" : "") +
        '<div class="ritual-tema">' + esc(d.ritual.palavra_tema) + "</div>" +
        '<p class="ritual-frase">' + esc(d.ritual.frase) + "</p>" +
        '<a class="btn" href="#/flow" style="display:block;text-align:center;text-decoration:none">Abrir o meu Life Flow</a></div>';
    }
    try { var gg = await sb.from("life_glow_cartao").select("titulo,texto,url,botao,publicado").eq("id", 1).maybeSingle(); glowCartao = gg.data || null; } catch (e) { glowCartao = null; }
    var blocoJogos = await blocoJogosHome();
    if (d.ritualSemana && Array.isArray(d.ritualSemana.itens) && d.ritualSemana.itens.length) blocoRituais = ritualItensHtml(d.ritualSemana, blocoJogos);
    else blocoRituais = blocoJogos;

    app.innerHTML =
      '<main class="tela home">' + topoInicio(primeiroNome) +
      '<div class="data-hoje">' + esc(dataPorExtenso()) + "</div>" +
      '<h1 class="saudacao">' + esc(saudacaoDoHorario()) + (primeiroNome ? ", " + esc(primeiroNome) : "") + ".</h1>" +
      cartaoRitual + blocoRituais +
      '<a class="atalho-perfil" href="#/perfil">Seu perfil, privacidade e acesso</a>' +
      '<button class="sair" id="sair">Sair da conta</button></main>' + abas("inicio");

    document.getElementById("sair").addEventListener("click", sair);
  }

  /* ---------- Jogos da sexta: memoria e perguntas ---------- */
  var JOGO_NOME = { memoria: "Jogo de memória", quiz: "Perguntas e respostas" };

  function embaralhar(v) {
    var a = v.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  async function blocoJogosHome() {
    try {
      var r = await sb.from("jogos").select("id,tipo,titulo,sexta").eq("publicado", true).lte("sexta", hojeISO()).order("sexta", { ascending: false }).limit(12);
      var lista = r.data || [];
      var mem = lista.filter(function (x) { return x.tipo === "memoria"; })[0];
      var qz = lista.filter(function (x) { return x.tipo === "quiz"; })[0];
      if (!mem && !qz) return "";
      function linha(j, rot, txt) {
        return j ? '<a class="jg-linha" href="#/jogos/' + j.id + '"><span class="jg-lt"><span class="jg-t">' + esc(rot) + '</span><span class="jg-s">' + esc(txt) + '</span></span><span class="lt-seta" aria-hidden="true">›</span></a>' : "";
      }
      return '<div class="rit-trilho jg-home"><div class="rit-cartao jg-card"><div class="rit-foto" style="background-image:url(img/rit/lanterna.jpg)"><span class="rit-pilula">Jogos</span></div>' +
        '<div class="rit-corpo"><div class="rit-tit">Vamos brincar e aprender juntas?</div>' +
        '<p class="rit-txt">Um café, alguns minutos e uma boa dose de curiosidade.</p>' +
        linha(mem, JOGO_NOME.memoria, "Encontrar os pares") + linha(qz, JOGO_NOME.quiz, "Descobrir algo novo") +
        '<a class="jg-antigos" href="#/jogos">Jogos anteriores ›</a></div></div></div>';
    } catch (e) { return ""; }
  }

  async function telaJogos(user) {
    telaCarregando();
    var r = await sb.from("jogos").select("id,tipo,titulo,tema,sexta").eq("publicado", true).lte("sexta", hojeISO()).order("sexta", { ascending: false });
    var grupos = {}, ordem = [];
    (r.data || []).forEach(function (j) { if (!grupos[j.sexta]) { grupos[j.sexta] = []; ordem.push(j.sexta); } grupos[j.sexta].push(j); });
    var corpo = ordem.length ? ordem.map(function (d) {
      return '<div class="card"><div class="rotulo">' + esc(datasLonga(d)) + "</div>" +
        grupos[d].map(function (j) {
          return '<a class="jg-linha" href="#/jogos/' + j.id + '"><span class="jg-lt"><span class="jg-t">' + esc(JOGO_NOME[j.tipo] || j.titulo) + '</span><span class="jg-s">' + esc(j.tema || "") + '</span></span><span class="lt-seta" aria-hidden="true">›</span></a>';
        }).join("") + "</div>";
    }).join("") : '<div class="card"><p class="suave">' + (r.error ? "Não consegui abrir os jogos agora. Tente de novo em instantes." : "Os jogos chegam toda semana.") + "</p></div>";
    app.innerHTML = '<main class="tela">' + cabecalhoMarca() + '<a class="voltar" href="#/inicio">‹ Início</a>' +
      '<div class="rotulo" style="margin-top:14px">Para jogar</div><h1 class="titulo-pg">Jogos anteriores</h1>' +
      '<p class="suave" style="margin-top:8px;font-size:14.5px">Todos continuam aqui. Jogue quando quiser, sem pressa.</p>' + corpo + "</main>" + abas("inicio");
    window.scrollTo(0, 0);
  }

  async function telaJogo(user, id) {
    telaCarregando();
    var r = await sb.from("jogos").select("id,tipo,titulo,tema,sexta,publicado,conteudo").eq("id", id).maybeSingle();
    var j = r.data;
    if (!j) { location.hash = "#/jogos"; return; }
    var cont = j.conteudo || {};
    var topo = '<main class="tela">' + cabecalhoMarca() + '<a class="voltar" href="#/inicio">‹ Início</a>' +
      '<div class="rotulo" style="margin-top:14px">' + esc(j.tema || "Jogos") + '</div><h1 class="titulo-pg">' + esc(JOGO_NOME[j.tipo] || j.titulo) + "</h1>" +
      (!j.publicado ? '<div class="nota-areia" style="margin-top:12px">Prévia de um rascunho. As alunas ainda não veem esta edição.</div>' : "");
    if (j.tipo === "memoria" && Array.isArray(cont.pares) && cont.pares.length) return jogoMemoria(topo, cont.pares);
    if (j.tipo === "quiz" && Array.isArray(cont.perguntas) && cont.perguntas.length) return jogoQuiz(topo, cont.perguntas);
    app.innerHTML = topo + '<div class="card"><p class="suave">Esta edição ainda não está pronta.</p></div></main>' + abas("inicio");
  }

  function jogoMemoria(topo, pares) {
    function nova() {
      var cartas = [];
      pares.forEach(function (p, i) { cartas.push({ par: i, t: p.a }); cartas.push({ par: i, t: p.b }); });
      cartas = embaralhar(cartas);
      var abertas = [], achados = 0, ocupado = false;
      app.innerHTML = topo + '<p class="suave" style="margin-top:8px;font-size:14.5px">Um instante de atenção. Encontre os pares, no seu ritmo.</p>' +
        '<div class="mem-grade" id="mem-grade">' + cartas.map(function (c, k) {
          return '<button type="button" class="mem-carta" data-k="' + k + '" aria-label="Carta virada para baixo"><span class="mem-frente" aria-hidden="true">✿</span><span class="mem-verso">' + esc(c.t) + "</span></button>";
        }).join("") + "</div>" +
        '<p class="mem-cont" id="mem-cont" role="status">0 de ' + pares.length + " pares encontrados</p>" +
        '<div class="card mem-info" id="mem-info" hidden></div><div id="mem-fim"></div></main>' + abas("inicio");
      window.scrollTo(0, 0);
      var btns = app.querySelectorAll(".mem-carta");
      function virar(b, sim) {
        var c = cartas[Number(b.dataset.k)];
        b.classList.toggle("aberta", sim);
        b.setAttribute("aria-label", sim ? c.t : "Carta virada para baixo");
      }
      btns.forEach(function (b) {
        b.addEventListener("click", function () {
          if (ocupado || b.classList.contains("aberta") || b.classList.contains("achada")) return;
          virar(b, true); abertas.push(b);
          if (abertas.length < 2) return;
          ocupado = true;
          var a = abertas[0], c2 = abertas[1];
          var ca = cartas[Number(a.dataset.k)], cb = cartas[Number(c2.dataset.k)];
          if (ca.par === cb.par) {
            [a, c2].forEach(function (x) { x.classList.add("achada"); x.setAttribute("aria-label", cartas[Number(x.dataset.k)].t + ", par encontrado"); });
            achados++; abertas = []; ocupado = false;
            document.getElementById("mem-cont").textContent = achados + " de " + pares.length + (pares.length === 1 ? " par encontrado" : " pares encontrados");
            var info = document.getElementById("mem-info"), cur = pares[ca.par].c;
            if (cur) { info.hidden = false; info.innerHTML = '<div class="rotulo">Para a coleção de coisas que aprendemos</div><p class="lin" style="margin-top:6px">' + esc(cur) + "</p>"; }
            if (achados === pares.length) {
              document.getElementById("mem-fim").innerHTML = '<div class="card jg-fim"><div class="rotulo">Todos os pares</div><h2>Olha só quem lembrou!</h2>' +
                '<p class="suave" style="margin-top:6px">Obrigada pelo momento dedicado a você.</p>' +
                '<button type="button" class="btn" id="mem-de-novo">Jogar de novo</button></div>';
              document.getElementById("mem-de-novo").addEventListener("click", nova);
            }
          } else {
            setTimeout(function () { virar(a, false); virar(c2, false); abertas = []; ocupado = false; }, 1100);
          }
        });
      });
    }
    nova();
  }

  function jogoQuiz(topo, perguntas) {
    function nova() {
      var i = 0;
      var qs = perguntas.map(function (q) {
        var alts = embaralhar(q.alt.map(function (t, k) { return { t: t, certa: k === q.certa }; }));
        return { q: q.q, alts: alts, e: q.e };
      });
      function tela() {
        var q = qs[i], respondida = false;
        var pontos = qs.map(function (_, n) { return '<span class="qz-pt' + (n < i ? " feito" : n === i ? " atual" : "") + '"></span>'; }).join("");
        app.innerHTML = topo + '<div class="qz-cartao"><div class="qz-topo"><div class="rotulo">Pergunta ' + (i + 1) + " de " + qs.length + '</div><div class="qz-pts" aria-hidden="true">' + pontos + "</div></div>" +
          '<h2 class="qz-q">' + esc(q.q) + "</h2></div>" +
          '<div class="qz-alts" id="qz-alts">' + q.alts.map(function (a, k) {
            return '<button type="button" class="qz-alt" data-k="' + k + '"><span class="qz-l" aria-hidden="true">' + "ABCD".charAt(k) + '</span><span class="qz-tx"><span class="qz-t">' + esc(a.t) + '</span><span class="qz-m" aria-hidden="true"></span></span></button>';
          }).join("") + '</div><div id="qz-fb" role="status"></div></main>' + abas("inicio");
        window.scrollTo(0, 0);
        app.querySelectorAll(".qz-alt").forEach(function (b) {
          b.addEventListener("click", function () {
            if (respondida) return; respondida = true;
            var esc_ = q.alts[Number(b.dataset.k)];
            app.querySelectorAll(".qz-alt").forEach(function (o) {
              var al = q.alts[Number(o.dataset.k)];
              o.disabled = true;
              if (al.certa) { o.classList.add("certa"); o.querySelector(".qz-m").textContent = "Resposta certa"; }
              else if (o === b) { o.classList.add("outra"); o.querySelector(".qz-m").textContent = "Sua escolha"; }
            });
            var ult = i === qs.length - 1;
            document.getElementById("qz-fb").innerHTML = '<div class="card qz-fb"><div class="rotulo">' + (esc_.certa ? "Muito bem!" : "Uma nova descoberta!") + '</div><p class="lin" style="margin-top:6px">' + esc(q.e || "") + "</p></div>" +
              '<button type="button" class="btn" id="qz-prox">' + (ult ? "Concluir" : "Próxima descoberta") + "</button>";
            var p = document.getElementById("qz-prox"); p.focus();
            p.addEventListener("click", function () { if (ult) fim(); else { i++; tela(); } });
          });
        });
      }
      function fim() {
        app.innerHTML = topo + '<div class="card jg-fim" style="margin-top:18px"><div class="rotulo">Até o próximo jogo</div><h2>Obrigada por esse momento</h2>' +
          '<p class="suave" style="margin-top:6px">Mais algumas coisas para a coleção do que aprendemos.</p>' +
          '<button type="button" class="btn" id="qz-de-novo">Jogar de novo</button></div>' +
          '<a class="jg-antigos" href="#/jogos">Jogos anteriores ›</a></main>' + abas("inicio");
        document.getElementById("qz-de-novo").addEventListener("click", nova);
        window.scrollTo(0, 0);
      }
      tela();
    }
    nova();
  }

  /* ---------- intranet dos jogos (so administradora) ---------- */
  async function telaAdminJogos(user) {
    if (!admAcesso) { location.hash = "#/inicio"; return; }
    telaCarregando();
    var rr = await sb.from("jogos").select("id,tipo,titulo,tema,sexta,publicado,conteudo").order("sexta", { ascending: false });
    var lista = rr.data || [];
    var hoje = hojeISO();
    function proximaSexta() { var d = new Date(hoje + "T12:00:00"); var add = (5 - d.getDay() + 7) % 7; return isoMais(hoje, add); }
    app.innerHTML = '<main class="tela"><a class="voltar" href="#/perfil">‹ Perfil</a>' +
      '<div class="rotulo" style="margin-top:14px">Intranet</div><h1 class="titulo-pg">Jogos</h1>' +
      '<p class="suave" style="margin-top:6px;font-size:14.5px">Uma edição de cada jogo por semana. Só aparece para as alunas depois de marcada como publicada.</p>' +
      '<button type="button" class="btn" id="jg-nova" style="margin-top:12px">Nova edição</button>' +
      '<div id="jg-ed"></div><div id="jg-lista"></div></main>';
    var edEl = document.getElementById("jg-ed"), liEl = document.getElementById("jg-lista");

    function pintarLista() {
      liEl.innerHTML = lista.length ? lista.map(function (j) {
        var st = !j.publicado ? "Rascunho" : (j.sexta > hoje ? "Agendada" : "Publicada");
        return '<div class="card"><div class="rotulo">' + esc(datasLonga(j.sexta)) + " · " + st + "</div><h2>" + esc(JOGO_NOME[j.tipo]) + '</h2><p class="suave" style="margin-top:4px">' + esc(j.tema || "") + "</p>" +
          '<div class="med-botoes"><button type="button" class="chip" data-ed="' + j.id + '">Editar</button><a class="chip" href="#/jogos/' + j.id + '" style="text-decoration:none">Prévia</a></div></div>';
      }).join("") : '<div class="card"><p class="suave">Nenhuma edição ainda.</p></div>';
      liEl.querySelectorAll("[data-ed]").forEach(function (b) { b.addEventListener("click", function () { editar(lista.filter(function (x) { return String(x.id) === b.dataset.ed; })[0]); }); });
    }

    function campo(id, rot, val, ph, linhas) {
      return '<label for="' + id + '" class="pequeno suave" style="display:block;margin-top:10px">' + rot + "</label>" +
        (linhas ? '<textarea class="campo-obs" id="' + id + '" rows="' + linhas + '" placeholder="' + (ph || "") + '">' + esc(val || "") + "</textarea>"
          : '<input class="campo-lin" id="' + id + '" value="' + esc(val || "") + '" placeholder="' + (ph || "") + '" autocomplete="off">');
    }

    function editar(j) {
      var novo = !j;
      j = j || { tipo: "memoria", titulo: "", tema: "", sexta: proximaSexta(), publicado: false, conteudo: {} };
      function corpo(tipo, c) {
        var h = "";
        if (tipo === "memoria") {
          var ps = (c.pares || []).slice(); while (ps.length < 6) ps.push({});
          h += '<p class="suave pequeno" style="margin-top:10px">Seis pares. Cada carta pertence a um único par. A curiosidade aparece quando a aluna encontra o par.</p>';
          ps.slice(0, 6).forEach(function (p, k) {
            h += '<div class="jg-bloco"><div class="rotulo">Par ' + (k + 1) + "</div>" + campo("pa" + k, "Carta A", p.a, k ? "" : "Botticelli") + campo("pb" + k, "Carta B", p.b, k ? "" : "O Nascimento de Vênus") + campo("pc" + k, "Curiosidade (opcional, curta)", p.c, "", 2) + "</div>";
          });
        } else {
          var qs = (c.perguntas || []).slice(); while (qs.length < 5) qs.push({});
          h += '<p class="suave pequeno" style="margin-top:10px">Até cinco perguntas, no mínimo três completas. Quatro alternativas e uma resposta inequívoca.</p>';
          qs.slice(0, 5).forEach(function (q, k) {
            var alt = q.alt || [];
            h += '<div class="jg-bloco"><div class="rotulo">Pergunta ' + (k + 1) + "</div>" + campo("qq" + k, "Enunciado", q.q) +
              [0, 1, 2, 3].map(function (n) {
                return '<div class="jg-alt"><input type="radio" name="qc' + k + '" value="' + n + '" id="qr' + k + n + '"' + (q.certa === n ? " checked" : "") + ' aria-label="Marcar como correta">' +
                  '<input class="campo-lin" id="qa' + k + n + '" value="' + esc(alt[n] || "") + '" placeholder="Alternativa ' + (n + 1) + '" autocomplete="off"></div>';
              }).join("") + '<p class="suave pequeno" style="margin:4px 0 0">A bolinha marca a resposta correta.</p>' +
              campo("qe" + k, "Explicação (aparece mesmo se errar)", q.e, "", 2) + "</div>";
          });
        }
        return h;
      }
      edEl.innerHTML = '<div class="card" style="margin-top:14px"><div class="rotulo">' + (novo ? "Nova edição" : "Editar edição") + "</div>" +
        '<label for="jg-tipo" class="pequeno suave" style="display:block;margin-top:10px">Jogo</label>' +
        '<select class="campo-lin" id="jg-tipo"' + (novo ? "" : " disabled") + '><option value="memoria"' + (j.tipo === "memoria" ? " selected" : "") + '>Jogo de memória</option><option value="quiz"' + (j.tipo === "quiz" ? " selected" : "") + ">Perguntas e respostas</option></select>" +
        '<label for="jg-sexta" class="pequeno suave" style="display:block;margin-top:10px">Dia de entrada (sempre uma sexta-feira)</label><input class="campo-lin" type="date" id="jg-sexta" value="' + esc(j.sexta) + '">' +
        campo("jg-tema", "Tema da edição", j.tema, "Arte, livros e ideias") +
        '<div id="jg-corpo">' + corpo(j.tipo, j.conteudo || {}) + "</div>" +
        '<label style="display:flex;gap:8px;align-items:center;margin-top:14px"><input type="checkbox" id="jg-pub"' + (j.publicado ? " checked" : "") + '> Publicar (aparece na Home a partir do dia de entrada)</label>' +
        '<div class="med-botoes" style="margin-top:12px"><button type="button" class="btn" id="jg-salvar">Salvar</button><button type="button" class="chip" id="jg-cancelar">Fechar</button>' + (novo ? "" : '<button type="button" class="chip" id="jg-apagar">Apagar</button>') + '</div><p class="msg" id="jg-msg" role="status"></p></div>';
      edEl.scrollIntoView({ behavior: "smooth", block: "start" });
      var tipoSel = document.getElementById("jg-tipo");
      tipoSel.addEventListener("change", function () { document.getElementById("jg-corpo").innerHTML = corpo(tipoSel.value, {}); });
      document.getElementById("jg-cancelar").addEventListener("click", function () { edEl.innerHTML = ""; });
      function v(id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; }
      function aviso(t) { var m = document.getElementById("jg-msg"); m.className = "msg erro"; m.textContent = t; }
      document.getElementById("jg-salvar").addEventListener("click", async function () {
        var tipo = tipoSel.value, sexta = v("jg-sexta"), conteudo = {};
        if (!sexta || new Date(sexta + "T12:00:00").getDay() !== 5) return aviso("Escolha uma sexta-feira.");
        if (tipo === "memoria") {
          var pares = [], vistos = {};
          for (var k = 0; k < 6; k++) {
            var a = v("pa" + k), b = v("pb" + k), c = v("pc" + k);
            if (!a || !b) return aviso("Preencha as duas cartas dos seis pares.");
            if (vistos[a.toLowerCase()] || vistos[b.toLowerCase()] || a.toLowerCase() === b.toLowerCase()) return aviso("Há cartas repetidas. Cada carta pertence a um único par.");
            vistos[a.toLowerCase()] = vistos[b.toLowerCase()] = 1;
            var p = { a: a, b: b }; if (c) p.c = c; pares.push(p);
          }
          conteudo = { pares: pares };
        } else {
          var perguntas = [];
          for (var q = 0; q < 5; q++) {
            var enun = v("qq" + q), alts = [0, 1, 2, 3].map(function (n) { return v("qa" + q + n); });
            var marcada = document.querySelector('input[name="qc' + q + '"]:checked');
            if (!enun && alts.every(function (x) { return !x; })) continue;
            if (!enun || alts.some(function (x) { return !x; }) || !marcada) return aviso("A pergunta " + (q + 1) + " está incompleta: enunciado, quatro alternativas e a resposta certa.");
            perguntas.push({ q: enun, alt: alts, certa: Number(marcada.value), e: v("qe" + q) });
          }
          if (perguntas.length < 3) return aviso("Complete pelo menos três perguntas.");
          conteudo = { perguntas: perguntas };
        }
        var linha = { titulo: JOGO_NOME[tipo], tema: v("jg-tema") || null, sexta: sexta, publicado: document.getElementById("jg-pub").checked, conteudo: conteudo, atualizado_em: new Date().toISOString() };
        var res = novo ? await sb.from("jogos").insert(Object.assign({ tipo: tipo }, linha)) : await sb.from("jogos").update(linha).eq("id", j.id);
        if (res.error) return aviso(/duplicate|unique/i.test(res.error.message || "") ? "Já existe uma edição deste jogo para esse dia." : "Não consegui salvar agora. Tente de novo.");
        telaAdminJogos(user);
      });
      var ap = document.getElementById("jg-apagar");
      if (ap) ap.addEventListener("click", async function () {
        if (!confirm("Apagar esta edição? Isso não pode ser desfeito.")) return;
        var res = await sb.from("jogos").delete().eq("id", j.id);
        if (res.error) return aviso("Não consegui apagar agora.");
        telaAdminJogos(user);
      });
    }
    document.getElementById("jg-nova").addEventListener("click", function () { editar(null); });
    pintarLista();
  }

  /* ---------- sessao e rotas ---------- */
  var usuario = null;

  async function sair() {
    try { sessionStorage.setItem("myndra_saiu", "1"); } catch (e) {}
    await sb.auth.signOut();
  }

  function rota() {
    return (location.hash.replace(/^#\//, "") || "inicio").split("?")[0];
  }

  async function desenhar() {
    document.body.classList.remove("home-bg", "adm-larga");
    if (!usuario) return telaLogin();
    var recuperando = false;
    try { recuperando = sessionStorage.getItem("myndra_recuperar") === "1"; if (recuperando) sessionStorage.removeItem("myndra_recuperar"); } catch (e) {}
    if (recuperando) { location.hash = "#/perfil"; return telaPerfil(usuario, { recuperar: true }); }
    if (!inicialNome) {
      try { var rn = await sb.from("perfis").select("nome").eq("id", usuario.id).maybeSingle(); var nn = rn.data && rn.data.nome ? rn.data.nome : (usuario.email || ""); inicialNome = nn.trim().charAt(0).toUpperCase(); } catch (e) {}
    }
    await verBody(usuario);
    var r = rota();
    if (/^body(\/|$)/.test(r) && !bodyAberto) return telaBodyFechado();
    if (r === "escolher") return telaEscolherFlow(usuario);
    if (r === "admin/rituais") return telaAdminRituais(usuario);
    if (r === "admin/jogos") return telaAdminJogos(usuario);
    if (r === "jogos") return telaJogos(usuario);
    var mj = r.match(/^jogos\/(\d+)$/);
    if (mj) return telaJogo(usuario, Number(mj[1]));
    if (r === "ritual") return telaRitual(usuario);
    if (r === "flow") return telaFlow(usuario);
    if (r === "proximo") return telaProximo(usuario);
    var mm = r.match(/^flow\/m\/([1-6])(?:\/semana\/([1-7]))?$/);
    if (mm) return mm[2] ? telaFlowSemana(usuario, Number(mm[2]), Number(mm[1])) : telaFlow(usuario, Number(mm[1]));
    if (/^flow\/semana\/[1-7]$/.test(r)) return telaFlowSemana(usuario, Number(r.split("/")[2]));
    if (r === "body/sintomas") return telaSintomas(usuario);
    if (r === "body/todas") return telaTodas(usuario);
    if (r === "body/habitos") return telaHabitos(usuario);
    if (r === "body/anotacoes") return telaAnotacoes(usuario);
    if (r === "body/ciclo") return telaCiclo(usuario);
    if (r === "body/medicamentos") return telaMedicamentos(usuario);
    if (r === "body/historico") return telaHistorico(usuario);
    if (r === "body/resumo") return telaResumo(usuario);
    if (r === "body/guia") return telaGuia(usuario);
    if (r === "life-bloom") return telaEntreNos(usuario);
    if (r === "suporte") return telaSuporte(usuario);
    if (r === "aprovar") return telaAprovar();
    if (r === "body") return telaBody(usuario);
    if (r === "perfil") return telaPerfil(usuario);
    return telaInicio(usuario);
  }

  async function iniciar() {
    telaCarregando();
    var s = await sb.auth.getSession();
    usuario = s.data.session ? s.data.session.user : null;
    // limpa os dados do link magico da barra de endereco
    if (location.hash && /access_token|error_description/.test(location.hash)) {
      history.replaceState(null, "", location.pathname);
    }
    desenhar();

    sb.auth.onAuthStateChange(function (evento, sessao) {
      var novo = sessao ? sessao.user : null;
      var mudou = (novo && novo.id) !== (usuario && usuario.id);
      usuario = novo;
      if (mudou) desenhar();
    });
    document.addEventListener("click", function (e) {
      var seta = e.target.closest && e.target.closest(".lab-seta");
      if (!seta) return;
      var lista = seta.closest(".rit-lab").querySelector(".lab-lista");
      lista.scrollBy({ left: Number(seta.dataset.dir) * lista.clientWidth, behavior: "smooth" });
    });
    document.addEventListener("scroll", function (e) {
      var l = e.target;
      if (!l || !l.classList || !l.classList.contains("lab-lista")) return;
      var n = Math.round(l.scrollLeft / Math.max(1, l.clientWidth));
      var pts = l.closest(".rit-lab").querySelectorAll(".lab-pt");
      for (var q = 0; q < pts.length; q++) pts[q].classList.toggle("on", q === n);
    }, true);
    window.addEventListener("hashchange", desenhar);
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      var jaTinha = !!navigator.serviceWorker.controller, haVersaoNova = false;
      navigator.serviceWorker.register("sw.js").then(function (reg) {
        // quem deixa o app aberto no celular tambem precisa receber a versao nova
        document.addEventListener("visibilitychange", function () { if (!document.hidden) reg.update().catch(function () {}); });
      }).catch(function () {});
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        if (jaTinha) {
          haVersaoNova = true;
          // atualiza na hora, a menos que ela esteja escrevendo (nesse caso, na proxima troca de tela)
          var el = document.activeElement, tag = el && el.tagName ? el.tagName.toLowerCase() : "";
          var escrevendo = (tag === "textarea" || tag === "input") && el.value;
          if (!escrevendo) location.reload();
        }
        jaTinha = true;
      });
      // recarrega so na troca de tela, para nao perder o que ela esta escrevendo
      window.addEventListener("hashchange", function () { if (haVersaoNova) location.reload(); });
    });
  }

  iniciar();
})();
