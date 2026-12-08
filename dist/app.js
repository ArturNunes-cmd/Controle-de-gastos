/* ================= LOGIN ================= */
const Login = {
    iniciado: false,

    async iniciar() {
        $('btnOlho').addEventListener('click', () => this.alternarSenha());
        $('formLogin').addEventListener('submit', e => this.entrar(e));
        ['lEmail', 'lSenha'].forEach(id => $(id).addEventListener('input', () => this.limparErro()));
        $('btnSair').addEventListener('click', () => this.sair());
        Conta.iniciar();


        const { data, error } = await supabase.auth.getSession();

        if (error) {
            console.error('Erro ao verificar sessão:', error.message);
        }

        if (data?.session) {
            this.liberar(false);
        } else {
            $('lEmail').focus();
        }
    },

    alternarSenha() {
        const campo = $('lSenha'), mostrar = campo.type === 'password';
        campo.type = mostrar ? 'text' : 'password';
        $('btnOlho').classList.toggle('mostrando', mostrar);
        $('btnOlho').setAttribute('aria-pressed', mostrar);
        $('btnOlho').setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
        campo.focus();
    },

    limparErro() {
        $('loginErro').textContent = '';
        ['lEmail', 'lSenha'].forEach(id => $(id).classList.remove('invalid'));
    },

    erro(msg, campos) {
        $('loginErro').textContent = msg;
        campos.forEach(id => $(id).classList.add('invalid'));
        const box = $('loginBox');
        box.classList.remove('tremer');
        void box.offsetWidth;
        box.classList.add('tremer');
    },

    async entrar(e) {
        e.preventDefault();
        this.limparErro();

        const email = $('lEmail').value.trim().toLowerCase();
        const senha = $('lSenha').value;

        if (!email) return this.erro('Informe seu e-mail.', ['lEmail']);
        if (!senha) return this.erro('Informe sua senha.', ['lSenha']);

        const btn = $('btnEntrar');
        btn.classList.add('carregando');
        btn.disabled = true;

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password: senha
            });

            if (error) {
                let mensagem = 'Não foi possível entrar. Tente novamente.';
                if (error.message.includes('Invalid login credentials')) mensagem = 'E-mail ou senha incorretos.';
                else if (error.message.includes('Email not confirmed')) mensagem = 'Seu e-mail ainda não foi confirmado.';
                else if (error.message.includes('rate limit') || error.message.includes('Too many')) mensagem = 'Muitas tentativas. Aguarde um pouco e tente novamente.';
                this.erro(mensagem, ['lEmail', 'lSenha']);
                $('lSenha').select();
                return;
            }

            this.liberar(true);

        } catch (erro) {
            console.error('Erro no login:', erro);
            this.erro('Não foi possível conectar. Tente novamente.', ['lEmail']);
        } finally {
            btn.classList.remove('carregando');
            btn.disabled = false;
        }
    },

    liberar(animar) {
        const el = $('login');

        if (animar) {
            el.classList.add('saindo');
            setTimeout(() => el.hidden = true, 450);
        } else {
            el.hidden = true;
        }

        $('lSenha').value = '';

        const falha = err => {
            console.error('Erro ao carregar os dados:', err);
            alert('Não foi possível carregar seus dados.\n\n' + (err.message || err));
        };
        if (!this.iniciado) {
            this.iniciado = true;
            App.iniciar().catch(falha);
        } else {
            App.recarregar().then(() => App.mostrar('dashboard')).catch(falha); // novo login: busca os dados e volta ao dashboard
        }
    },

    async sair() {
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error('Erro ao sair:', error);
            alert('Não foi possível sair.\n\n' + error.message);
            return;
        }

        Estado.gastos = [];
        Estado.categorias = [];

        const el = $('login');
        el.hidden = false;
        void el.offsetWidth;
        el.classList.remove('saindo');

        $('lSenha').value = '';
        this.limparErro();
        Conta.mostrar('login');
        $('lEmail').focus();
    }
};

/* ================= APLICAÇÃO ================= */
const VIEWS = {
    dashboard: ['Dashboard', 'Resumo dos seus gastos no mês atual.'],
    gastos: ['Gastos', 'Cadastre, edite e filtre suas despesas.'],
    categorias: ['Categorias', 'Veja quanto você gastou em cada categoria.'],
    relatorios: ['Relatórios', 'Totais de gastos mês a mês.'],
    configuracoes: ['Configurações', 'Preferências e conexão da conta.']
};

const App = {
    async iniciar() {
        $('currentDate').textContent = new Date().toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        Estado.categorias = await CategoriasAPI.listar();
        GastosUI.iniciarFiltros();
        this.ligarEventos();
        await this.recarregar();
        this.mostrar('dashboard');
    },

    async recarregar() {
        Estado.categorias = await CategoriasAPI.listar();
        Estado.gastos = await GastosAPI.listar();
        GastosUI.atualizarAnos();
        GastosUI.renderTabela();
        Dashboard.atualizar();
        Graficos.atualizar();
    },

    mostrar(nome) {
        document.querySelectorAll('.view').forEach(v =>
            v.classList.toggle('active', v.id === 'view-' + nome)
        );

        document.querySelectorAll('.nav-item').forEach(b =>
            b.classList.toggle('active', b.dataset.view === nome)
        );

        $('pageTitle').textContent = VIEWS[nome][0];
        $('pageDesc').textContent = VIEWS[nome][1];
        this.fecharMenu();
    },

    fecharMenu() {
        $('sidebar').classList.remove('open');
        $('backdrop').classList.remove('show');
    },

    ligarEventos() {
        document.querySelectorAll('.nav-item[data-view]').forEach(b =>
            b.addEventListener('click', () => this.mostrar(b.dataset.view))
        );

        $('menuBtn').addEventListener('click', () => {
            $('sidebar').classList.add('open');
            $('backdrop').classList.add('show');
        });

        $('backdrop').addEventListener('click', () => this.fecharMenu());
        $('btnNovo').addEventListener('click', () => GastosUI.abrirModal());
        $('btnFechar').addEventListener('click', () => GastosUI.fecharModal());
        $('btnCancelar').addEventListener('click', () => GastosUI.fecharModal());

        $('modal').addEventListener('click', e => {
            if (e.target === $('modal')) GastosUI.fecharModal();
        });

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                GastosUI.fecharModal();
                CategoriasUI.fecharModal();
            }
        });

        $('fPeriodo').addEventListener('change', () => {
            Graficos.renderRosca();
            Dashboard.renderCards();
        });

        CategoriasUI.iniciar();
        $('formGasto').addEventListener('submit', e => GastosUI.salvar(e));
    }
};

document.addEventListener('DOMContentLoaded', () => Login.iniciar());