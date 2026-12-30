
// ============================================================
// config.js — إعدادات Supabase

// ============================================================
//url تحصل عليه من الاعدادات ضمن خيار Data API واسمه API URL//
//anonKey تحصل عليه من الاعدادات ضمن خيار Publishable key واسمه API Key//
window.SUPABASE_CONFIG = {
    url: 'https://vmnnantyhxsaybltpfnd.supabase.co/',
    anonKey: 'sb_publishable_7AXEel9_-MPNxfaKCog2Xw_kE1dG7YP'
};

// ============================================================
// فحص الإعدادات — بدون تحذيرات زائفة
// ============================================================
(function validateConfig() {
    const cfg = window.SUPABASE_CONFIG;

    // فحص URL
    if (!cfg.url) {
        console.error('❌ [config.js] URL مفقود');
        return;
    }

    if (cfg.url.includes('/rest/v1')) {
        console.error('❌ [config.js] URL خطأ — احذف "/rest/v1" من نهايته');
        return;
    }

    if (!cfg.url.startsWith('https://')) {
        console.error('❌ [config.js] URL يجب أن يبدأ بـ https://');
        return;
    }

    // فحص anonKey
    if (!cfg.anonKey) {
        console.error('❌ [config.js] anonKey مفقود');
        return;
    }

    const key = cfg.anonKey;

    // التحقق من النوع
    const isJWT = key.startsWith('eyJ');
    const isPublishable = key.startsWith('sb_publishable_');
    const isSecret = key.startsWith('sb_secret_');

    if (isSecret) {
        console.error('❌ [config.js] أنت تستخدم Secret Key! استخدم anon أو Publishable Key');
        return;
    }

    if (!isJWT && !isPublishable) {
        console.error('❌ [config.js] المفتاح يجب أن يبدأ بـ "eyJ" أو "sb_publishable_"');
        return;
    }

    // فحص الأحرف الغريبة
    if (key.includes(' ')) {
        console.error('❌ [config.js] المفتاح يحتوي على مسافات! أعد نسخه');
        return;
    }

    if (key.includes('\n')) {
        console.error('❌ [config.js] المفتاح يحتوي على سطر جديد! أعد نسخه');
        return;
    }

    if (key.includes('\t')) {
        console.error('❌ [config.js] المفتاح يحتوي على tab! أعد نسخه');
        return;
    }

    if (key.includes('REPLACE_WITH_YOUR_FULL_KEY')) {
        console.error('❌ [config.js] لم تستبدل المفتاح! استبدل "REPLACE_WITH_YOUR_FULL_KEY" بالمفتاح الكامل');
        return;
    }

    // فحص الطول
    if (isJWT && key.length < 100) {
        console.error('❌ [config.js] المفتاح (JWT) قصير جداً — يجب أن يكون ~200 حرف');
        console.error('   الطول الحالي: ' + key.length);
        return;
    }

    // ============================================================
    // نجاح
    // ============================================================
    try {
        const parsedUrl = new URL(cfg.url);
        if (parsedUrl.protocol !== 'https:' || !parsedUrl.hostname) {
            console.error('❌ [config.js] عنوان Supabase غير صالح');
            return;
        }
    } catch (e) {
        console.error('❌ [config.js] عنوان Supabase غير صالح');
        return;
    }

    console.info('✅ [config.js] إعدادات Supabase الأساسية صالحة');
})();
