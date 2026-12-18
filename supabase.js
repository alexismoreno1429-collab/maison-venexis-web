
// ==========================================
// CONEXIÓN DE MAISON VENEXIS CON SUPABASE
// ==========================================

(function () {

    const SUPABASE_URL = 'https://gavaukqnoiidvxxcvlpg.supabase.co';

    const SUPABASE_ANON_KEY = 'sb_publishable_aX3wxg6TYVpSAvUtevzidA_RbV2nDqY';

    window.supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
    );

    console.log('Maison Venexis conectada con Supabase');

})();