/* Seu Novo Lar · ALOJAMENTO · parte pública (pesquisa, página do estabelecimento, WhatsApp).
   Usa o cliente Supabase e os ajudantes do index.html (sb, A, esc, kz, tAttr, foto). Não altera nada de imóveis. */
(function () {
  var SEMLOGO = false, TIPO = { hotel: "Hotel", hospedaria: "Hospedaria", pensao: "Pensão", apartamento_turistico: "Apartamento turístico" },
    CAT = { individual: "Quarto individual", duplo: "Quarto duplo", standard: "Quarto standard", executivo: "Quarto executivo", familiar: "Quarto familiar", suite: "Suite" },
    SERV = ["Wi-Fi", "Ar condicionado", "Pequeno-almoço", "Estacionamento", "Piscina", "Restaurante", "Gerador", "Água quente", "Segurança 24h", "Transfer do aeroporto"],
    PG = 12, F = { page: 1, serv: [] }, $ = function (i) { return document.getElementById(i); };

  function css() {
    if ($("alcss")) return;
    var s = document.createElement("style"); s.id = "alcss";
    s.textContent = ".alc{display:flex;flex-wrap:wrap;gap:6px}.alc button,.alchip{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 12px;font-size:13px}.alc button{cursor:pointer}.alc button[aria-pressed=true]{background:var(--g);color:#fff;border-color:var(--g)}.alchip{display:inline-block;margin:0 6px 6px 0}.alg{display:flex;gap:8px;overflow-x:auto;margin-top:8px}.alg img{width:84px;height:62px;object-fit:cover;border-radius:8px;cursor:pointer;flex:none}.alm{border-radius:var(--r);overflow:hidden}.alm img{width:100%;height:100%;object-fit:cover}";
    document.head.appendChild(s);
  }
  function dt(x) { return x ? new Date(x).toLocaleString("pt-PT", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : ""; }
  function disp(n, em) {
    if (n == null) return '<span class="mut">Disponibilidade não informada</span>';
    return (n > 0 ? '<b style="color:var(--g)">' + n + (n === 1 ? " quarto livre" : " quartos livres") + "</b>" : '<b style="color:#B42318">Sem quartos livres</b>') + (em ? ' <span class="mut">· atualizado ' + dt(em) + "</span>" : "");
  }
  function sw(a) {
    return '<div class="row" style="grid-template-columns:1fr 1fr;margin:0 0 14px"><a class="btn ' + (a === "i" ? "" : "out") + '" href="#/imoveis">Imóveis</a><a class="btn ' + (a === "a" ? "" : "out") + '" href="#/alojamentos">Alojamento</a></div>';
  }
  function dev() { var w = innerWidth; return w < 768 ? "telemovel" : w < 1100 ? "tablet" : "computador"; }
  function ev(id, t) { try { Promise.resolve(sb.rpc("registar_evento_alojamento", { p_alojamento: id, p_tipo: t, p_dispositivo: dev() })).catch(function () {}); } catch (e) {} }
  function falha(e) { return /(relation .* does not exist|could not find the table|42P01|PGRST205)/i.test((e.message || "") + " " + (e.code || "")) ? "Esta secção ainda não está ativa. Volta daqui a pouco." : e.message; }
  function nr(n) { var d = String(n || "").replace(/\D/g, ""); if (d.indexOf("00") === 0) d = d.slice(2); return d.length === 9 ? "244" + d : d; }

  function card(a) {
    var f = (a.alojamento_fotografias || [])[0];
    return '<article class="pc"><a class="pl" href="#/alojamento/' + a.id + '"><div class="ph">' + (f ? "<img " + tAttr(f.caminho) + ' loading="lazy" decoding="async" alt="">' : "") + '<span class="tag">' + esc(TIPO[a.tipo] || "") + '</span></div><div class="cb"><div style="display:flex;gap:8px;align-items:center">' + logo(a.logotipo, a.nome, 34) + '<h3 style="margin:0">' + esc(a.nome) + '</h3></div><div class="mut">' + esc(a.municipio) + ", " + esc(a.provincia) + '</div><div class="ft">' + disp(a.livres_total, a.disponibilidade_em) + '</div><div class="p">' + (a.preco_desde != null ? "Desde " + kz(a.preco_desde) + " / noite" : "Preço sob consulta") + "</div></div></a></article>";
  }

  /* ---------- LISTA + FILTROS ---------- */
  function lista() {
    css();
    var P = Object.keys(ANG.mun);
    A.innerHTML = sw("a") + '<h1>Alojamento em Angola</h1><p class="mut" style="margin:0 0 6px">Hotéis, hospedarias, pensões e apartamentos turísticos.</p><div class="row" style="grid-template-columns:'+(U?"1fr 1fr":"1fr")+';margin:6px 0"><a class="btn out" href="#/alojamento-novo">Registar o meu estabelecimento</a>'+(U?'<a class="btn out" href="#/meus-alojamentos">Meus alojamentos</a>':"")+'</div><button class="btn out" id="ftg" type="button" style="width:100%;margin:8px 0" aria-expanded="false">Filtros</button>' +
      '<div class="rl"><form class="box fp" id="fp"><h2>Filtros</h2>' +
      '<div class="fld"><label for="ap">Província</label><select id="ap"><option value="">Todas</option>' + P.map(function (p) { return "<option>" + esc(p) + "</option>"; }).join("") + "</select></div>" +
      '<div class="fld"><label for="am">Município</label><input id="am" placeholder="Ex.: Talatona" list="aml" autocomplete="off"><datalist id="aml"></datalist></div>' +
      '<div class="fld"><label for="at">Categoria</label><select id="at"><option value="">Todas</option>' + Object.keys(TIPO).map(function (k) { return '<option value="' + k + '">' + TIPO[k] + "</option>"; }).join("") + "</select></div>" +
      '<div class="fld"><label>Preço por noite (Kz)</label><div class="row" style="grid-template-columns:1fr 1fr"><input id="a1" type="number" min="0" placeholder="Mínimo" aria-label="Preço mínimo"><input id="a2" type="number" min="0" placeholder="Máximo" aria-label="Preço máximo"></div></div>' +
      '<div class="fld"><label for="ac2">Hóspedes (capacidade)</label><input id="ac2" type="number" min="1" max="20" placeholder="Ex.: 2"></div>' +
      '<div class="fld"><label>Serviços</label><div class="alc" id="as">' + SERV.map(function (s) { return '<button type="button" aria-pressed="false" data-s="' + esc(s) + '">' + esc(s) + "</button>"; }).join("") + "</div></div>" +
      '<button class="btn" type="submit" style="width:100%">Pesquisar</button><button class="btn out" id="al" type="button" style="width:100%;margin-top:8px">Limpar</button></form>' +
      '<div><div class="mut" id="rc" style="margin-bottom:10px"></div><div class="grid" id="rs"></div><div class="pg" id="pg"></div></div></div>';
    var ap = $("ap"), am = $("am"), fp = $("fp");
    function mun() { $("aml").innerHTML = (ANG.mun[ap.value] || []).map(function (m) { return '<option value="' + esc(m) + '">'; }).join(""); }
    ap.value = F.prov || ""; am.value = F.mun || ""; $("at").value = F.tipo || ""; $("a1").value = F.pmin || ""; $("a2").value = F.pmax || ""; $("ac2").value = F.cap || "";
    [].forEach.call($("as").children, function (b) { b.setAttribute("aria-pressed", F.serv.indexOf(b.dataset.s) >= 0); });
    mun();
    ap.onchange = function () { mun(); if (am.value && (ANG.mun[ap.value] || []).indexOf(am.value) < 0) am.value = ""; };
    $("as").onclick = function (e) { var b = e.target.closest("button"); if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); };
    $("ftg").onclick = function () { var o = fp.classList.toggle("open"); this.setAttribute("aria-expanded", o); };
    fp.onsubmit = function (e) {
      e.preventDefault();
      F = { page: 1, prov: ap.value, mun: am.value.trim(), tipo: $("at").value, pmin: $("a1").value, pmax: $("a2").value, cap: $("ac2").value,
        serv: [].filter.call($("as").children, function (b) { return b.getAttribute("aria-pressed") === "true"; }).map(function (b) { return b.dataset.s; }) };
      fp.classList.remove("open"); pesquisa();
    };
    $("al").onclick = function () { F = { page: 1, serv: [] }; lista(); };
    pesquisa();
  }

  async function pesquisa() {
    var rs = $("rs"); if (!rs) return;
    rs.innerHTML = '<div class="box mut">A procurar…</div>';
    var cj = F.pmin || F.pmax || F.cap, p = F.page || 1,
      q = sb.from("alojamentos").select("id,tipo,nome," + (SEMLOGO ? "" : "logotipo,") + "provincia,municipio,preco_desde,livres_total,disponibilidade_em,alojamento_fotografias(caminho,ordem)" + (cj ? ",quartos!inner(id)" : ""), { count: "exact" }).eq("estado", "publicado")
        .order("ordem", { referencedTable: "alojamento_fotografias" }).limit(1, { referencedTable: "alojamento_fotografias" });
    if (F.prov) q = q.eq("provincia", F.prov);
    if (F.mun) q = q.ilike("municipio", "%" + F.mun.replace(/[%_,()]/g, "") + "%");
    if (F.tipo) q = q.eq("tipo", F.tipo);
    if (cj) {
      q = q.eq("quartos.ativo", true);
      if (F.pmin) q = q.gte("quartos.preco_noite", +F.pmin);
      if (F.pmax) q = q.lte("quartos.preco_noite", +F.pmax);
      if (F.cap) q = q.gte("quartos.capacidade", +F.cap);
    }
    if (F.serv.length) q = q.contains("servicos", F.serv);
    var r = await q.order("criado", { ascending: false }).range((p - 1) * PG, p * PG - 1);
    if (r.error && !SEMLOGO && /logotipo/i.test(r.error.message || "")) { SEMLOGO = true; return pesquisa(); }
    if (!$("rs")) return;
    if (r.error) { rs.innerHTML = '<div class="box msg">' + esc(falha(r.error)) + "</div>"; return; }
    var n = r.count || 0, pgs = Math.max(1, Math.ceil(n / PG));
    $("rc").textContent = n + (n === 1 ? " alojamento encontrado" : " alojamentos encontrados");
    rs.innerHTML = r.data.length ? r.data.map(card).join("") : '<div class="box mut">Ainda não há alojamentos com estes filtros.</div>';
    $("pg").innerHTML = pgs > 1 ? '<button type="button" data-p="' + (p - 1) + '"' + (p <= 1 ? " disabled" : "") + '>‹ Anterior</button><span class="mut" style="align-self:center">' + p + " / " + pgs + '</span><button type="button" data-p="' + (p + 1) + '"' + (p >= pgs ? " disabled" : "") + ">Seguinte ›</button>" : "";
    $("pg").onclick = function (e) { var b = e.target.closest("button[data-p]"); if (b && !b.disabled) { F.page = +b.dataset.p; pesquisa(); window.scrollTo(0, 0); } };
  }

  /* ---------- PÁGINA DO ESTABELECIMENTO ---------- */
  async function detalhe(id) {
    css();
    A.innerHTML = '<div class="box mut">A carregar…</div>';
    var r = await sb.from("alojamentos").select("*,alojamento_fotografias(caminho,ordem,quarto_id),quartos(id,nome,categoria,descricao,capacidade,unidades,preco_noite,caracteristicas,ativo,quarto_disponibilidade(livres,atualizado_em))").eq("id", id).maybeSingle();
    if (r.error || !r.data) {
      A.innerHTML = '<div class="box" style="text-align:center"><h1>' + (r.error ? "Não foi possível abrir" : "Alojamento não encontrado") + '</h1><p class="mut">' + esc(r.error ? falha(r.error) : "Pode ter sido removido ou ainda não estar publicado.") + '</p><a class="btn" href="#/alojamentos">Ver alojamentos</a></div>';
      return;
    }
    var a = r.data, fs = (a.alojamento_fotografias || []).slice().sort(function (x, y) { return x.ordem - y.ordem; }),
      qs = (a.quartos || []).filter(function (x) { return x.ativo; }).sort(function (x, y) { return (x.preco_noite == null) - (y.preco_noite == null) || x.preco_noite - y.preco_noite; });
    document.title = a.nome + " · Seu Novo Lar";
    A.innerHTML = '<div class="crumb"><a href="#/">Início</a> › <a href="#/alojamentos">Alojamento</a> › ' + esc(a.nome) + "</div>" +
      '<div class="alm ph" style="aspect-ratio:16/10">' + (fs[0] ? '<img id="amg" src="' + foto(fs[0].caminho) + '" alt="' + esc(a.nome) + '">' : "") + "</div>" +
      (fs.length > 1 ? '<div class="alg" id="ag">' + fs.map(function (f) { return '<img src="' + foto(f.caminho) + '" alt="" loading="lazy">'; }).join("") + "</div>" : "") +
      '<div class="box" style="margin-top:14px"><div style="display:flex;gap:12px;align-items:center">' + logo(a.logotipo, a.nome, 64) + '<div><span class="alchip">' + esc(TIPO[a.tipo] || "") + "</span><h1 style=\"margin:4px 0\">" + esc(a.nome) + '</h1></div></div><div class="mut" style="margin-top:6px">' + esc(a.municipio) + ", " + esc(a.provincia) + (a.endereco ? " · " + esc(a.endereco) : "") + '</div><div class="ft" style="margin-top:8px">' + disp(a.livres_total, a.disponibilidade_em) + '</div><div class="p" style="margin-top:4px">' + (a.preco_desde != null ? "Desde " + kz(a.preco_desde) + " / noite" : "Preço sob consulta") + "</div></div>" +
      '<button class="btn out" id="ash" type="button" style="width:100%;margin-bottom:12px">Partilhar este alojamento</button>' +
      '<div class="box" id="ct"><h2 style="margin-top:0">Contactos</h2><div id="ctb" class="mut">A carregar…</div></div>' +
      (a.descricao ? '<div class="box"><h2 style="margin-top:0">Sobre</h2><p style="white-space:pre-line;margin:0">' + esc(a.descricao) + "</p></div>" : "") +
      '<section style="margin-top:0"><h2>Quartos e preços</h2>' + (qs.length ? qs.map(function (x) {
        var d = x.quarto_disponibilidade; d = Array.isArray(d) ? d[0] : d;
        return '<div class="box" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h3 style="margin:0">' + esc(x.nome) + '</h3><div class="mut">' + esc(CAT[x.categoria] || "") + " · até " + x.capacidade + (x.capacidade === 1 ? " hóspede" : " hóspedes") + " · " + x.unidades + (x.unidades === 1 ? " unidade" : " unidades") + '</div></div><div class="p">' + (x.preco_noite != null ? kz(x.preco_noite) + " / noite" : "Preço sob consulta") + "</div></div>" +
          (x.descricao ? '<p style="margin:8px 0 0">' + esc(x.descricao) + "</p>" : "") +
          ((x.caracteristicas || []).length ? '<div style="margin-top:8px">' + x.caracteristicas.map(function (c) { return '<span class="alchip">' + esc(c) + "</span>"; }).join("") + "</div>" : "") +
          '<div style="margin-top:6px">' + disp(d ? d.livres : null, d && d.atualizado_em) + "</div></div>";
      }).join("") : '<div class="box mut">O estabelecimento ainda não registou quartos.</div>') + "</section>" +
      ((a.servicos || []).length ? '<div class="box"><h2 style="margin-top:0">Serviços</h2>' + a.servicos.map(function (s) { return '<span class="alchip">' + esc(s) + "</span>"; }).join("") + "</div>" : "") +
      '<p class="mut" style="margin:14px 0">A disponibilidade é informativa e deve ser confirmada diretamente com o estabelecimento. O Seu Novo Lar não faz reservas nem recebe pagamentos de alojamento.</p><button class="btn out" id="adn" type="button" style="width:100%">Denunciar este anúncio</button><div class="msg" id="adm" role="alert"></div>';
    if ($("ag")) $("ag").onclick = function (e) { if (e.target.tagName === "IMG" && $("amg")) $("amg").src = e.target.src; };
    ev(id, "visita");
    contacto(a);
    $("ash").onclick = function () { partilhar(a, fs, this); };
    if (typeof ldImg === "function") cartaoAloj(a, fs).then(function (b) { a._cb = b; }).catch(function () {});
    $("adn").onclick = async function () {
      if (typeof U === "undefined" || !U) { location.hash = "#/entrar"; return; }
      var m = prompt("Motivo da denúncia:"); if (!m) return;
      if (m.trim().length < 5) { alert("Explica o motivo em poucas palavras (mínimo 5 letras)."); return; }
      var x = await sb.from("alojamento_denuncias").insert({ alojamento_id: id, denunciante_id: U.id, motivo: m.trim().slice(0, 500) }), e = $("adm");
      e.className = "msg" + (x.error ? "" : " ok");
      e.textContent = x.error ? (x.error.code === "23505" ? "Já enviaste uma denúncia que está a ser analisada." : /row-level|policy/i.test(x.error.message) ? "Não é possível denunciar este anúncio." : x.error.message) : "Denúncia enviada. Uma denúncia não prova fraude; será analisada.";
    };
    if (typeof U !== "undefined" && U) {
      var pg = await sb.rpc("pode_gerir_alojamento", { p_id: id }), cr = A.querySelector(".crumb");
      if (pg.data === true && $("adn")) $("adn").remove();
      if (pg.data === true && cr && $("ctb")) {
        var bn = document.createElement("div"); bn.className = "box"; bn.style.cssText = "border:2px solid var(--g)";
        bn.innerHTML = "<b>Este estabelecimento é teu</b>" + (a.estado !== "publicado" ? '<div class="mut">Estado: ' + esc(a.estado) + "</div>" : "") + '<a class="btn" href="#/gerir-alojamento/' + id + '/disp" style="width:100%;margin-top:10px">Atualizar disponibilidade</a><div class="row" style="grid-template-columns:1fr 1fr;margin-top:8px"><a class="btn out" href="#/gerir-alojamento/' + id + '/quartos">Quartos e preços</a><a class="btn out" href="#/alojamento-editar/' + id + '">Editar dados</a></div>';
        cr.parentNode.insertBefore(bn, cr.nextSibling);
      }
    }
  }

  async function contacto(a) {
    var b = $("ctb"), r = await sb.rpc("obter_contacto_alojamento", { p_id: a.id }); if (!b) return;
    var c = r.data && r.data[0];
    if (r.error) { b.textContent = falha(r.error); return; }
    if (!c || (!c.whatsapp && !c.telefone)) {
      b.innerHTML = typeof ACESSO_LIVRE !== "undefined" && !ACESSO_LIVRE ? 'Para ver o contacto deste estabelecimento precisas de uma subscrição.<div style="margin-top:10px"><a class="btn" href="#/subscricao">Ver subscrição</a></div>' : "O estabelecimento ainda não indicou contactos.";
      return;
    }
    var link = location.origin + "/#/alojamento/" + a.id, msg = "Olá! Vi o alojamento \"" + a.nome + "\" no Seu Novo Lar (" + link + ") e tenho interesse. Há disponibilidade?",
      w = nr(c.whatsapp || c.telefone), t = nr(c.telefone || c.whatsapp);
    b.innerHTML = '<a class="btn" id="aw" target="_blank" rel="noopener" href="https://wa.me/' + w + "?text=" + encodeURIComponent(msg) + '" style="width:100%;font-size:17px">CONTACTAR PELO WHATSAPP</a>' +
      (t ? '<a class="btn out" id="at2" href="tel:+' + t + '" style="width:100%;margin-top:8px">Ligar: +' + t + "</a>" : "");
    $("aw").onclick = function () { ev(a.id, "whatsapp"); };
    if ($("at2")) $("at2").onclick = function () { ev(a.id, "telefone"); };
  }

  function hero() {
    var b = "display:inline-flex;align-items:center;gap:6px;padding:10px 16px;border-radius:999px;font-weight:600;text-decoration:none;";
    return '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px"><a href="#/" style="' + b + 'background:#fff;color:var(--gd)">' + ico("home") + 'Imóveis</a><a href="#/alojamentos" style="' + b + 'background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.55)">' + ico("bed") + 'Hotéis e Alojamento <span style="background:#FBBF24;color:#111827;border-radius:999px;font-size:11px;padding:1px 7px">Novo</span></a></div>';
  }
  async function home(el) {
    if (!el) return;
    var r = await sb.from("alojamentos").select("id,tipo,nome," + (SEMLOGO ? "" : "logotipo,") + "provincia,municipio,preco_desde,livres_total,disponibilidade_em,alojamento_fotografias(caminho,ordem)").eq("estado", "publicado")
      .order("ordem", { referencedTable: "alojamento_fotografias" }).limit(1, { referencedTable: "alojamento_fotografias" }).order("criado", { ascending: false }).limit(4);
    if (r.error && !SEMLOGO && /logotipo/i.test(r.error.message || "")) { SEMLOGO = true; return home(el); }
    if (!document.body.contains(el)) return;
    var lk = 'style="color:var(--g);font-weight:600"';
    if (r.error || !r.data || !r.data.length) {
      el.innerHTML = '<div class="box" style="margin-top:22px"><h2 style="margin:0 0 4px">Hotéis, hospedarias e pensões</h2><p class="mut" style="margin:0 0 12px">Encontra onde ficar em Angola, ou publica o teu estabelecimento de forma gratuita.</p><div class="row" style="grid-template-columns:1fr 1fr"><a class="btn" href="#/alojamentos">Ver alojamentos</a><a class="btn out" href="#/alojamento-novo">Registar o meu</a></div></div>';
      return;
    }
    el.innerHTML = '<div class="sh" style="margin-top:22px"><h2>Alojamento</h2><a href="#/alojamentos" ' + lk + '>Ver todos →</a></div><div class="grid">' + r.data.map(card).join("") + '</div><p class="mut" style="margin:10px 0 0">Tens um hotel, hospedaria ou pensão? <a href="#/alojamento-novo" ' + lk + '>Regista-o de forma gratuita</a>.</p>';
  }


  /* ---------- logótipo, perfil do anunciante e partilha com imagem ---------- */
  function avp(p) { return SB_URL + "/storage/v1/object/public/avatares/" + String(p).split("/").map(encodeURIComponent).join("/"); }
  function logo(p, nome, s) {
    var b = "width:" + s + "px;height:" + s + "px;border-radius:50%;flex:none;";
    return p ? '<img src="' + avp(p) + '" alt="" loading="lazy" style="' + b + 'object-fit:cover;border:1px solid var(--line)">'
      : '<span aria-hidden="true" style="' + b + 'background:var(--g);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:' + Math.round(s * .45) + 'px">' + esc(String(nome || "?").trim().charAt(0).toUpperCase()) + "</span>";
  }
  var PC = {}, PQ = 0;
  function avHtml(p, big) {
    var nm = p.nome || "Anunciante", im = logo(p.foto, nm, big ? 52 : 22),
      tag = [p.tipo_conta === "profissional" ? "Profissional" : "", p.verificado ? "Verificado ✓" : ""].filter(Boolean).join(" · ");
    return big ? '<div style="display:flex;align-items:center;gap:12px;margin:12px 0 0">' + im + "<div><b>" + esc(nm) + '</b><div class="mut">' + (tag || "Anunciante particular") + "</div></div></div>"
      : '<div style="display:flex;align-items:center;gap:8px;margin-top:8px;font-size:13px">' + im + '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><b>' + esc(nm) + "</b>" + (p.verificado ? " ✓" : "") + "</span></div>";
  }
  async function preenche() {
    var els = [].slice.call(document.querySelectorAll(".adv[data-u]:not([data-d])")).filter(function (e) { return e.dataset.u; });
    if (!els.length) return;
    var need = []; els.forEach(function (e) { if (!(e.dataset.u in PC) && need.indexOf(e.dataset.u) < 0) need.push(e.dataset.u); });
    for (var k = 0; k < need.length; k += 50) {
      var ch = need.slice(k, k + 50), r = await sb.rpc("perfis_publicos", { p_ids: ch });
      ch.forEach(function (id) { PC[id] = null; });
      if (!r.error) (r.data || []).forEach(function (p) { PC[p.id] = p; });
    }
    els.forEach(function (e) { e.dataset.d = "1"; var p = PC[e.dataset.u]; if (p) e.innerHTML = avHtml(p, e.classList.contains("adv-big")); });
  }
  if (typeof MutationObserver !== "undefined") new MutationObserver(function () { clearTimeout(PQ); PQ = setTimeout(preenche, 60); }).observe(document.documentElement, { childList: true, subtree: true });

  async function cartaoAloj(a, fs) {
    var W = 1080, H = 1350, PH = 780, F = "Inter,Arial,sans-serif", c = document.createElement("canvas"), x = c.getContext("2d"),
      ph = fs && fs[0] ? await ldImg(foto(fs[0].caminho), true) : null, lg = await ldImg("logo-escuro.png", false), em = a.logotipo ? await ldImg(avp(a.logotipo), true) : null;
    c.width = W; c.height = H; x.textBaseline = "alphabetic";
    function tx(t, px, wt, col, X, Y, max, al) {
      x.font = wt + " " + px + "px " + F; var s = px;
      while (x.measureText(t).width > max && s > px * .6) { s -= 4; x.font = wt + " " + s + "px " + F; }
      while (x.measureText(t).width > max && t.length > 4) t = t.slice(0, -2);
      if (x.measureText(t).width > max) return; x.fillStyle = col; x.textAlign = al || "left"; x.fillText(t, X, Y);
    }
    x.fillStyle = "#065F46"; x.fillRect(0, 0, W, H);
    if (ph) { var r = Math.max(W / ph.width, PH / ph.height), w = ph.width * r, h = ph.height * r; x.save(); x.beginPath(); x.rect(0, 0, W, PH); x.clip(); x.drawImage(ph, (W - w) / 2, (PH - h) / 2, w, h); x.restore(); }
    else { x.fillStyle = "#087F5B"; x.fillRect(0, 0, W, PH); }
    var g = x.createLinearGradient(0, PH - 220, 0, PH); g.addColorStop(0, "rgba(6,95,70,0)"); g.addColorStop(1, "rgba(6,95,70,1)"); x.fillStyle = g; x.fillRect(0, PH - 220, W, 220);
    var tg = (TIPO[a.tipo] || "Alojamento").toUpperCase(); x.font = "700 34px " + F; var tw = x.measureText(tg).width + 60;
    x.fillStyle = "#D1FAE5"; x.beginPath(); x.moveTo(82, 44); x.arcTo(48 + tw, 44, 48 + tw, 112, 34); x.arcTo(48 + tw, 112, 48, 112, 34); x.arcTo(48, 112, 48, 44, 34); x.arcTo(48, 44, 48 + tw, 44, 34); x.closePath(); x.fill();
    x.fillStyle = "#065F46"; x.textAlign = "left"; x.fillText(tg, 78, 91);
    if (em) { x.save(); x.beginPath(); x.arc(W - 120, 104, 70, 0, Math.PI * 2); x.closePath(); x.fillStyle = "#fff"; x.fill(); x.clip(); var q = Math.max(140 / em.width, 140 / em.height); x.drawImage(em, W - 120 - em.width * q / 2, 104 - em.height * q / 2, em.width * q, em.height * q); x.restore(); }
    tx(a.preco_desde != null ? "Desde " + kz(a.preco_desde) : "Preço sob consulta", 100, "800", "#FFFFFF", 64, 905, 952);
    tx(a.nome, 54, "700", "#FFFFFF", 64, 985, 952);
    tx((TIPO[a.tipo] || "Alojamento") + " · " + [a.municipio, a.provincia].filter(Boolean).join(", "), 38, "600", "#D1FAE5", 64, 1050, 952);
    if (a.livres_total != null) tx(a.livres_total > 0 ? a.livres_total + (a.livres_total === 1 ? " quarto livre" : " quartos livres") : "Sem quartos livres", 36, "500", "#FFFFFF", 64, 1112, 952);
    x.fillStyle = "#087F5B"; x.fillRect(64, 1180, 952, 3);
    if (lg) { var lh = 72, lw = lg.width * lh / lg.height; if (lw > 520) { lw = 520; lh = lg.height * lw / lg.width; } x.drawImage(lg, 64, 1215 + (72 - lh) / 2, lw, lh); } else tx("SEU NOVO LAR", 44, "800", "#FFFFFF", 64, 1265, 520);
    tx("Ver alojamento", 36, "700", "#6EE7B7", 1016, 1265, 360, "right");
    return new Promise(function (ok) { try { c.toBlob(ok, "image/jpeg", .88); } catch (e) { ok(null); } });
  }
  async function partilhar(a, fs, btn) {
    var u = location.origin + "/#/alojamento/" + a.id, t = a.nome + " · " + a.municipio + (a.preco_desde != null ? " · desde " + kz(a.preco_desde) + " / noite" : ""), txt = t + "\n" + u, ih = btn.textContent;
    try {
      if (!a._cb && typeof ldImg === "function") { btn.disabled = true; btn.textContent = "A preparar…"; a._cb = await cartaoAloj(a, fs); btn.disabled = false; btn.textContent = ih; }
      if (a._cb && navigator.share) {
        var f = new File([a._cb], "alojamento.jpg", { type: "image/jpeg" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          try { await navigator.share({ files: [f], text: txt }); return; }
          catch (e) { if (e && e.name === "AbortError") return; if (e && e.name === "NotAllowedError") { btn.textContent = "Toca outra vez para enviar"; return; } }
        }
      }
      if (navigator.share) { await navigator.share({ title: a.nome, text: t, url: u }); return; }
      await navigator.clipboard.writeText(txt); btn.textContent = "Link copiado ✓"; setTimeout(function () { btn.textContent = ih; }, 2000);
    } catch (e) { btn.disabled = false; if (btn.textContent === "A preparar…") btn.textContent = ih; }
  }

  window.ALOJ = { sw: sw, hero: hero, home: home, SERV: SERV, TIPO: TIPO, CAT: CAT, rota: function (h) {
    if (h === "/alojamentos") { lista(); return true; }
    if (h.indexOf("/alojamento/") === 0) { detalhe(h.slice(12)); return true; }
    return false;
  } };
})();
