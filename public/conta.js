/* Cadastro de novos usuários.
   Usa o cliente Supabase já existente (window.supabase, criado em supabase.js).
   Depende de: gastos.js ($) e app.js (Login) — carregados pelo index.html.
   Carregue este arquivo ANTES de app.js. */
const Conta = {
    TELAS: { login: 'loginBox', cadastro: 'cadastroBox' },
    SENHA_MIN: 6, // mínimo padrão do Supabase Auth (Authentication > Providers > Email)
    CAMPOS: ['cadNome', 'cadEmail', 'cadSenha', 'cadSenha2'],
    iniciado: false,

    urlRetorno() {
        return window.location.origin + window.location.pathname;
    },

    emailValido(e) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
    },

    iniciar() {
        if (this.iniciado) return;
        this.iniciado = true;

        // Botões de mostrar/ocultar senha nos campos novos (mesmo visual do login)
        document.querySelectorAll('#login input[data-olho]').forEach(input => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'olho';
            b.setAttribute('aria-label', 'Mostrar senha');
            b.setAttribute('aria-pressed', 'false');
            b.innerHTML =
                '<svg class="aberto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>' +
                '<svg class="fechado" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10c2.6 4.4 15.4 4.4 18 0"/><path d="M12 14.6V17M7 13.6l-1.6 2.2M17 13.6l1.6 2.2"/></svg>';
            b.addEventListener('click', () => {
                const mostrar = input.type === 'password';
                input.type = mostrar ? 'text' : 'password';
                b.classList.toggle('mostrando', mostrar);
                b.setAttribute('aria-pressed', mostrar);
                b.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
                input.focus();
            });
            input.parentElement.appendChild(b);
        });

        // Navegação entre login e cadastro (links com data-ir)
        document.querySelectorAll('#login [data-ir]').forEach(el =>
            el.addEventListener('click', () => this.mostrar(el.dataset.ir))
        );

        $('formCadastro').addEventListener('submit', e => this.cadastrar(e));
        this.CAMPOS.forEach(id => $(id).addEventListener('input', () => this.limparErro()));
        ['lEmail', 'lSenha'].forEach(id => $(id).addEventListener('input', () => { $('loginOk').textContent = ''; }));
    },

    /* ---------- Telas ---------- */

    mostrar(nome, { ok = '' } = {}) {
        Object.entries(this.TELAS).forEach(([k, id]) => { $(id).hidden = k !== nome; });

        document.querySelectorAll('#login .login-erro, #login .login-ok').forEach(p => { p.textContent = ''; });
        document.querySelectorAll('#login input.invalid').forEach(i => i.classList.remove('invalid'));

        // Limpa o formulário de cadastro e volta os campos de senha para "oculto"
        $('formCadastro').reset();
        document.querySelectorAll('#login input[data-olho]').forEach(i => {
            i.type = 'password';
            const b = i.parentElement.querySelector('.olho');
            if (b) { b.classList.remove('mostrando'); b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Mostrar senha'); }
        });

        if (ok) $('loginOk').textContent = ok;

        const alvo = (nome === 'login' && $('lEmail').value)
            ? $('lSenha')
            : $(this.TELAS[nome]).querySelector('input');
        if (alvo) alvo.focus();
    },

    erro(msg, campos = []) {
        $('cadErro').textContent = msg;
        campos.forEach(id => $(id).classList.add('invalid'));
        const box = $('cadastroBox');
        box.classList.remove('tremer');
        void box.offsetWidth;
        box.classList.add('tremer');
    },

    limparErro() {
        $('cadErro').textContent = '';
        this.CAMPOS.forEach(id => $(id).classList.remove('invalid'));
    },

    /* ---------- Cadastro ---------- */

    async cadastrar(e) {
        e.preventDefault();
        this.limparErro();

        const nome = $('cadNome').value.trim();
        const email = $('cadEmail').value.trim().toLowerCase();
        const senha = $('cadSenha').value;
        const senha2 = $('cadSenha2').value;

        if (!nome || !email || !senha || !senha2) {
            const vazios = [['cadNome', nome], ['cadEmail', email], ['cadSenha', senha], ['cadSenha2', senha2]]
                .filter(([, v]) => !v).map(([id]) => id);
            return this.erro('Preencha todos os campos.', vazios);
        }
        if (nome.length < 2) return this.erro('Informe seu nome.', ['cadNome']);
        if (!this.emailValido(email)) return this.erro('Informe um e-mail válido.', ['cadEmail']);
        if (senha.length < this.SENHA_MIN) return this.erro(`A senha deve ter pelo menos ${this.SENHA_MIN} caracteres.`, ['cadSenha']);
        if (senha !== senha2) return this.erro('As senhas não são iguais.', ['cadSenha', 'cadSenha2']);

        const btn = $('btnCadastrar');
        btn.classList.add('carregando');
        btn.disabled = true;

        try {
            const { data, error } = await window.supabase.auth.signUp({
                email,
                password: senha,
                options: {
                    data: { nome },                       // guardado em user_metadata (nenhuma tabela alterada)
                    emailRedirectTo: this.urlRetorno()    // precisa estar em Redirect URLs no Supabase
                }
            });

            if (error) return this.erro(this.mensagemCadastro(error));

            // Confirmação de e-mail desativada: o Supabase já devolve a sessão.
            if (data?.session) {
                this.mostrar('login');
                Login.liberar(true);
                return;
            }

            // Confirmação de e-mail ativada. Mensagem neutra: não revela se o e-mail já existia.
            $('lEmail').value = email;
            this.mostrar('login', { ok: 'Cadastro recebido! Verifique seu e-mail (e a caixa de spam) para confirmar a conta e depois faça login.' });

        } catch (err) {
            console.error('Erro no cadastro:', err);
            this.erro('Não foi possível conectar. Tente novamente.');
        } finally {
            btn.classList.remove('carregando');
            btn.disabled = false;
        }
    },

    mensagemCadastro(error) {
        const m = (error.message || '').toLowerCase();
        const c = error.code || '';
        if (c === 'weak_password' || m.includes('password should')) return `Senha fraca. Use pelo menos ${this.SENHA_MIN} caracteres.`;
        if (c === 'over_email_send_rate_limit' || error.status === 429 || m.includes('rate limit')) return 'Muitas tentativas. Aguarde um pouco e tente novamente.';
        if (c === 'email_address_invalid' || (m.includes('invalid') && m.includes('email'))) return 'Informe um e-mail válido.';
        if (c === 'signup_disabled' || m.includes('signups not allowed')) return 'O cadastro de novas contas está desativado no momento.';
        if (c === 'user_already_exists' || m.includes('already registered')) return 'Não foi possível criar a conta com esses dados. Se você já tem cadastro, volte ao login.';
        return 'Não foi possível criar a conta. Tente novamente.';
    }
};