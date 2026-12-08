if (!window.supabase || typeof window.supabase.from !== 'function') {
  throw new Error('Cliente Supabase não foi inicializado. Confira se supabase.js carregou antes deste arquivo.');
}

const Estado = {
  categorias: [],
  gastos: [],
  editandoId: null,
  editandoCatId: null
};

/* ================= CATEGORIAS API ================= */

const CategoriasAPI = {
  async listar() {
    const { data, error } = await window.supabase
      .from('categorias')
      .select('*')
      .order('id');

    if (error) throw error;

    return data || [];
  },

  async criar(dados) {
    const { data: { user }, error: erroUsuario } =
      await window.supabase.auth.getUser();

    if (erroUsuario) throw erroUsuario;
    if (!user) throw new Error('Usuário não autenticado.');

    const { data, error } = await window.supabase
      .from('categorias')
      .insert({
        ...dados,
        user_id: user.id
      })
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async atualizar(id, dados) {
    const { data: { user }, error: erroUsuario } =
      await window.supabase.auth.getUser();

    if (erroUsuario) throw erroUsuario;
    if (!user) throw new Error('Usuário não autenticado.');

    const { data, error } = await window.supabase
      .from('categorias')
      .update(dados)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async excluir(id) {
    const { data: { user }, error: erroUsuario } =
      await window.supabase.auth.getUser();

    if (erroUsuario) throw erroUsuario;
    if (!user) throw new Error('Usuário não autenticado.');

    const { error } = await window.supabase
      .from('categorias')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;
  }
};

/* ================= GASTOS API ================= */

const GastosAPI = {
  async listar() {
    const { data, error } = await window.supabase
      .from('gastos')
      .select('*')
      .order('data_gasto', { ascending: false });

    if (error) throw error;

    return data || [];
  },

  async criar(dados) {
    const { data: { user }, error: erroUsuario } =
      await window.supabase.auth.getUser();

    if (erroUsuario) throw erroUsuario;

    if (!user) {
      throw new Error('Usuário não autenticado.');
    }

    const { data, error } = await window.supabase
      .from('gastos')
      .insert({
        ...dados,
        user_id: user.id
      })
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async atualizar(id, dados) {
    const { data: { user }, error: erroUsuario } =
      await window.supabase.auth.getUser();

    if (erroUsuario) throw erroUsuario;

    if (!user) {
      throw new Error('Usuário não autenticado.');
    }

    const { data, error } = await window.supabase
      .from('gastos')
      .update(dados)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async excluir(id) {
    const { data: { user }, error: erroUsuario } =
      await window.supabase.auth.getUser();

    if (erroUsuario) throw erroUsuario;

    if (!user) {
      throw new Error('Usuário não autenticado.');
    }

    const { error } = await window.supabase
      .from('gastos')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;
  }
};

/* ================= UTILITÁRIOS ================= */

const Util = {
  moeda: v => Number(v).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }),

  data: iso => iso.split('-').reverse().join('/'),

  mesChave: iso => iso.slice(0, 7),

  hojeISO() {
    const d = new Date();

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  },

  categoria: id =>
    Estado.categorias.find(c => String(c.id) === String(id)),

  esc: s => String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c])),

  noPeriodo(iso, periodo) {
    const hoje = new Date();
    const mesAtual = Util.hojeISO().slice(0, 7);

    if (periodo === 'mes') {
      return Util.mesChave(iso) === mesAtual;
    }

    if (periodo === 'ano') {
      return iso.slice(0, 4) === String(hoje.getFullYear());
    }

    if (periodo === '6meses') {
      const ini = new Date(
        hoje.getFullYear(),
        hoje.getMonth() - 5,
        1
      );

      return Util.mesChave(iso) >=
        `${ini.getFullYear()}-${String(ini.getMonth() + 1).padStart(2, '0')}`;
    }

    return true;
  },

  nomeMes: i =>
    new Date(2000, i, 1).toLocaleDateString('pt-BR', {
      month: 'long'
    })
};

/* ================= CAMPOS DO MODAL ================= */

const MODAL_CAMPOS = {
  descricao: 'fDescricao',
  valor: 'fValor',
  categoria: 'fCategoria',
  data: 'fData'
};

const $ = id => document.getElementById(id);

/* ================= INTERFACE DE GASTOS ================= */

