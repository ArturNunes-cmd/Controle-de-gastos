/* Cria o cliente do Supabase.
   A biblioteca é carregada pelo index.html (CDN) e cria o objeto global window.supabase.
   Aqui ele é substituído pelo cliente já conectado ao seu projeto. */
(function () {
    // Guarda a URL original: o Supabase limpa o hash ao processar links de e-mail (recuperação de senha).
    window.FC_URL_INICIAL = { hash: window.location.hash, search: window.location.search };

    const SUPABASE_URL = 'https://ytvrdkwrhpkoqurhdlsc.supabase.co';
    const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_kCdELepNKvusVltLrUA8-A_Rluu6o3L';

    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
        console.error('Biblioteca do Supabase não carregou. Verifique a conexão com a internet.');
        return;
    }
    window.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
})();