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
      cabecalhoMarca() +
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
      '<div class="card" id="cartao-senha"></div>' +
      '<div class="card"><div class="rotulo">Privacidade</div><h2>Seus dados são seus</h2>' +
      '<p class="suave" style="margin-top:6px">O que você escreve e o que registra no Life Body só você vê. Em breve você poderá escolher, de forma anônima e sempre começando desligado, se quer ajudar a Myndra a entender melhor como o app é usado.</p></div>' +
      '<button class="sair" id="sair">Sair da conta</button></main>' + abas("perfil");
    document.getElementById("sair").addEventListener("click", sair);

    (async function () {
      try {
        var rp = await sb.from("perfis").select("nome").eq("id", user.id).maybeSingle();
        var nome = rp.data && rp.data.nome ? rp.data.nome : "";
        var cv = document.getElementById("cartao-voce");
        if (cv && nome) cv.innerHTML = '<div class="rotulo">Você</div><h2>' + esc(nome) + '</h2><p class="suave" style="margin-top:4px">' + esc(user.email || "") + "</p>";
        var ra = await sb.from("acessos_flow").select("macrofase_id,inicio_em").eq("status", "ativo").order("inicio_em", { ascending: true }).limit(1).maybeSingle();
        var cf = document.getElementById("cartao-foco");
        if (cf && ra.data) {
          var f = FOCOS.filter(function (x) { return x.id === ra.data.macrofase_id; })[0];
          var quando = new Date(dataLocalISO(ra.data.inicio_em) + "T12:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
          if (f) { cf.innerHTML = '<div class="rotulo">Seu foco</div><h2>' + esc(f.nome) + '</h2><p class="suave" style="margin-top:4px">Você começou em ' + esc(quando) + ". Seis semanas, uma de cada vez.</p>"; cf.hidden = false; }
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
    body: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>',
    perfil: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>'
  };

  function icone(nome) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONES[nome] + "</svg>";
  }

  function abas(atual) {
    var itens = [
      ["inicio", "Início"],
      ["flow", "Life Flow"],
      ["body", "Life Body"]
    ];
    return (
      '<nav class="abas" aria-label="Navegação">' +
      itens.map(function (i) {
        return '<a href="#/' + i[0] + '"' + (i[0] === atual ? ' aria-current="page"' : "") + '><span class="ic" aria-hidden="true">' + icone(i[0]) + "</span>" + i[1] + "</a>";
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

  /* ---------- dados ---------- */
  async function carregarInicio(user) {
    var out = { perfil: null, acesso: null, ritual: null, passo: null, diasComRegistro: 0, humor: null, semana: 1, diaDaSemana: 1 };

    var rp = await sb.from("perfis").select("nome,visibilidade").eq("id", user.id).maybeSingle();
    out.perfil = rp.data;

    var ra = await sb.from("acessos_flow").select("macrofase_id,tipo,inicio_em").eq("status", "ativo").order("inicio_em", { ascending: true }).limit(1).maybeSingle();
    out.acesso = ra.data;

    var hoje = hojeISO();
    var rh = await sb.from("corpo_registros").select("dia_nivel").eq("data", hoje).maybeSingle();
    out.humor = rh.data ? rh.data.dia_nivel : null;

    if (!out.acesso) return out;

    var inicio = dataLocalISO(out.acesso.inicio_em);
    var dias = Math.max(0, diasEntre(inicio, hoje));
    out.semana = Math.floor(dias / 7) + 1;
    out.diaDaSemana = (dias % 7) + 1;

    // Ritual da semana: n-esima semana da macrofase
    var rr = await sb.from("rituals_semanas")
      .select("numero,microfase,palavra_tema,frase")
      .eq("macrofase_id", out.acesso.macrofase_id)
      .order("numero", { ascending: true })
      .limit(out.semana);
    if (rr.data && rr.data.length) out.ritual = rr.data[rr.data.length - 1];

    if (out.ritual) {
      var rt = await sb.from("flow_tarefas").select("titulo,tipo").eq("semana_numero", out.ritual.numero).eq("dia", out.diaDaSemana).maybeSingle();
      out.passo = rt.data;
      var rd = await sb.rpc("dias_com_registro", { p_semana: out.ritual.numero });
      out.diasComRegistro = rd.data || 0;
    }
    return out;
  }

  /* ---------- Life Flow (linha do tempo das semanas) ---------- */
  async function telaFlow(user) {
    telaCarregando();
    var ra = await sb.from("acessos_flow").select("macrofase_id,inicio_em").eq("status", "ativo").order("inicio_em", { ascending: true }).limit(1).maybeSingle();
    if (!ra.data) { location.hash = "#/escolher"; return; }
    var foco = FOCOS.filter(function (f) { return f.id === ra.data.macrofase_id; })[0] || FOCOS[0];
    var dias = Math.max(0, diasEntre(dataLocalISO(ra.data.inicio_em), hojeISO()));
    var semana = Math.floor(dias / 7) + 1;
    var registros = 0;
    if (semana <= 6) {
      var rr = await sb.from("rituals_semanas").select("numero").eq("macrofase_id", ra.data.macrofase_id).order("numero", { ascending: true }).limit(semana);
      var atual = rr.data && rr.data.length ? rr.data[rr.data.length - 1] : null;
      if (atual) { var rd = await sb.rpc("dias_com_registro", { p_semana: atual.numero }); registros = rd.data || 0; }
    }
    var certo = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';
    var itens = foco.semanas.map(function (palavra, i) {
      var n = i + 1;
      var estado = n < semana ? "feita" : (n === semana ? "atual" : "futura");
      var sub = estado === "atual" ? (registros === 1 ? "1 dia com registro" : registros + " dias com registro")
        : estado === "feita" ? "Semana concluída"
        : (n === semana + 1 ? "Chega no domingo, às 18:08" : "Em breve");
      var rot = estado === "atual" ? "Esta semana · Semana " + n : "Semana " + n;
      var miolo = '<span class="lt-txt"><span class="lt-rot">' + esc(rot) + '</span><span class="lt-nome">' + esc(palavra) + '</span><span class="lt-sub">' + esc(sub) + "</span></span>" +
        (estado === "atual" ? '<span class="lt-seta" aria-hidden="true">›</span>' : "");
      return '<div class="lt-item"><span class="lt-no ' + estado + '">' + (estado === "feita" ? certo : "") + "</span>" +
        (estado === "atual" ? '<a class="lt-cartao ' + estado + '" href="#/ritual">' + miolo + "</a>" : '<div class="lt-cartao ' + estado + '">' + miolo + "</div>") + "</div>";
    }).join("");
    var reflexao = '<div class="lt-item"><span class="lt-no reflexao"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path></svg></span>' +
      '<div class="lt-cartao futura"><span class="lt-txt"><span class="lt-rot">Semana de reflexão</span><span class="lt-nome">Olhar para trás</span><span class="lt-sub">Fecha o seu Life Flow</span></span></div></div>';
    app.innerHTML =
      '<main class="tela">' + cabecalhoMarca() +
      '<div class="rotulo" style="margin-top:22px">Seu primeiro Life Flow</div>' +
      '<h1 class="titulo-pg">' + esc(foco.nome) + "</h1>" +
      '<p class="suave" style="margin-top:8px;font-size:14.5px">Seis semanas, uma de cada vez, e uma semana final para olhar para trás. Com acesso a tudo.</p>' +
      '<div class="linha-tempo">' + itens + reflexao + "</div>" +
      '<div class="nota-areia">Quando as seis semanas terminarem, você decide se o Myndra365 é para você. O que você viveu fica guardado.</div>' +
      '<p class="bordao">Todas estamos em movimento, cada uma na sua semana.</p></main>' + abas("flow");
    window.scrollTo(0, 0);
  }

  /* ---------- Life Body: categorias de cuidado ---------- */
  var CATEGORIAS = [
    [1, "Temperatura corporal", false, ["Ondas de calor", "Suor noturno", "Calafrios", "Sensação de frio"]],
    [2, "Sono", false, ["Dificuldade para dormir", "Acordei de madrugada", "Sono leve", "Dormi bem", "Acordei cansada"]],
    [3, "Humor e emoções", false, ["Irritação", "Ansiedade", "Tristeza", "Choro fácil", "Calma", "Alegria"]],
    [4, "Memória e cognição", false, ["Esquecimentos", "Névoa mental", "Dificuldade de foco", "Mente clara"]],
    [5, "Energia e disposição", false, ["Cansaço", "Disposição", "Desânimo", "Vontade de me mexer"]],
    [6, "Dores e desconfortos", false, ["Dor de cabeça", "Dor nas articulações", "Dor muscular", "Dor nas costas", "Inchaço", "Sensibilidade nos seios"]],
    [7, "Digestão e intestino", false, ["Estufamento", "Prisão de ventre", "Intestino solto", "Azia", "Digestão tranquila"]],
    [8, "Peso e apetite", false, ["Mais fome", "Menos fome", "Vontade de doce", "Retenção de líquido"]],
    [9, "Saúde íntima", true, ["Ressecamento", "Desconforto", "Coceira", "Corrimento diferente"]],
    [10, "Saúde urinária", true, ["Urgência", "Vontade frequente", "Escape de urina", "Ardência"]],
    [11, "Sexualidade", true, ["Desejo baixo", "Desejo alto", "Desconforto na relação", "Sem novidades"]],
    [12, "Pele e cabelos", false, ["Pele ressecada", "Pele oleosa", "Queda de cabelo", "Cabelo ressecado", "Unhas fracas"]]
  ];
  var MENSTRUACAO = [["nao_menstruei", "Não menstruei"], ["comecou", "Começou hoje"], ["continua", "Continua"], ["terminou", "Terminou"], ["escape", "Escape"], ["outro_sangramento", "Outro sangramento"]];

  /* ---------- Life Body: ciclo (registrado e previsto) ---------- */
  function fmtCurta(iso) {
    var m = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
    var p = iso.split("-"); return Number(p[2]) + " " + m[Number(p[1]) - 1];
  }
  function somaDias(iso, n) {
    var d = new Date(new Date(iso + "T12:00:00").getTime() + n * 86400000);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function cicloResumo(inicios, hoje) {
    // inicios: datas ISO ordenadas; ignora inícios a menos de 10 dias do anterior
    var ini = [];
    inicios.forEach(function (d) { if (!ini.length || diasEntre(ini[ini.length - 1], d) >= 10) ini.push(d); });
    var duracoes = [];
    for (var i = 1; i < ini.length; i++) duracoes.push(diasEntre(ini[i - 1], ini[i]));
    var out = { inicios: ini, duracoes: duracoes, ultimo: ini.length ? ini[ini.length - 1] : null };
    if (out.ultimo) out.dia = diasEntre(out.ultimo, hoje) + 1;
    if (duracoes.length >= 2) {
      var rec = duracoes.slice(-6);
      var media = Math.round(rec.reduce(function (a, b) { return a + b; }, 0) / rec.length);
      out.media = media; out.min = Math.min.apply(null, rec); out.max = Math.max.apply(null, rec);
      out.prevDe = somaDias(out.ultimo, out.min); out.prevAte = somaDias(out.ultimo, out.max);
      out.prevMedia = somaDias(out.ultimo, media);
    }
    return out;
  }

  /* ---------- Life Body (humor dos últimos dias) ---------- */
  async function telaBody(user) {
    telaCarregando();
    var rr = await sb.from("corpo_registros").select("data,dia_nivel").eq("perfil_id", user.id).order("data", { ascending: false }).limit(30);
    var mapa = {};
    (rr.data || []).forEach(function (x) { mapa[x.data] = x.dia_nivel; });
    var hoje = hojeISO();
    var letras = ["D", "S", "T", "Q", "Q", "S", "S"];
    var faixa = "";
    var total = 0;
    for (var i = 13; i >= 0; i--) {
      var d = new Date(new Date(hoje + "T12:00:00").getTime() - i * 86400000);
      var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      var nivel = mapa[iso];
      if (nivel) total++;
      var h = nivel ? HUMORES[Number(nivel) - 1] : null;
      faixa += '<div class="dia14' + (i === 0 ? " hoje" : "") + '"><span class="dia14-l">' + letras[d.getDay()] + '</span><span class="dia14-c' + (h ? " tem" : "") + '"' + (h ? ' aria-label="' + esc(h[2]) + '"' : "") + ">" + (h ? rosto(h[1]) : "") + "</span></div>";
    }
    var atual = mapa[hoje] != null ? String(mapa[hoje]) : null;
    var rhj = await sb.from("corpo_registros").select("id,menstruacao,observacao").eq("perfil_id", user.id).eq("data", hoje).maybeSingle();
    var regHoje = rhj.data || null;
    var marcados = {};
    if (regHoje) {
      var rc = await sb.from("corpo_registro_categorias").select("categoria_id,sintomas").eq("registro_id", regHoje.id);
      (rc.data || []).forEach(function (c) { marcados[c.categoria_id] = c.sintomas || []; });
    }
    var catHtml = CATEGORIAS.map(function (c) {
      var sel = marcados[c[0]] || [];
      return '<details class="cat"' + (sel.length ? " open" : "") + ' data-cat="' + c[0] + '"><summary><span>' + esc(c[1]) + (c[2] ? ' <em class="intima">íntima</em>' : "") + '</span><span class="cat-n">' + (sel.length ? sel.length : "") + "</span></summary>" +
        '<div class="chips">' + c[3].map(function (sx) {
          return '<button type="button" class="chip" aria-pressed="' + (sel.indexOf(sx) >= 0) + '" data-sx="' + esc(sx) + '">' + esc(sx) + "</button>";
        }).join("") + "</div></details>";
    }).join("");
    var rci = await sb.from("corpo_registros").select("data").eq("perfil_id", user.id).eq("menstruacao", "comecou").order("data", { ascending: true }).limit(60);
    var ciclo = cicloResumo((rci.data || []).map(function (x) { return x.data; }), hoje);
    var cicloHtml;
    if (!ciclo.ultimo) {
      cicloHtml = '<p class="suave" style="font-size:14px;margin-top:6px">Quando marcar "Começou hoje", o seu ciclo começa a aparecer aqui. Se quiser, registre também o início da última menstruação.</p>';
    } else {
      cicloHtml = '<div class="ciclo-grade"><div><span class="ciclo-n">' + ciclo.dia + '</span><span class="ciclo-l">dia do ciclo</span></div>' +
        '<div><span class="ciclo-n">' + (ciclo.media ? ciclo.media : "–") + '</span><span class="ciclo-l">dias, em média</span></div></div>' +
        '<p class="lin-c"><strong>Último início</strong> ' + fmtCurta(ciclo.ultimo) + "</p>" +
        (ciclo.prevDe
          ? '<p class="lin-c"><strong>Previsto</strong> entre ' + fmtCurta(ciclo.prevDe) + " e " + fmtCurta(ciclo.prevAte) + "</p>" +
            (ciclo.max - ciclo.min >= 7 ? '<p class="suave" style="font-size:12.5px;margin-top:4px">Seus ciclos têm variado bastante, e isso faz parte de várias fases. A previsão é só uma estimativa.</p>' : "")
          : '<p class="suave" style="font-size:12.5px;margin-top:6px">Com mais dois inícios registrados, o app mostra uma previsão.</p>') +
        (ciclo.duracoes.length ? '<p class="suave" style="font-size:12.5px;margin-top:8px">Últimos ciclos: ' + ciclo.duracoes.slice(-4).reverse().join(", ") + " dias</p>" : "");
    }
    cicloHtml += '<div class="ciclo-retro"><label for="ini-data">Registrar um início em outra data</label><div class="ciclo-linha"><input type="date" id="ini-data" max="' + hoje + '"><button type="button" class="chip" id="ini-ok">Guardar</button></div><p id="ini-msg" class="humor-ok" role="status"></p></div>' +
      '<p class="suave" style="font-size:12px;margin-top:10px">A previsão não é método contraceptivo nem diagnóstico.</p>';
    var mensHtml = MENSTRUACAO.map(function (m) {
      return '<button type="button" class="chip" aria-pressed="' + (regHoje && regHoje.menstruacao === m[0]) + '" data-m="' + m[0] + '">' + m[1] + "</button>";
    }).join("");
    app.innerHTML =
      '<main class="tela">' + cabecalhoMarca() +
      '<div class="rotulo" style="margin-top:22px">Life Body</div>' +
      '<h1 class="titulo-pg">Seu corpo, no seu ritmo</h1>' +
      '<p class="suave" style="margin-top:8px;font-size:14.5px">Um espaço para observar como você está chegando, dia após dia. Só você vê.</p>' +
      '<div class="card"><div class="rotulo">Como você está chegando hoje</div>' +
      '<div class="humor" role="group" aria-label="Como você está chegando hoje">' +
      HUMORES.map(function (h) {
        return '<button type="button" data-n="' + h[0] + '" aria-pressed="' + (atual === h[0]) + '" aria-label="' + h[2] + '"><span class="em">' + rosto(h[1]) + '</span><span class="hl">' + h[2] + "</span></button>";
      }).join("") +
      '</div><p id="humor-ok" class="humor-ok" role="status"></p></div>' +
      '<div class="card"><div class="rotulo">Seus últimos 14 dias</div>' +
      '<div class="faixa14">' + faixa + "</div>" +
      '<p class="suave" style="margin-top:12px;font-size:12.5px">' + total + (total === 1 ? " dia com registro" : " dias com registro") + ". Só você vê.</p></div>" +
      '<div class="card"><div class="rotulo">O que você sentiu hoje</div>' +
      '<p class="suave" style="font-size:13.5px;margin:4px 0 10px">Abra só o que fizer sentido hoje. Nada é obrigatório.</p>' + catHtml + "</div>" +
      '<div class="card"><div class="rotulo">Menstruação</div><div class="chips" id="mens">' + mensHtml + "</div></div>" +
      '<div class="card"><div class="rotulo">Seu ciclo</div>' + cicloHtml + "</div>" +
      '<div class="card"><div class="rotulo">Quer anotar algo?</div><textarea id="obs" class="campo-obs" rows="3" placeholder="Um detalhe, uma percepção, uma pergunta para a consulta">' + esc(regHoje && regHoje.observacao || "") + "</textarea>" +
      '<button type="button" class="btn" id="salvar-corpo" style="margin-top:12px">Guardar o meu dia</button><p id="corpo-ok" class="humor-ok" role="status"></p></div>' +
      '<p class="nota-areia">O Life Body é só seu: nada daqui é compartilhado ou entra em painel. O Life Body acompanha, não diagnostica. Se algo preocupar, converse com quem cuida da sua saúde. <a href="#/perfil" class="link-lav">Ver privacidade</a></p>' +
      '<p class="bordao">Observar já é cuidar.</p></main>' + abas("body");
    app.querySelectorAll(".chip").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.dataset.m) { app.querySelectorAll("#mens .chip").forEach(function (o) { o.setAttribute("aria-pressed", o === b && b.getAttribute("aria-pressed") !== "true" ? "true" : "false"); }); return; }
        b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
        var det = b.closest("details"); var n = det.querySelectorAll('.chip[aria-pressed="true"]').length;
        det.querySelector(".cat-n").textContent = n || "";
      });
    });
    document.getElementById("ini-ok").addEventListener("click", async function () {
      var v = document.getElementById("ini-data").value; var m = document.getElementById("ini-msg");
      if (!v || v > hoje) { m.textContent = "Escolha uma data até hoje."; return; }
      var r = await sb.from("corpo_registros").upsert({ perfil_id: user.id, data: v, menstruacao: "comecou", atualizado_em: new Date().toISOString() }, { onConflict: "perfil_id,data" });
      if (r.error) { m.textContent = "Não consegui guardar agora. Tente de novo."; return; }
      telaBody(user);
    });
    document.getElementById("salvar-corpo").addEventListener("click", async function () {
      var ok = document.getElementById("corpo-ok");
      var mb = app.querySelector('#mens .chip[aria-pressed="true"]');
      var linha = { perfil_id: user.id, data: hojeISO(), menstruacao: mb ? mb.dataset.m : null, observacao: document.getElementById("obs").value.trim() || null, atualizado_em: new Date().toISOString() };
      var r = await sb.from("corpo_registros").upsert(linha, { onConflict: "perfil_id,data" }).select("id").single();
      if (r.error) { ok.textContent = "Não consegui guardar agora. Tente de novo."; return; }
      var rid = r.data.id;
      await sb.from("corpo_registro_categorias").delete().eq("registro_id", rid);
      var linhas = [];
      app.querySelectorAll("details.cat").forEach(function (d) {
        var sx = Array.prototype.map.call(d.querySelectorAll('.chip[aria-pressed="true"]'), function (c) { return c.dataset.sx; });
        if (sx.length) linhas.push({ registro_id: rid, categoria_id: Number(d.dataset.cat), sintomas: sx });
      });
      if (linhas.length) { var r2 = await sb.from("corpo_registro_categorias").insert(linhas); if (r2.error) { ok.textContent = "Não consegui guardar agora. Tente de novo."; return; } }
      ok.textContent = "Guardado. Obrigada por observar o seu dia.";
    });
    app.querySelectorAll(".humor button").forEach(function (b) {
      b.addEventListener("click", async function () {
        var ok = document.getElementById("humor-ok");
        var r = await sb.from("corpo_registros").upsert({ perfil_id: user.id, data: hojeISO(), dia_nivel: Number(b.dataset.n) }, { onConflict: "perfil_id,data" });
        if (r.error) { ok.textContent = "Não consegui guardar agora. Tente de novo."; return; }
        telaBody(user);
      });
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
    var ra = await sb.from("acessos_flow").select("macrofase_id,inicio_em").eq("status", "ativo").order("inicio_em", { ascending: true }).limit(1).maybeSingle();
    if (!ra.data) { location.hash = "#/escolher"; return; }
    var dias = Math.max(0, diasEntre(dataLocalISO(ra.data.inicio_em), hojeISO()));
    var semana = Math.floor(dias / 7) + 1;
    var rr = await sb.from("rituals_semanas").select("*").eq("macrofase_id", ra.data.macrofase_id).order("numero", { ascending: true }).limit(semana);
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

    app.innerHTML =
      '<main class="tela"><a class="voltar" href="#/inicio">‹ Início</a>' +
      '<div class="card"><div class="rotulo">Life Ritual · Semana ' + esc(semana) + "</div>" +
      (r.microfase ? '<div class="ritual-fase">' + esc(r.microfase) + "</div>" : "") +
      '<div class="ritual-tema">' + esc(r.palavra_tema) + "</div>" +
      '<p class="ritual-frase">' + esc(r.frase) + "</p>" +
      (r.editorial_curto ? '<p class="suave" style="margin-top:14px">' + esc(r.editorial_curto) + "</p>" : "") + "</div>" +
      secao("Por que importa", r.por_que_importa ? '<p class="lin">' + esc(r.por_que_importa) + "</p>" : "", true) +
      secao("O Move da semana", move, true) +
      secao("Reflexão", linhasRotuladas(r.reflexao), false) +
      secao("Plano da semana", linhasRotuladas(r.plano), false) +
      secao("Métrica", r.metrica ? '<p class="lin">' + esc(r.metrica) + "</p>" : "", false) +
      secao("Curadoria", linhasRotuladas(r.curadoria), false) +
      '<div class="rotulo" style="margin:26px 0 0">Life Flow</div><h2 class="titulo-sec">Os seus 7 dias</h2><p class="suave" style="margin-top:4px">Sem pressa. Faça cada passo no dia que preferir: o que ficar para depois continua com você.</p>' + listaDias +
      (r.encerramento ? '<p class="encerra">' + esc(r.encerramento) + "</p>" : "") +
      "</main>" + abas("inicio");
    window.scrollTo(0, 0);
  }

  /* ---------- Escolha do Flow gratuito ---------- */
  // Palavras-tema das 6 primeiras semanas de cada foco (mesmo conteudo dos Rituals).
  var FOCOS = [
    { id: 1, nome: "Fundamento Interno", semanas: ["Presença", "Coerência", "Padrão", "Gentileza", "Nomeação", "Pausa"] },
    { id: 2, nome: "Mente Organizada", semanas: ["Prioridade", "Conclusão", "Decisão", "Ordem", "Sistema", "Revisão"] },
    { id: 3, nome: "Corpo e Energia", semanas: ["Presença", "Prazer", "Descanso", "Prevenção", "Nutrientes", "Atenção"] },
    { id: 4, nome: "Conexão Ampliada", semanas: ["Silêncio", "Intuição", "Sentido", "Prática", "Cotidiano", "Legado"] },
    { id: 5, nome: "Expressão e Realização", semanas: ["Presença", "Coragem", "Talento", "Visibilidade", "Alinhamento", "Origem"] },
    { id: 6, nome: "Afetos Conscientes", semanas: ["Origem", "Papel", "Verdade", "Liberdade", "Integração", "Apoio"] }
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
        '<span class="foco-sem">' + esc(f.semanas.join(" · ")) + "</span>" +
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
      '<h1 class="saudacao" style="font-size:28px">Escolha o foco das suas 6 primeiras semanas.</h1>' +
      '<p class="suave saudacao-sub">É a sua escolha gratuita, com acesso a tudo: Ritual, Flow e Life Body. Você escolhe uma vez, e depois acompanhamos o seu movimento, uma semana de cada vez.</p>' +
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
          '<p class="suave" style="margin-top:8px">Você começa hoje as suas 6 primeiras semanas neste foco. Essa escolha gratuita é única, então vale respirar antes de confirmar.</p>' +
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

  function convidarSenha() {
    var dispensado = false;
    try { dispensado = localStorage.getItem("myndra_convite_senha") === "0"; } catch (e) {}
    if (usaSenha() || dispensado) return "";
    return '<div class="card"><div class="rotulo">Entre mais rápido</div><h2>Crie uma senha</h2>' +
      '<p class="suave" style="margin-top:6px">Assim você não precisa pedir um código toda vez.</p>' +
      '<a class="btn" href="#/perfil" style="display:block;text-align:center;text-decoration:none">Criar senha</a>' +
      '<button class="sair" type="button" id="dispensa-senha" style="margin-top:12px">Agora não</button></div>';
  }

  /* ---------- Inicio ---------- */
  async function telaInicio(user) {
    telaCarregando();
    var d = await carregarInicio(user);
    var primeiroNome = d.perfil && d.perfil.nome ? d.perfil.nome.split(" ")[0] : "";
    if (!primeiroNome) { return telaNome(user); }

    var humores = HUMORES;

    var cartaoRitual = "";
    if (!d.acesso) {
      cartaoRitual =
        '<div class="card"><div class="rotulo">Life Ritual</div><h2>Seu Ritual começa quando você escolher seu Flow</h2>' +
        '<p class="suave" style="margin-top:8px">Escolha o foco das suas 6 primeiras semanas, com acesso a tudo.</p>' +
        '<a class="btn" href="#/escolher" style="display:block;text-align:center;text-decoration:none">Escolher meu Flow</a></div>';
    } else if (d.ritual) {
      cartaoRitual =
        '<div class="card card-ritual"><div class="rotulo">Life Ritual · Semana ' + esc(d.semana) + "</div>" +
        (d.ritual.microfase ? '<div class="ritual-fase">' + esc(d.ritual.microfase) + "</div>" : "") +
        '<div class="ritual-tema">' + esc(d.ritual.palavra_tema) + "</div>" +
        '<p class="ritual-frase">' + esc(d.ritual.frase) + "</p>" +
        '<a class="btn" href="#/ritual" style="display:block;text-align:center;text-decoration:none">Abrir o Ritual desta semana</a></div>';
    }

    var cartaoPasso = "";
    if (d.acesso) {
      var pontos = "";
      var letras = ["D", "S", "T", "Q", "Q", "S", "S"];
      var base = d.acesso && d.acesso.inicio_em ? new Date(dataLocalISO(d.acesso.inicio_em) + "T12:00:00") : new Date();
      for (var i = 1; i <= 7; i++) {
        var dt = new Date(base.getTime() + (i - 1) * 86400000);
        pontos += '<span class="' + (i === d.diaDaSemana ? "hoje" : (i < d.diaDaSemana ? "passou" : "")) + '">' + letras[dt.getDay()] + "</span>";
      }
      cartaoPasso =
        '<div class="card"><div class="rotulo">Seu passo de hoje</div>' +
        '<div class="passo"><div class="dia">' + esc(["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"][new Date().getDay()]) + "</div><div>" +
        (d.passo
          ? "<h3>" + esc(d.passo.titulo) + "</h3>"
          : '<h3>Hoje, observe o seu dia</h3><p class="suave" style="margin-top:4px">As tarefas desta semana estão sendo preparadas.</p>') +
        "</div></div>" +
        '<div class="semana" aria-label="Dias da sua semana">' + pontos + '</div><p class="suave" style="margin-top:10px;font-size:12px">' + esc(d.diasComRegistro) + " de 7 dias com registro</p></div>";
    }

    app.innerHTML =
      '<main class="tela">' + topoInicio(primeiroNome) +
      '<div class="data-hoje">' + esc(dataPorExtenso()) + "</div>" +
      '<h1 class="saudacao">' + esc(saudacaoDoHorario()) + (primeiroNome ? ", " + esc(primeiroNome) : "") + ".</h1>" +
      cartaoRitual + cartaoPasso +
      '<div class="card"><div class="rotulo">Como você está chegando hoje</div>' +
      '<p class="suave">Observe e escolha o que mais combina.</p>' +
      '<div class="humor" role="group" aria-label="Como você está chegando hoje">' +
      humores.map(function (h) {
        return '<button type="button" data-n="' + h[0] + '" aria-pressed="' + (String(d.humor) === h[0]) + '" aria-label="' + h[2] + '"><span class="em">' + rosto(h[1]) + '</span><span class="hl">' + h[2] + "</span></button>";
      }).join("") +
      '</div><p id="humor-ok" class="humor-ok" role="status"></p></div>' +
      convidarSenha() +
      '<p class="bordao">Todas estamos em movimento, cada uma na sua semana.</p>' +
      '<a class="atalho-perfil" href="#/perfil">Seu perfil, privacidade e acesso</a>' +
      '<button class="sair" id="sair">Sair da conta</button></main>' + abas("inicio");

    document.getElementById("sair").addEventListener("click", sair);
    var dsp = document.getElementById("dispensa-senha");
    if (dsp) dsp.addEventListener("click", function () {
      try { localStorage.setItem("myndra_convite_senha", "0"); } catch (e) {}
      dsp.closest(".card").remove();
    });

    app.querySelectorAll(".humor button").forEach(function (b) {
      b.addEventListener("click", async function () {
        var n = Number(b.dataset.n);
        var ok = document.getElementById("humor-ok");
        var r = await sb.from("corpo_registros").upsert(
          { perfil_id: user.id, data: hojeISO(), dia_nivel: n },
          { onConflict: "perfil_id,data" }
        );
        if (r.error) { ok.textContent = "Não consegui guardar agora. Tente de novo."; return; }
        app.querySelectorAll(".humor button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        ok.textContent = "Registrado. Só você vê.";
      });
    });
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
    if (!usuario) return telaLogin();
    var recuperando = false;
    try { recuperando = sessionStorage.getItem("myndra_recuperar") === "1"; if (recuperando) sessionStorage.removeItem("myndra_recuperar"); } catch (e) {}
    if (recuperando) { location.hash = "#/perfil"; return telaPerfil(usuario, { recuperar: true }); }
    if (!inicialNome) {
      try { var rn = await sb.from("perfis").select("nome").eq("id", usuario.id).maybeSingle(); var nn = rn.data && rn.data.nome ? rn.data.nome : (usuario.email || ""); inicialNome = nn.trim().charAt(0).toUpperCase(); } catch (e) {}
    }
    var r = rota();
    if (r === "escolher") return telaEscolherFlow(usuario);
    if (r === "ritual") return telaRitual(usuario);
    if (r === "flow") return telaFlow(usuario);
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
    window.addEventListener("hashchange", desenhar);
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  iniciar();
})();