const GastosUI = {

  iniciarFiltros() {
    const hoje = new Date();

    $('fMes').innerHTML =
      '<option value="">Todos</option>' +
      Array.from({ length: 12 }, (_, i) =>
        `<option value="${i + 1}">${Util.nomeMes(i)}</option>`
      ).join('');

    $('fMes').value = hoje.getMonth() + 1;

    this.atualizarAnos();

    $('fAno').value = hoje.getFullYear();

    ['fMes', 'fAno', 'fOrdem'].forEach(id => {
      $(id).addEventListener('change', () => this.renderTabela());
    });

    $('tbodyGastos').addEventListener('click', e => {
      const b = e.target.closest('button');

      if (!b) return;

      if (b.dataset.acao === 'editar') {
        this.abrirModal(b.dataset.id);
      }

      if (b.dataset.acao === 'excluir') {
        this.excluir(b.dataset.id);
      }
    });
  },

  atualizarAnos() {
    const atual = $('fAno').value;

    const anos = new Set([
      new Date().getFullYear(),
      ...Estado.gastos.map(g => +g.data_gasto.slice(0, 4))
    ]);

    $('fAno').innerHTML =
      '<option value="">Todos</option>' +
      [...anos]
        .sort((a, b) => b - a)
        .map(a => `<option>${a}</option>`)
        .join('');

    $('fAno').value = atual;
  },

  filtrados() {
    const mes = $('fMes').value;
    const ano = $('fAno').value;

    const [campo, dir] = $('fOrdem').value.split('-');

    const lista = Estado.gastos.filter(g =>
      (!ano || g.data_gasto.slice(0, 4) === ano) &&
      (!mes || +g.data_gasto.slice(5, 7) === +mes)
    );

    const chave = campo === 'data'
      ? g => g.data_gasto
      : g => Number(g.valor);

    lista.sort((a, b) =>
      (chave(a) > chave(b) ? 1 : chave(a) < chave(b) ? -1 : 0) *
      (dir === 'asc' ? 1 : -1)
    );

    return lista;
  },

  renderTabela() {
    const lista = this.filtrados();

    $('tbodyGastos').innerHTML = lista.map(g => {
      const c = Util.categoria(g.categoria_id);

      return `
        <tr>
          <td>${Util.esc(g.descricao)}</td>
          <td>
            <span class="dot" style="background:${c?.cor_hex || '#999'}"></span>
            ${Util.esc(c?.nome || 'Categoria não encontrada')}
          </td>
          <td>${Util.data(g.data_gasto)}</td>
          <td class="num">${Util.moeda(g.valor)}</td>
          <td class="actions">
            <button class="link-btn"
              data-acao="editar"
              data-id="${g.id}">
              Editar
            </button>

            <button class="link-btn danger"
              data-acao="excluir"
              data-id="${g.id}">
              Excluir
            </button>
          </td>
        </tr>
      `;
    }).join('');

    const vazio = $('emptyGastos');

    vazio.style.display = lista.length ? 'none' : 'block';

    vazio.textContent = Estado.gastos.length
      ? 'Nenhum gasto neste filtro.'
      : 'Você ainda não cadastrou gastos. Clique em "+ Novo gasto" para começar.';
  },

  abrirModal(id = null) {
    Estado.editandoId = id;

    const g = id
      ? Estado.gastos.find(x => String(x.id) === String(id))
      : null;

    $('modalTitulo').textContent =
      g ? 'Editar gasto' : 'Novo gasto';

    $('fDescricao').value = g ? g.descricao : '';
    $('fValor').value = g ? g.valor : '';

    $('fCategoria').innerHTML =
      '<option value="">Selecione</option>' +
      Estado.categorias.map(c =>
        `<option value="${c.id}">${Util.esc(c.nome)}</option>`
      ).join('');

    $('fCategoria').value = g ? g.categoria_id : '';

    $('fData').value = g
      ? g.data_gasto
      : Util.hojeISO();

    this.limparErros();

    $('modal').hidden = false;
    $('fDescricao').focus();
  },

  fecharModal() {
    $('modal').hidden = true;
  },

  limparErros() {
    document.querySelectorAll('.err').forEach(e => {
      e.textContent = '';
    });

    Object.values(MODAL_CAMPOS).forEach(id => {
      $(id).classList.remove('invalid');
    });
  },

  validar() {
    this.limparErros();

    const erros = {};

    const v = {
      descricao: $('fDescricao').value.trim(),
      valor: parseFloat($('fValor').value),
      categoria: +$('fCategoria').value,
      data: $('fData').value
    };

    if (v.descricao.length < 2) {
      erros.descricao =
        'Informe uma descrição com pelo menos 2 caracteres.';
    }

    if (!(v.valor > 0) || !Number.isFinite(v.valor)) {
      erros.valor = 'Informe um valor maior que zero.';
    }

    if (!v.categoria) {
      erros.categoria = 'Selecione uma categoria.';
    }

    if (!v.data) {
      erros.data = 'Informe a data do gasto.';
    }

    Object.entries(erros).forEach(([k, msg]) => {
      const campoErro =
        document.querySelector(`.err[data-for="${k}"]`);

      if (campoErro) campoErro.textContent = msg;

      $(MODAL_CAMPOS[k]).classList.add('invalid');
    });

    return Object.keys(erros).length ? null : v;
  },

  async salvar(e) {
    e.preventDefault();

    const v = this.validar();

    if (!v) return;

    const btn = e.submitter;

    if (btn) btn.disabled = true;

    try {
      const dados = {
        descricao: v.descricao,
        valor: Math.round(v.valor * 100) / 100,
        categoria_id: v.categoria,
        data_gasto: v.data
      };

      if (Estado.editandoId) {
        await GastosAPI.atualizar(Estado.editandoId, dados);
      } else {
        await GastosAPI.criar(dados);
      }

      this.fecharModal();

      await App.recarregar();

    } catch (erro) {
      console.error('Erro ao salvar gasto:', erro);

      alert(
        'Não foi possível salvar o gasto.\n\n' +
        erro.message
      );

    } finally {
      if (btn) btn.disabled = false;
    }
  },

  async excluir(id) {
    if (!confirm('Excluir este gasto? Essa ação não pode ser desfeita.')) {
      return;
    }

    try {
      await GastosAPI.excluir(id);

      await App.recarregar();

    } catch (erro) {
      console.error('Erro ao excluir gasto:', erro);

      alert(
        'Não foi possível excluir o gasto.\n\n' +
        erro.message
      );
    }
  }
};