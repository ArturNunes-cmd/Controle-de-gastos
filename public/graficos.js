/* Gráficos (Chart.js) */
const Graficos = {
  rosca: null, barras: null,
  mesAtualChave() { return Util.hojeISO().slice(0, 7); },
  atualizar() { this.renderRosca(); this.renderBarras(); },
  renderRosca() {
    const doPeriodo = Estado.gastos.filter(g => Util.noPeriodo(g.data_gasto, $('fPeriodo').value));
    const cats = Estado.categorias.map(c => ({ c, total: doPeriodo.filter(g => g.categoria_id === c.id).reduce((s, g) => s + Number(g.valor), 0) })).filter(x => x.total > 0);
    $('emptyRosca').style.display = cats.length ? 'none' : 'flex';
    $('chartRosca').style.display = cats.length ? 'block' : 'none';
    if (this.rosca) this.rosca.destroy();
    if (!cats.length) return;
    this.rosca = new Chart($('chartRosca'), {
      type: 'doughnut',
      data: { labels: cats.map(x => x.c.nome), datasets: [{ data: cats.map(x => x.total), backgroundColor: cats.map(x => x.c.cor_hex), borderWidth: 2, borderColor: '#fff' }] },
      options: { maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom' }, tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${Util.moeda(ctx.parsed)}` } } } }
    });
  },
  ultimosMeses(qtd = 6) {
    const hoje = new Date();
    return Array.from({ length: qtd }, (_, i) => {
      const d = new Date(hoje.getFullYear(), hoje.getMonth() - (qtd - 1 - i), 1);
      return { chave: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, rotulo: d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }) };
    });
  },
  renderBarras() {
    const meses = this.ultimosMeses();
    const totais = meses.map(m => Estado.gastos.filter(g => Util.mesChave(g.data_gasto) === m.chave).reduce((s, g) => s + Number(g.valor), 0));
    const tem = totais.some(t => t > 0);
    $('emptyBarras').style.display = tem ? 'none' : 'flex';
    $('chartBarras').style.display = tem ? 'block' : 'none';
    if (this.barras) this.barras.destroy();
    if (!tem) return;
    this.barras = new Chart($('chartBarras'), {
      type: 'bar',
      data: { labels: meses.map(m => m.rotulo), datasets: [{ data: totais, backgroundColor: '#6D4AFF', borderRadius: 6 }] },
      options: {
        maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ' ' + Util.moeda(ctx.parsed.y) } } },
        scales: { y: { beginAtZero: true, ticks: { callback: v => Util.moeda(v) }, grid: { color: '#E8E8EF' } }, x: { grid: { display: false } } }
      }
    });
  }
};