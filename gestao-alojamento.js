/* Seu Novo Lar · ALOJAMENTO · gestão (cadastro, quartos, disponibilidade, fotografias, estatísticas).
   Usa sb, U, PF, A, esc, kz, tAttr, foto, need (index.html) e ALOJ/ANG. Tudo é validado também no servidor (RLS + funções). */
(function () {
  var $ = function (i) { return document.getElementById(i); },
    EST = { publicado: "Publicado", rascunho: "Rascunho", encerrado: "Oculto", denunciado: "Em análise (denúncia)", correcao_solicitada: "Correção solicitada", suspenso: "Suspenso", removido: "Removido" },
    BLOQ = ["denunciado", "suspenso", "removido"], RM = {}, AJ = null, TAB = "disp";

  function css() {
    if ($("glcss")) return;
    var s = document.createElement("style"); s.id = "glcss";
    s.textContent = ".gt{display:flex;gap:6px;overflow-x:auto;margin:0 0 14px;padding-bottom:2px}.gt button,.gc button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:8px 14px;font-size:14px;white-space:nowrap;cursor:pointer}.gt button[aria-pressed=true],.gc button[aria-pressed=true]{background:var(--g);color:#fff;border-color:var(--g)}.gc{display:flex;flex-wrap:wrap;gap:6px}.gk{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:14px}.gk div{background:var(--card);border-radius:var(--r);padding:12px;box-shadow:var(--sh)}.gk b{display:block;font-size:24px;color:var(--g)}.gb{display:flex;align-items:flex-end;gap:2px;height:70px}.gb i{flex:1;background:var(--g);border-radius:3px 3px 0 0;min-height:2px}.gn{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center;margin:8px 0}.gn b{display:block;font-size:22px}.gm{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:8px}.gm .btn{min-height:46px}.gp{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}.gp img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px}.gs{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0}.gs>div{text-align:center}.gs>div b{font-size:46px;line-height:1}.gsb{width:76px;height:76px;border-radius:50%;border:2px solid var(--g);background:var(--card);color:var(--g);font-size:38px;line-height:1;cursor:pointer;touch-action:manipulation}.gsb:active{background:var(--g);color:#fff}";
    document.head.appendChild(s);
  }
  function dt(x) { return x ? new Date(x).toLocaleString("pt-PT", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : ""; }
  function falha(e) { return /(relation .* does not exist|could not find the table|42P01|PGRST205)/i.test((e.message || "") + " " + (e.code || "")) ? "Esta secção ainda não está ativa." : e.message; }
  function msg(id, t, ok) { var m = $(id); if (m) { m.className = "msg" + (ok ? " ok" : ""); m.textContent = t; } }
  function one(x) { return Array.isArray(x) ? x[0] : x; }
  function crumb(sub) { return '<div class="crumb"><a href="#/conta">Conta</a> › <a href="#/meus-alojamentos">Meus alojamentos</a>' + (sub ? " › " + esc(sub) : "") + "</div>"; }
  function lst(s) { return String(s || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean); }
  function cmp(f, mx, ql) {
    return new Promise(function (ok) {
      var im = new Image(), u = URL.createObjectURL(f);
      im.onload = function () {
        var s = Math.min(1, mx / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) { ok(b || f); }, "image/jpeg", ql);
      };
      im.onerror = function () { URL.revokeObjectURL(u); ok(f); }; im.src = u;
    });
  }

  /* ---------- LISTA ---------- */
  async function meus() {
    css();
    A.innerHTML = crumb() + "<h1>Meus alojamentos</h1><div class=\"box mut\">A carregar…</div>";
    var g = await sb.from("alojamento_gestores").select("alojamento_id").eq("utilizador_id", U.id), ids = (g.data || []).map(function (x) { return x.alojamento_id; });
    var r = await sb.from("alojamentos").select("id,nome,tipo,municipio,provincia,estado,livres_total,disponibilidade_em").or("dono_id.eq." + U.id + (ids.length ? ",id.in.(" + ids.join(",") + ")" : "")).order("criado", { ascending: false });
    var h = crumb() + '<h1>Meus alojamentos</h1><a class="btn" href="#/alojamento-novo" style="width:100%;margin-bottom:14px">+ Registar estabelecimento</a>';
    if (r.error) { A.innerHTML = h + '<div class="box msg">' + esc(falha(r.error)) + "</div>"; return; }
    A.innerHTML = h + (r.data.length ? r.data.map(function (a) {
      return '<div class="box"><h3 style="margin:0">' + esc(a.nome) + '</h3><div class="mut">' + esc(AJ.TIPO[a.tipo] || "") + " · " + esc(a.municipio) + ", " + esc(a.provincia) + '</div><div style="margin:8px 0"><span class="tag" style="position:static;display:inline-block">' + esc(EST[a.estado] || a.estado) + '</span></div><a class="btn" href="#/gerir-alojamento/' + a.id + '/disp" style="width:100%">Atualizar disponibilidade</a><div class="row" style="grid-template-columns:1fr 1fr;margin-top:8px"><a class="btn out" href="#/gerir-alojamento/' + a.id + '">Gerir</a><a class="btn out" href="#/alojamento/' + a.id + '">Ver página</a></div></div>';
    }).join("") : '<div class="box mut">Ainda não registaste nenhum estabelecimento. Hotéis, hospedarias, pensões e apartamentos turísticos podem publicar de forma gratuita.</div>');
  }

  /* ---------- CADASTRO / EDIÇÃO ---------- */
  async function form(id) {
    css();
    var E = null, C = {};
    if (id) {
      A.innerHTML = '<div class="box mut">A carregar…</div>';
      var r = await sb.from("alojamentos").select("*,alojamentos_contacto(telefone,whatsapp)").eq("id", id).maybeSingle();
      if (!r.data) { A.innerHTML = '<div class="box"><h2>Estabelecimento não encontrado</h2><a class="btn" href="#/meus-alojamentos">Voltar</a></div>'; return; }
      E = r.data; C = one(E.alojamentos_contacto) || {};
    }
    E = E || { responsavel: (PF && PF.nome) || "", servicos: [] }; C = C.telefone || C.whatsapp ? C : { telefone: (PF && PF.telefone) || "" };
    var P = Object.keys(ANG.mun), sv = AJ.SERV.concat((E.servicos || []).filter(function (s) { return AJ.SERV.indexOf(s) < 0; }));
    A.innerHTML = crumb(id ? "Dados" : "Novo") + "<h1>" + (id ? "Dados do estabelecimento" : "Registar estabelecimento") + "</h1>" +
      '<form class="box" id="gf" novalidate><div class="fld"><label for="gt">Tipo de estabelecimento</label><select id="gt"><option value="">Escolher…</option>' + Object.keys(AJ.TIPO).map(function (k) { return '<option value="' + k + '">' + AJ.TIPO[k] + "</option>"; }).join("") + "</select></div>" +
      '<div class="fld"><label for="gn">Nome comercial</label><input id="gn" maxlength="100" autocomplete="organization"></div>' +
      '<div class="fld"><label for="gl">Logotipo (aparece no teu anúncio)</label>' + (E.logotipo ? '<img src="' + SB_URL + "/storage/v1/object/public/avatares/" + E.logotipo.split("/").map(encodeURIComponent).join("/") + '" alt="" style="width:72px;height:72px;border-radius:50%;object-fit:cover;display:block;margin-bottom:8px">' : "") + '<input id="gl" type="file" accept="image/*"></div>' +
      '<div class="fld"><label for="gr">Nome do responsável</label><input id="gr" autocomplete="name"></div>' +
      '<div class="fld"><label for="gp">Província</label><select id="gp"><option value="">Escolher…</option>' + P.map(function (p) { return "<option>" + esc(p) + "</option>"; }).join("") + "</select></div>" +
      '<div class="fld"><label for="gm">Município</label><input id="gm" list="gml" autocomplete="off"><datalist id="gml"></datalist></div>' +
      '<div class="fld"><label for="ge">Endereço ou localização</label><input id="ge" placeholder="Rua, bairro, ponto de referência"></div>' +
      '<div class="fld"><label for="gw">WhatsApp</label><input id="gw" type="tel" inputmode="tel" placeholder="9XX XXX XXX"></div>' +
      '<div class="fld"><label for="gh">Telefone</label><input id="gh" type="tel" inputmode="tel" placeholder="9XX XXX XXX"></div>' +
      '<div class="fld"><label for="gd">Descrição</label><textarea id="gd" rows="5" maxlength="2000"></textarea></div>' +
      '<div class="fld"><label>Serviços e comodidades</label><div class="gc" id="gs">' + sv.map(function (s) { return '<button type="button" aria-pressed="' + ((E.servicos || []).indexOf(s) >= 0) + '" data-s="' + esc(s) + '">' + esc(s) + "</button>"; }).join("") + '</div></div>' +
      '<div class="fld"><label for="go">Outros serviços (separados por vírgula)</label><input id="go"></div>' +
      '<div class="msg" id="gm2" role="alert"></div><button class="btn" id="gok" type="submit" style="width:100%">' + (id ? "Guardar" : "Registar e continuar") + "</button></form>";
    $("gt").value = E.tipo || ""; $("gn").value = E.nome || ""; $("gr").value = E.responsavel || ""; $("gp").value = E.provincia || ""; $("gm").value = E.municipio || ""; $("ge").value = E.endereco || ""; $("gw").value = C.whatsapp || ""; $("gh").value = C.telefone || ""; $("gd").value = E.descricao || "";
    function mun() { $("gml").innerHTML = (ANG.mun[$("gp").value] || []).map(function (m) { return '<option value="' + esc(m) + '">'; }).join(""); }
    mun();
    $("gp").onchange = function () { mun(); if ($("gm").value && (ANG.mun[$("gp").value] || []).indexOf($("gm").value) < 0) $("gm").value = ""; };
    $("gs").onclick = function (e) { var b = e.target.closest("button"); if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); };
    $("gf").onsubmit = async function (e) {
      e.preventDefault();
      var tel = /^\+?\d[\d\s]{7,14}$/, w = $("gw").value.trim(), h = $("gh").value.trim(), er = "";
      if (!$("gt").value) er = "Escolhe o tipo de estabelecimento."; else if ($("gn").value.trim().length < 3) er = "Indica o nome comercial."; else if (!$("gp").value) er = "Escolhe a província."; else if (!$("gm").value.trim()) er = "Indica o município.";
      else if (!w && !h) er = "Indica pelo menos um contacto (WhatsApp ou telefone)."; else if ((w && !tel.test(w)) || (h && !tel.test(h))) er = "O número de telefone não parece válido.";
      if (er) { msg("gm2", er); return; }
      var sv2 = [].filter.call($("gs").children, function (b) { return b.getAttribute("aria-pressed") === "true"; }).map(function (b) { return b.dataset.s; });
      lst($("go").value).forEach(function (s) { if (sv2.indexOf(s) < 0) sv2.push(s); });
      var d = { tipo: $("gt").value, nome: $("gn").value.trim(), responsavel: $("gr").value.trim() || null, descricao: $("gd").value.trim() || null, provincia: $("gp").value, municipio: $("gm").value.trim(), endereco: $("ge").value.trim() || null, servicos: sv2 };
      $("gok").disabled = true; msg("gm2", "A guardar…", true);
      var aid = id, x;
      if (id) x = await sb.from("alojamentos").update(d).eq("id", id);
      else { x = await sb.from("alojamentos").insert(Object.assign({ dono_id: U.id, estado: "publicado" }, d)).select("id").single(); if (x.data) aid = x.data.id; }
      if (!x.error) x = await sb.from("alojamentos_contacto").upsert({ alojamento_id: aid, telefone: h || null, whatsapp: w || null }, { onConflict: "alojamento_id" });
      var lf = $("gl").files && $("gl").files[0];
      if (!x.error && lf) {
        try {
          var lb = await cmp(lf, 512, .9), lp = U.id + "/aloj-" + aid + "-" + Date.now() + ".jpg", lu = await sb.storage.from("avatares").upload(lp, lb, { contentType: "image/jpeg", cacheControl: "31536000" });
          if (lu.error) throw lu.error;
          var lq = await sb.from("alojamentos").update({ logotipo: lp }).eq("id", aid); if (lq.error) throw lq.error;
          if (E.logotipo) sb.storage.from("avatares").remove([E.logotipo]);
        } catch (er) { x = { error: { message: "Os dados foram guardados, mas o logotipo não: " + (er.message || er) } }; }
      }
      $("gok").disabled = false;
      if (x.error) { msg("gm2", falha(x.error)); return; }
      TAB = id ? "dados" : "quartos"; location.hash = "#/gerir-alojamento/" + aid;
    };
  }

  /* ---------- PAINEL ---------- */
  var TABS = [["disp", "Disponibilidade"], ["quartos", "Quartos e preços"], ["geral", "Estatísticas"], ["fotos", "Fotografias"], ["gerentes", "Gerentes"], ["dados", "Dados"]];
  async function painel(id) {
    css();
    A.innerHTML = '<div class="box mut">A carregar…</div>';
    var r = await sb.from("alojamentos").select("*").eq("id", id).maybeSingle();
    if (r.error || !r.data) { A.innerHTML = '<div class="box"><h2>' + (r.error ? esc(falha(r.error)) : "Estabelecimento não encontrado") + '</h2><a class="btn" href="#/meus-alojamentos">Voltar</a></div>'; return; }
    var a = r.data;
    A.innerHTML = crumb(a.nome) + "<h1>" + esc(a.nome) + '</h1><div class="gt" id="gt2">' + TABS.map(function (t) { return '<button type="button" data-t="' + t[0] + '" aria-pressed="' + (t[0] === TAB) + '">' + t[1] + "</button>"; }).join("") + '</div><div id="pt"></div>';
    $("gt2").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; TAB = b.dataset.t; [].forEach.call($("gt2").children, function (x) { x.setAttribute("aria-pressed", x === b); }); aba(a); };
    aba(a);
  }
  function aba(a) { $("pt").onclick = null; var f = { geral: geral, quartos: quartos, disp: disp, fotos: fotos, gerentes: gerentes, dados: dados }[TAB]; $("pt").innerHTML = '<div class="box mut">A carregar…</div>'; f(a); }

  async function geral(a, dias) {
    dias = dias || 30;
    var r = await sb.rpc("painel_alojamento", { p_alojamento: a.id, p_dias: dias }), p = $("pt"); if (!p) return;
    if (r.error) { p.innerHTML = '<div class="box msg">' + esc(falha(r.error)) + "</div>"; return; }
    var d = r.data, s = d.serie || [], mx = Math.max.apply(null, [1].concat(s.map(function (x) { return x.visitas; })));
    p.innerHTML = '<div class="fld"><label for="gdias">Período</label><select id="gdias">' + [7, 30, 90].map(function (n) { return '<option value="' + n + '"' + (n === dias ? " selected" : "") + ">Últimos " + n + " dias</option>"; }).join("") + "</select></div>" +
      '<div class="gk"><div><b>' + d.visitas + '</b><span class="mut">Visitas</span></div><div><b>' + d.whatsapp + '</b><span class="mut">Cliques no WhatsApp</span></div><div><b>' + d.telefone + '</b><span class="mut">Cliques em Ligar</span></div><div><b>' + (d.quartos_livres == null ? "—" : d.quartos_livres) + '</b><span class="mut">Quartos livres' + (d.quartos_total ? " (de " + d.quartos_total + ")" : "") + "</span></div></div>" +
      '<div class="box"><h3 style="margin:0 0 8px">Visitas por dia</h3>' + (s.length ? '<div class="gb">' + s.map(function (x) { return '<i title="' + esc(x.dia) + ": " + x.visitas + '" style="height:' + Math.max(3, Math.round(x.visitas / mx * 100)) + '%"></i>'; }).join("") + "</div>" : '<div class="mut">Ainda sem visitas neste período.</div>') + '<div class="mut" style="margin-top:8px">Conta uma visita por pessoa e por dia. As tuas próprias visitas não contam.</div></div>' +
      '<div class="box"><b>Estado: ' + esc(EST[a.estado] || a.estado) + "</b>" + (a.motivo_moderacao ? '<p class="mut" style="margin:6px 0 0">Motivo: ' + esc(a.motivo_moderacao) + "</p>" : "") + '<a class="btn out" href="#/alojamento/' + a.id + '" style="margin-top:10px;width:100%">Ver página pública</a></div>';
    $("gdias").onchange = function () { geral(a, +this.value); };
  }

  /* ----- quartos ----- */
  async function quartos(a, ed) {
    var r = await sb.from("quartos").select("*").eq("alojamento_id", a.id).order("criado"), p = $("pt"); if (!p) return;
    if (r.error) { p.innerHTML = '<div class="box msg">' + esc(falha(r.error)) + "</div>"; return; }
    var Q = r.data, E = ed ? Q.filter(function (q) { return q.id === ed; })[0] : null;
    p.innerHTML = (Q.length ? Q.map(function (q) {
      return '<div class="box" style="' + (q.ativo ? "" : "opacity:.6") + '"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><b>' + esc(q.nome) + '</b><div class="mut">' + esc(AJ.CAT[q.categoria]) + " · até " + q.capacidade + " hóspedes · " + q.unidades + " unid." + (q.ativo ? "" : " · oculto") + '</div></div><div class="p">' + (q.preco_noite != null ? kz(q.preco_noite) : "Sob consulta") + '</div></div><div class="row" style="grid-template-columns:1fr 1fr;margin-top:8px"><button class="btn out" data-e="' + q.id + '" type="button">Editar</button><button class="btn out" data-a="' + q.id + '" data-v="' + q.ativo + '" type="button">' + (q.ativo ? "Ocultar" : "Mostrar") + "</button></div></div>";
    }).join("") : '<div class="box mut">Ainda não registaste quartos. Cria o primeiro abaixo.</div>') +
      '<form class="box" id="qf" novalidate><h3 style="margin:0 0 10px">' + (E ? "Editar quarto" : "Novo quarto") + '</h3><div class="fld"><label for="qn">Nome ou identificação</label><input id="qn" maxlength="80" placeholder="Ex.: Quarto duplo com varanda"></div>' +
      '<div class="fld"><label for="qc">Categoria</label><select id="qc">' + Object.keys(AJ.CAT).map(function (k) { return '<option value="' + k + '">' + AJ.CAT[k] + "</option>"; }).join("") + "</select></div>" +
      '<div class="row" style="grid-template-columns:1fr 1fr"><div class="fld"><label for="qg">Hóspedes (máx.)</label><input id="qg" type="number" min="1" max="20" inputmode="numeric"></div><div class="fld"><label for="qu">Nº de quartos</label><input id="qu" type="number" min="1" max="500" inputmode="numeric"></div></div>' +
      '<div class="fld"><label for="qp">Preço por noite (Kz) · vazio = sob consulta</label><input id="qp" type="number" min="0" inputmode="numeric"></div>' +
      '<div class="fld"><label for="qd">Descrição</label><textarea id="qd" rows="3" maxlength="1000"></textarea></div>' +
      '<div class="fld"><label for="qk">Características (separadas por vírgula)</label><input id="qk" placeholder="Casa de banho privativa, TV, Ar condicionado"></div>' +
      '<div class="msg" id="qm" role="alert"></div><button class="btn" type="submit" style="width:100%">' + (E ? "Guardar quarto" : "Adicionar quarto") + "</button>" + (E ? '<button class="btn out" id="qx" type="button" style="width:100%;margin-top:8px">Cancelar</button>' : "") + "</form>";
    if (E) { $("qn").value = E.nome; $("qc").value = E.categoria; $("qg").value = E.capacidade; $("qu").value = E.unidades; $("qp").value = E.preco_noite == null ? "" : E.preco_noite; $("qd").value = E.descricao || ""; $("qk").value = (E.caracteristicas || []).join(", "); $("qx").onclick = function () { quartos(a); }; }
    else { $("qg").value = 2; $("qu").value = 1; }
    p.onclick = async function (e) {
      var b = e.target.closest("button[data-e],button[data-a]"); if (!b) return;
      if (b.dataset.e) { quartos(a, b.dataset.e); window.scrollTo(0, document.body.scrollHeight); return; }
      var x = await sb.from("quartos").update({ ativo: b.dataset.v !== "true" }).eq("id", b.dataset.a); if (x.error) alert(falha(x.error)); else quartos(a);
    };
    $("qf").onsubmit = async function (e) {
      e.preventDefault();
      var g = +$("qg").value, u = +$("qu").value, pr = $("qp").value.trim(), er = "";
      if ($("qn").value.trim().length < 2) er = "Indica o nome do quarto."; else if (!(g >= 1 && g <= 20)) er = "Hóspedes: entre 1 e 20."; else if (!(u >= 1 && u <= 500)) er = "Nº de quartos: entre 1 e 500."; else if (pr !== "" && !(+pr >= 0)) er = "Preço inválido.";
      if (er) { msg("qm", er); return; }
      var d = { nome: $("qn").value.trim(), categoria: $("qc").value, capacidade: g, unidades: u, preco_noite: pr === "" ? null : +pr, descricao: $("qd").value.trim() || null, caracteristicas: lst($("qk").value) };
      var x = E ? await sb.from("quartos").update(d).eq("id", E.id) : await sb.from("quartos").insert(Object.assign({ alojamento_id: a.id, ativo: true }, d));
      if (x.error) { msg("qm", falha(x.error)); return; }
      if (E) { quartos(a); return; }
      TAB = "disp"; [].forEach.call($("gt2").children, function (y) { y.setAttribute("aria-pressed", y.dataset.t === TAB); }); aba(a);
    };
  }

  /* ----- disponibilidade: toque rápido (− / +), guarda sozinho ----- */
  var PT = {};
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function dcard(q) {
    var d = one(q.quarto_disponibilidade), id = q.id;
    RM[id] = { u: q.unidades, l: d ? d.livres : q.unidades, m: d ? d.manutencao : 0, ok: null, busy: false };
    RM[id].ok = { l: RM[id].l, m: RM[id].m };
    return '<div class="box" id="r_' + id + '"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(q.nome) + '</b><span class="mut" id="s_' + id + '">' + (d ? "✓ " + dt(d.atualizado_em) : "Não confirmado") + "</span></div>" +
      '<div class="gs"><button type="button" class="gsb" data-q="' + id + '" data-d="-1" aria-label="Menos um quarto livre">−</button><div><b id="v_' + id + '"></b><span class="mut">livres de ' + q.unidades + '</span></div><button type="button" class="gsb" data-q="' + id + '" data-d="1" aria-label="Mais um quarto livre">+</button></div>' +
      '<div class="row" style="grid-template-columns:1fr 1fr"><button class="btn out" type="button" data-q="' + id + '" data-a="livre">Todos livres</button><button class="btn out" type="button" data-q="' + id + '" data-a="cheio">Todos ocupados</button></div>' +
      '<details style="margin-top:10px"><summary class="mut" style="cursor:pointer">Em manutenção</summary><div class="gs" style="margin:8px 0 0"><button type="button" class="gsb" style="width:52px;height:52px;font-size:26px" data-q="' + id + '" data-k="-1" aria-label="Menos um em manutenção">−</button><div><b id="k_' + id + '" style="font-size:28px"></b><span class="mut">em manutenção</span></div><button type="button" class="gsb" style="width:52px;height:52px;font-size:26px" data-q="' + id + '" data-k="1" aria-label="Mais um em manutenção">+</button></div></details>' +
      '<div class="msg" id="e_' + id + '" role="alert"></div></div>';
  }
  function pinta(id) {
    var s = RM[id], v = $("v_" + id); if (!v) return;
    v.textContent = s.l; v.style.color = s.l === 0 ? "#B42318" : "var(--g)"; $("k_" + id).textContent = s.m;
  }
  function agenda(id) {
    clearTimeout(PT[id]); var st = $("s_" + id); if (st) st.textContent = "A guardar…";
    PT[id] = setTimeout(function () { grava(id); }, 450);
  }
  async function grava(id) {
    var s = RM[id]; if (!s) return;
    if (s.busy) { agenda(id); return; }
    var l = s.l, m = s.m; s.busy = true;
    var x = await sb.rpc("atualizar_disponibilidade", { p_quarto: id, p_modo: "diario", p_livres: l, p_manutencao: m });
    s.busy = false;
    if (x.error) { s.l = s.ok.l; s.m = s.ok.m; pinta(id); msg("e_" + id, x.error.message); var st = $("s_" + id); if (st) st.textContent = "Não guardado"; return; }
    var c = one(x.data); s.ok = { l: c.quartos_livres, m: c.quartos_manutencao };
    if (s.l !== l || s.m !== m) { agenda(id); return; }
    msg("e_" + id, ""); var t = $("s_" + id); if (t) t.textContent = "✓ " + dt(c.atualizado);
  }
  function muda(id, f) {
    var s = RM[id]; if (!s) return; f(s);
    s.m = cl(s.m, 0, s.u); s.l = cl(s.l, 0, s.u - s.m); pinta(id); agenda(id);
  }
  async function disp(a) {
    var r = await sb.from("quartos").select("id,nome,unidades,quarto_disponibilidade(livres,ocupados,manutencao,atualizado_em)").eq("alojamento_id", a.id).eq("ativo", true).order("criado"), p = $("pt"); if (!p) return;
    if (r.error) { p.innerHTML = '<div class="box msg">' + esc(falha(r.error)) + "</div>"; return; }
    if (!r.data.length) { p.innerHTML = '<div class="box"><p class="mut" style="margin:0 0 10px">Ainda não tens quartos.</p><button class="btn" type="button" id="gnq" style="width:100%">Adicionar o primeiro quarto</button></div>'; $("gnq").onclick = function () { TAB = "quartos"; [].forEach.call($("gt2").children, function (y) { y.setAttribute("aria-pressed", y.dataset.t === TAB); }); aba(a); }; return; }
    RM = {};
    p.innerHTML = (r.data.length > 1 ? '<div class="row" style="grid-template-columns:1fr 1fr;margin-bottom:10px"><button class="btn" type="button" data-g="livre">Tudo livre</button><button class="btn out" type="button" data-g="cheio">Tudo ocupado</button></div>' : "") + r.data.map(dcard).join("");
    Object.keys(RM).forEach(pinta);
    p.onclick = function (e) {
      var b = e.target.closest("button[data-q],button[data-g]"); if (!b) return;
      if (b.dataset.g) { Object.keys(RM).forEach(function (id) { muda(id, function (s) { s.l = b.dataset.g === "livre" ? s.u - s.m : 0; }); }); return; }
      var id = b.dataset.q;
      muda(id, function (s) {
        if (b.dataset.d) s.l += +b.dataset.d;
        else if (b.dataset.k) s.m += +b.dataset.k;
        else s.l = b.dataset.a === "livre" ? s.u - s.m : 0;
      });
    };
  }

  /* ----- fotografias ----- */
  async function fotos(a) {
    var r = await sb.from("alojamento_fotografias").select("id,caminho,ordem").eq("alojamento_id", a.id).order("ordem"), p = $("pt"); if (!p) return;
    if (r.error) { p.innerHTML = '<div class="box msg">' + esc(falha(r.error)) + "</div>"; return; }
    p.innerHTML = '<div class="box"><div class="gp">' + (r.data.length ? r.data.map(function (f, i) {
      return "<div><img " + tAttr(f.caminho) + ' alt="" loading="lazy"><div class="row" style="grid-template-columns:1fr 1fr;margin-top:4px">' + (i ? '<button class="btn out" data-p="' + f.id + '" type="button">Principal</button>' : '<span class="mut" style="align-self:center">Principal</span>') + '<button class="btn out" data-x="' + f.id + '" type="button">Apagar</button></div></div>';
    }).join("") : '<div class="mut">Ainda sem fotografias. Uma boa fotografia aumenta os contactos.</div>') + '</div></div><div class="box"><div class="fld"><label for="fi">Adicionar fotografias (até 10 de cada vez)</label><input id="fi" type="file" accept="image/*" multiple></div><div class="msg" id="fm" role="alert"></div></div>';
    $("fi").onchange = async function () {
      var fl = [].slice.call(this.files, 0, 10), fails = 0, base = r.data.reduce(function (m, f) { return Math.max(m, f.ordem); }, -1) + 1, CC = { contentType: "image/jpeg", cacheControl: "31536000" };
      for (var j = 0; j < fl.length; j++) {
        msg("fm", "A enviar " + (j + 1) + " de " + fl.length + "…", true);
        try {
          var b = await cmp(fl[j], 1600, .82), path = U.id + "/alojamentos/" + a.id + "/" + Date.now() + "-" + j + ".jpg", u = await sb.storage.from("fotos-anuncios").upload(path, b, CC);
          if (u.error) { fails++; continue; }
          await sb.storage.from("fotos-anuncios").upload(path.replace(/\.jpg$/i, "-m.jpg"), await cmp(b, 800, .74), CC);
          var i2 = await sb.from("alojamento_fotografias").insert({ alojamento_id: a.id, caminho: path, ordem: base + j }); if (i2.error) fails++;
        } catch (e) { fails++; }
      }
      await fotos(a); if (fails) msg("fm", fails + " fotografia(s) não foram enviadas.");
    };
    p.onclick = async function (e) {
      var b = e.target.closest("button[data-p],button[data-x]"); if (!b) return;
      var x;
      if (b.dataset.p) { var mn = r.data.reduce(function (m, f) { return Math.min(m, f.ordem); }, 0); x = await sb.from("alojamento_fotografias").update({ ordem: mn - 1 }).eq("id", b.dataset.p); }
      else { if (!confirm("Apagar esta fotografia?")) return; var f = r.data.filter(function (z) { return z.id === b.dataset.x; })[0]; x = await sb.from("alojamento_fotografias").delete().eq("id", f.id); if (!x.error && f) sb.storage.from("fotos-anuncios").remove([f.caminho, f.caminho.replace(/\.jpg$/i, "-m.jpg")]); }
      if (x.error) alert(falha(x.error)); else fotos(a);
    };
  }

  /* ----- dados ----- */
  function dados(a) {
    var bl = BLOQ.indexOf(a.estado) >= 0;
    $("pt").innerHTML = '<div class="box"><b>' + esc(AJ.TIPO[a.tipo] || "") + "</b><h2 style=\"margin:4px 0\">" + esc(a.nome) + '</h2><div class="mut">' + esc(a.municipio) + ", " + esc(a.provincia) + (a.endereco ? " · " + esc(a.endereco) : "") + '</div><a class="btn" href="#/alojamento-editar/' + a.id + '" style="width:100%;margin-top:10px">Editar dados e contactos</a></div>' +
      '<div class="box"><b>Estado: ' + esc(EST[a.estado] || a.estado) + "</b>" + (bl ? '<p class="mut" style="margin:6px 0 0">Este estado foi definido pela moderação' + (a.motivo_moderacao ? ": " + esc(a.motivo_moderacao) : "") + ". Para esclarecimentos, contacta a equipa do Seu Novo Lar.</p>" : '<button class="btn out" id="gst" type="button" style="width:100%;margin-top:10px">' + (a.estado === "publicado" ? "Ocultar anúncio" : "Publicar de novo") + '</button><div class="msg" id="gsm" role="alert"></div>') + "</div>";
    if (!bl) $("gst").onclick = async function () {
      var x = await sb.from("alojamentos").update({ estado: a.estado === "publicado" ? "encerrado" : "publicado" }).eq("id", a.id);
      if (x.error) msg("gsm", falha(x.error)); else painel(a.id);
    };
  }

  /* ----- gerentes (só o proprietário; o servidor volta a verificar) ----- */
  async function gerentes(a) {
    var p = $("pt"), adm = PF && PF.papel === "admin";
    if (a.dono_id !== U.id && !adm) { p.innerHTML = '<div class="box mut">Só o proprietário pode gerir os gerentes deste estabelecimento.</div>'; return; }
    var r = await sb.rpc("listar_gestores", { p_alojamento: a.id }); if (!$("pt")) return;
    if (r.error) { p.innerHTML = '<div class="box msg">' + esc(falha(r.error)) + "</div>"; return; }
    p.innerHTML = '<p class="mut" style="margin:0 0 10px">Um gerente pode atualizar quartos, preços, disponibilidade e fotografias. Não pode adicionar outros gerentes. A pessoa precisa de ter conta no Seu Novo Lar.</p>' +
      (r.data.length ? r.data.map(function (g) { return '<div class="box" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><b>' + esc(g.nome || "Sem nome") + '</b><div class="mut">' + esc(g.email || "") + '</div></div><button class="btn out" type="button" data-r="' + g.utilizador_id + '">Remover</button></div>'; }).join("") : '<div class="box mut">Ainda não há gerentes.</div>') +
      '<form class="box" id="gg" novalidate><div class="fld"><label for="ge2">E-mail da conta do gerente</label><input id="ge2" type="email" inputmode="email" autocapitalize="off" autocomplete="off"></div><div class="msg" id="gm3" role="alert"></div><button class="btn" type="submit" style="width:100%">Adicionar gerente</button></form>';
    p.onclick = async function (e) {
      var b = e.target.closest("button[data-r]"); if (!b) return;
      if (!b.dataset.ok) {   // 1.º toque: pede confirmação no próprio botão (sem janelas do navegador)
        b.dataset.ok = "1"; b.textContent = "Toca outra vez para remover"; b.style.cssText = "border-color:#B42318;color:#B42318";
        setTimeout(function () { if (b.isConnected) { delete b.dataset.ok; b.textContent = "Remover"; b.removeAttribute("style"); } }, 4000);
        return;
      }
      var uid = b.dataset.r, x; b.disabled = true; b.textContent = "A remover…";
      try { x = await sb.rpc("remover_gestor", { p_alojamento: a.id, p_utilizador: uid }); } catch (err) { x = { error: { message: String(err) } }; }
      if (x.error) { b.disabled = false; b.textContent = "Remover"; b.removeAttribute("style"); delete b.dataset.ok; msg("gm3", "Não foi possível remover: " + x.error.message); return; }
      await gerentes(a);
      if ($("pt") && $("pt").querySelector('button[data-r="' + uid + '"]')) msg("gm3", "O servidor respondeu sem remover este gerente. Envia-me esta mensagem para eu corrigir.");
    };
    $("gg").onsubmit = async function (e) {
      e.preventDefault(); var em = $("ge2").value.trim();
      if (!/^\S+@\S+\.\S+$/.test(em)) { msg("gm3", "Indica um e-mail válido."); return; }
      var x = await sb.rpc("adicionar_gestor", { p_alojamento: a.id, p_email: em });
      if (x.error) msg("gm3", x.error.message); else gerentes(a);
    };
  }

  /* ----- administrador: moderação de alojamentos (separador no painel Admin) ----- */
  async function admin(ab, m) {
    var f = admin.f || (admin.f = { estado: "", q: "" }), ES = ["publicado", "suspenso", "correcao_solicitada", "denunciado", "encerrado", "removido"];
    ab.innerHTML = '<div class="row" style="grid-template-columns:1fr 1fr;margin-bottom:10px"><select id="ase" aria-label="Estado"><option value="">Todos os estados</option><option value="den"' + (f.estado === "den" ? " selected" : "") + '>Com denúncias abertas</option>' + ES.map(function (s) { return '<option value="' + s + '"' + (f.estado === s ? " selected" : "") + ">" + EST[s] + "</option>"; }).join("") + '</select><input id="asq" placeholder="Procurar por nome" value="' + esc(f.q) + '"></div><div id="asl" class="mut">A carregar…</div>';
    var dn = await sb.from("alojamento_denuncias").select("id,alojamento_id,motivo,criado").eq("estado", "aberta").order("criado"), DM = {};
    (dn.data || []).forEach(function (d) { (DM[d.alojamento_id] = DM[d.alojamento_id] || []).push(d); });
    var ids = Object.keys(DM);
    var q = sb.from("alojamentos").select("id,nome,tipo,municipio,provincia,estado,motivo_moderacao,criado,alojamentos_contacto(telefone,whatsapp)").order("criado", { ascending: false }).limit(100);
    if (f.estado === "den") q = q.in("id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]); else if (f.estado) q = q.eq("estado", f.estado); if (f.q) q = q.ilike("nome", "%" + f.q.replace(/[%_,()]/g, "") + "%");
    var r = await q; if (!$("asl")) return;
    if (r.error) { $("asl").innerHTML = '<span class="msg">' + esc(falha(r.error)) + "</span>"; return; }
    $("asl").className = "";
    $("asl").innerHTML = r.data.length ? r.data.map(function (a) {
      var c = one(a.alojamentos_contacto) || {}, b = function (k, t, cl) { return '<button class="btn ' + (cl || "out") + '" style="min-height:36px;padding:0 10px;margin:2px" type="button" data-s="' + k + '" data-i="' + a.id + '">' + t + "</button>"; };
      return '<div class="box" style="margin-bottom:8px"><b><a href="#/alojamento/' + a.id + '" style="text-decoration:underline">' + esc(a.nome) + '</a></b> <span class="tag" style="position:static;display:inline-block">' + esc(EST[a.estado] || a.estado) + '</span><div class="mut">' + esc((window.ALOJ && ALOJ.TIPO[a.tipo]) || "") + " · " + esc(a.municipio) + ", " + esc(a.provincia) + " · " + new Date(a.criado).toLocaleDateString("pt-PT") + "</div>" +
        '<div class="mut">' + esc([c.whatsapp && "WhatsApp " + c.whatsapp, c.telefone && "Tel. " + c.telefone].filter(Boolean).join(" · ") || "Sem contactos") + "</div>" + (a.motivo_moderacao ? '<div class="mut">Motivo: ' + esc(a.motivo_moderacao) + "</div>" : "") +
        (DM[a.id] ? '<div class="msg" style="display:block"><b>' + DM[a.id].length + (DM[a.id].length === 1 ? " denúncia aberta" : " denúncias abertas") + ":</b> " + DM[a.id].slice(0, 3).map(function (d) { return esc(d.motivo.slice(0, 140)); }).join(" · ") + "</div><div>" + [["manter", "Manter"], ["correcao", "Pedir correção"], ["suspender", "Suspender"], ["remover", "Remover"]].map(function (x) { return '<button class="btn out" style="min-height:36px;padding:0 10px;margin:2px" type="button" data-x="' + x[0] + '" data-d="' + DM[a.id][0].id + '">' + x[1] + "</button>"; }).join("") + "</div>" : "") +
        "<div>" + (a.estado !== "publicado" ? b("publicado", "Publicar", "") : "") + (a.estado !== "suspenso" ? b("suspenso", "Suspender") : "") + (a.estado !== "correcao_solicitada" ? b("correcao_solicitada", "Pedir correção") : "") + (a.estado !== "removido" ? b("removido", "Remover") : "") + "</div></div>";
    }).join("") : "Sem resultados.";
    $("ase").onchange = function () { f.estado = this.value; admin(ab, m); };
    $("asq").onchange = function () { f.q = this.value.trim(); admin(ab, m); };
    $("asl").onclick = async function (e) {
      var b = e.target.closest("button[data-s],button[data-x]"); if (!b) return;
      if (b.dataset.x) {
        var nota = prompt(b.dataset.x === "manter" ? "Nota (opcional):" : "Motivo (será visto pelo estabelecimento):"); if (nota === null) return;
        if (b.dataset.x !== "manter" && !nota.trim()) { alert("O motivo é obrigatório."); return; }
        var y = await sb.rpc("decidir_denuncia_alojamento", { p_id: b.dataset.d, p_acao: b.dataset.x, p_motivo: nota || null }); if (y.error) alert(y.error.message); else admin(ab, m);
        return;
      }
      var mot = null; if (b.dataset.s !== "publicado") { mot = prompt("Motivo (será visto pelo estabelecimento):"); if (mot === null) return; if (!mot.trim()) { alert("O motivo é obrigatório."); return; } }
      var x = await sb.rpc("alterar_alojamento_estado", { p_id: b.dataset.i, p_estado: b.dataset.s, p_motivo: mot }); if (x.error) alert(x.error.message); else admin(ab, m);
    };
  }

  window.GEST = { rota: function (h) {
    AJ = window.ALOJ;
    var m;
    if (!AJ || !/^\/(meus-alojamentos|alojamento-novo|alojamento-editar\/|gerir-alojamento\/)/.test(h)) return false;
    if (!need()) return true;
    if (h === "/meus-alojamentos") meus();
    else if (h === "/alojamento-novo") form();
    else if ((m = h.match(/^\/alojamento-editar\/(.+)$/))) form(m[1]);
    else { m = h.match(/^\/gerir-alojamento\/([^\/]+)(?:\/([a-z]+))?$/); if (!m) return false; if (m[2] && TABS.some(function (t) { return t[0] === m[2]; })) TAB = m[2]; painel(m[1]); }
    return true;
  }, admin: admin };
})();
