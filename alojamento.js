/* Seu Novo Lar · ALOJAMENTO · parte pública (pesquisa, página do estabelecimento, WhatsApp).
   Usa o cliente Supabase e os ajudantes do index.html (sb, A, esc, kz, tAttr, foto). Não altera nada de imóveis. */
(function () {
  var TIPO = { hotel: "Hotel", hospedaria: "Hospedaria", pensao: "Pensão", apartamento_turistico: "Apartamento turístico" },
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
  function falha(e) { return /(relation|schema cache|does not exist|42P01|PGRST)/i.test((e.message || "") + (e.code || "")) ? "Esta secção ainda não está ativa. Volta daqui a pouco." : e.message; }
  function nr(n) { var d = String(n || "").replace(/\D/g, ""); if (d.indexOf("00") === 0) d = d.slice(2); return d.length === 9 ? "244" + d : d; }

  function card(a) {
    var f = (a.alojamento_fotografias || [])[0];
    return '<article class="pc"><a class="pl" href="#/alojamento/' + a.id + '"><div class="ph">' + (f ? "<img " + tAttr(f.caminho) + ' loading="lazy" decoding="async" alt="">' : "") + '<span class="tag">' + esc(TIPO[a.tipo] || "") + '</span></div><div class="cb"><h3>' + esc(a.nome) + '</h3><div class="mut">' + esc(a.municipio) + ", " + esc(a.provincia) + '</div><div class="ft">' + disp(a.livres_total, a.disponibilidade_em) + '</div><div class="p">' + (a.preco_desde != null ? "Desde " + kz(a.preco_desde) + " / noite" : "Preço sob consulta") + "</div></div></a></article>";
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
      q = sb.from("alojamentos").select("id,tipo,nome,provincia,municipio,preco_desde,livres_total,disponibilidade_em,alojamento_fotografias(caminho,ordem)" + (cj ? ",quartos!inner(id)" : ""), { count: "exact" }).eq("estado", "publicado")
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
      '<div class="box" style="margin-top:14px"><span class="alchip">' + esc(TIPO[a.tipo] || "") + "</span><h1 style=\"margin:4px 0\">" + esc(a.nome) + '</h1><div class="mut">' + esc(a.municipio) + ", " + esc(a.provincia) + (a.endereco ? " · " + esc(a.endereco) : "") + '</div><div class="ft" style="margin-top:8px">' + disp(a.livres_total, a.disponibilidade_em) + '</div><div class="p" style="margin-top:4px">' + (a.preco_desde != null ? "Desde " + kz(a.preco_desde) + " / noite" : "Preço sob consulta") + "</div></div>" +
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
    $("ash").onclick = async function () {
      var b = this, u = location.origin + "/#/alojamento/" + id, t = a.nome + " · " + a.municipio + (a.preco_desde != null ? " · desde " + kz(a.preco_desde) + " / noite" : "");
      try {
        if (navigator.share) { await navigator.share({ title: a.nome, text: t, url: u }); return; }
        await navigator.clipboard.writeText(t + "\n" + u); b.textContent = "Link copiado ✓"; setTimeout(function () { b.textContent = "Partilhar este alojamento"; }, 2000);
      } catch (e) {}
    };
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
    var r = await sb.from("alojamentos").select("id,tipo,nome,provincia,municipio,preco_desde,livres_total,disponibilidade_em,alojamento_fotografias(caminho,ordem)").eq("estado", "publicado")
      .order("ordem", { referencedTable: "alojamento_fotografias" }).limit(1, { referencedTable: "alojamento_fotografias" }).order("criado", { ascending: false }).limit(4);
    if (!document.body.contains(el)) return;
    var lk = 'style="color:var(--g);font-weight:600"';
    if (r.error || !r.data || !r.data.length) {
      el.innerHTML = '<div class="box" style="margin-top:22px"><h2 style="margin:0 0 4px">Hotéis, hospedarias e pensões</h2><p class="mut" style="margin:0 0 12px">Encontra onde ficar em Angola, ou publica o teu estabelecimento de forma gratuita.</p><div class="row" style="grid-template-columns:1fr 1fr"><a class="btn" href="#/alojamentos">Ver alojamentos</a><a class="btn out" href="#/alojamento-novo">Registar o meu</a></div></div>';
      return;
    }
    el.innerHTML = '<div class="sh" style="margin-top:22px"><h2>Alojamento</h2><a href="#/alojamentos" ' + lk + '>Ver todos →</a></div><div class="grid">' + r.data.map(card).join("") + '</div><p class="mut" style="margin:10px 0 0">Tens um hotel, hospedaria ou pensão? <a href="#/alojamento-novo" ' + lk + '>Regista-o de forma gratuita</a>.</p>';
  }

  window.ALOJ = { sw: sw, hero: hero, home: home, SERV: SERV, TIPO: TIPO, CAT: CAT, rota: function (h) {
    if (h === "/alojamentos") { lista(); return true; }
    if (h.indexOf("/alojamento/") === 0) { detalhe(h.slice(12)); return true; }
    return false;
  } };
})();
