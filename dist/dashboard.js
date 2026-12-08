/* Indicadores e telas de análise (Dashboard, Categorias, Relatórios) */
const Dashboard = {
  atualizar() { this.renderCards(); this.renderCategorias(); this.renderRelatorios(); this.renderGuia(); },
  /* Aviso para quem ainda não tem categorias ou gastos (conta nova) */
  renderGuia() {
    const semCategorias = Estado.categorias.length === 0, semGastos = Estado.gastos.length === 0;
    const box = $('guiaInicio');
    box.hidden = !(semCategorias || semGastos);
    if (box.hidden) return;
    if (semCategorias) {
      $('guiaTitulo').textContent = 'Bem-vindo ao FinControl!';
      $('guiaTexto').textContent = 'Para começar, crie sua primeira categoria (por exemplo: Alimentação, Transporte ou Moradia). Depois, cadastre seu primeiro gasto.';
      $('guiaBtn').textContent = '+ Criar categoria';
      $('guiaBtn').onclick = () => CategoriasUI.abrirModal();
    } else {
      $('guiaTitulo').textContent = 'Agora cadastre seu primeiro gasto';
      $('guiaTexto').textContent = 'Sua categoria já está pronta. Registre uma despesa para ver os totais e gráficos do painel.';
      $('guiaBtn').textContent = '+ Novo gasto';
      $('guiaBtn').onclick = () => GastosUI.abrirModal();
    }
  },
  renderCards() {
    const chave = Graficos.mesAtualChave();
    const doMes = Estado.gastos.filter(g => Util.mesChave(g.data_gasto) === chave);
    $('kpiTotal').textContent = Util.moeda(doMes.reduce((s, g) => s + Number(g.valor), 0));
    $('kpiQtd').textContent = doMes.length;
    const periodo = $('fPeriodo').value, doPeriodo = Estado.gastos.filter(g => Util.noPeriodo(g.data_gasto, periodo));
    const rotulos = { geral: 'todo o período', mes: 'mês atual', '6meses': 'últimos 6 meses', ano: 'ano atual' };
    $('kpiTopLabel').textContent = `Categoria com maior volume (${rotulos[periodo]})`;
    const totais = Estado.categorias.map(c => ({ c, t: doPeriodo.filter(g => g.categoria_id === c.id).reduce((s, g) => s + Number(g.valor), 0) })).sort((a, b) => b.t - a.t);
    const top = totais[0];
    $('kpiTop').textContent = top && top.t > 0 ? top.c.nome : '—';
    $('kpiTopValor').textContent = top && top.t > 0 ? Util.moeda(top.t) : 'Sem gastos neste período';
  },
  renderCategorias() {
    $('tbodyCategorias').innerHTML = Estado.categorias.map(c => {
      const gs = Estado.gastos.filter(g => g.categoria_id === c.id);
      return `<tr><td><span class="dot" style="background:${c.cor_hex}"></span>${Util.esc(c.nome)}</td><td class="num">${gs.length}</td><td class="num">${Util.moeda(gs.reduce((s, g) => s + Number(g.valor), 0))}</td>
        <td class="actions"><button class="link-btn" data-acao="editar" data-id="${c.id}">Editar</button><button class="link-btn danger" data-acao="excluir" data-id="${c.id}">Excluir</button></td></tr>`;
    }).join('');
  },
  renderRelatorios() {
    const porMes = {};
    Estado.gastos.forEach(g => { const k = Util.mesChave(g.data_gasto); (porMes[k] ||= { qtd: 0, total: 0 }); porMes[k].qtd++; porMes[k].total += Number(g.valor); });
    const chaves = Object.keys(porMes).sort().reverse();
    $('emptyRelatorios').style.display = chaves.length ? 'none' : 'block';
    $('tbodyRelatorios').innerHTML = chaves.map(k => {
      const [a, m] = k.split('-');
      return `<tr><td style="text-transform:capitalize">${Util.nomeMes(+m - 1)} de ${a}</td><td class="num">${porMes[k].qtd}</td><td class="num">${Util.moeda(porMes[k].total)}</td></tr>`;
    }).join('');
  }
};

/* Cadastro, edição e exclusão de categorias */
const CategoriasUI = {
  iniciar() {
    $('btnNovaCat').addEventListener('click', () => this.abrirModal());
    $('btnCatFechar').addEventListener('click', () => this.fecharModal());
    $('btnCatCancelar').addEventListener('click', () => this.fecharModal());
    $('modalCat').addEventListener('click', e => { if (e.target === $('modalCat')) this.fecharModal(); });
    $('formCat').addEventListener('submit', e => this.salvar(e));
    $('tbodyCategorias').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.acao === 'editar') this.abrirModal(+b.dataset.id);
      if (b.dataset.acao === 'excluir') this.excluir(+b.dataset.id);
    });
  },
  abrirModal(id = null) {
    Estado.editandoCatId = id;
    const c = id !== null && Util.categoria(id);
    $('modalCatTitulo').textContent = c ? 'Editar categoria' : 'Nova categoria';
    $('cNome').value = c ? c.nome : '';
    $('cCor').value = c ? c.cor_hex : '#6D4AFF';
    this.limparErro();
    $('modalCat').hidden = false; $('cNome').focus();
  },
  fecharModal() { $('modalCat').hidden = true; },
  limparErro() { document.querySelector('.err[data-for="nome"]').textContent = ''; $('cNome').classList.remove('invalid'); },
  validarNome(nome) {
    if (nome.length < 2) return 'Informe um nome com pelo menos 2 caracteres.';
    const repetida = Estado.categorias.some(c => c.id !== Estado.editandoCatId && c.nome.toLowerCase() === nome.toLowerCase());
    return repetida ? 'Já existe uma categoria com esse nome.' : '';
  },
  async salvar(e) {
    e.preventDefault();
    this.limparErro();
    const nome = $('cNome').value.trim(), erro = this.validarNome(nome);
    if (erro) { document.querySelector('.err[data-for="nome"]').textContent = erro; $('cNome').classList.add('invalid'); return; }
    const dados = { nome, cor_hex: $('cCor').value.toUpperCase() };
    if (Estado.editandoCatId !== null) await CategoriasAPI.atualizar(Estado.editandoCatId, dados); else await CategoriasAPI.criar(dados);
    this.fecharModal(); await App.recarregar();
  },
  async excluir(id) {
    const c = Util.categoria(id), emUso = Estado.gastos.filter(g => g.categoria_id === id).length;
    if (emUso) { alert(`Não é possível excluir "${c.nome}": ela tem ${emUso} gasto(s) cadastrado(s). Mude a categoria desses gastos ou exclua-os primeiro.`); return; }
    if (!confirm(`Excluir a categoria "${c.nome}"?`)) return;
    await CategoriasAPI.excluir(id); await App.recarregar();
  }
};