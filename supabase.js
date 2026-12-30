(function () {
    'use strict';

    const cfg = window.SUPABASE_CONFIG;
    if (!cfg || !window.supabase) {
        console.error('[Supabase] config.js أو مكتبة Supabase غير محملة.');
        return;
    }

    const client = window.supabase.createClient(cfg.url, cfg.anonKey, {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
        }
    });

    const authScreen = () => document.getElementById('authScreen');
    const appShell = () => document.getElementById('appShell');
    const authMode = () => document.getElementById('authMode').value;

    function setAuthMode(mode) {
        document.getElementById('authMode').value = mode;
        document.getElementById('authTitle').textContent =
            mode === 'signup' ? 'إنشاء حساب جديد' :
            mode === 'forgot' ? 'استعادة كلمة المرور' :
            mode === 'reset' ? 'تعيين كلمة مرور جديدة' : 'مرحباً بعودتك';
        document.getElementById('authSubtitle').textContent =
            mode === 'signup' ? 'ابدأ تنظيم مهامك الدراسية في مساحة آمنة.' :
            mode === 'forgot' ? 'سنعيد إرسال رابط آمن إلى بريدك الإلكتروني.' :
            mode === 'reset' ? 'اختر كلمة مرور قوية جديدة لحسابك.' : 'سجّل دخولك لمتابعة خطتك الدراسية.';
        document.getElementById('authSubmitText').textContent =
            mode === 'signup' ? 'إنشاء الحساب' :
            mode === 'forgot' ? 'إرسال رابط الاستعادة' :
            mode === 'reset' ? 'حفظ كلمة المرور' : 'تسجيل الدخول';
        document.getElementById('passwordField').classList.toggle('hidden', mode === 'forgot');
        document.getElementById('passwordConfirmField').classList.toggle('hidden', mode !== 'signup' && mode !== 'reset');
        document.getElementById('authSwitch').classList.toggle('hidden', mode === 'reset');
        document.getElementById('forgotButton').classList.toggle('hidden', mode !== 'login');
        document.getElementById('authSwitchText').textContent =
            mode === 'signup' ? 'لديك حساب؟ تسجيل الدخول' :
            mode === 'forgot' ? 'العودة إلى تسجيل الدخول' : 'جديد؟ إنشاء حساب';
        document.getElementById('authError').classList.add('hidden');
        document.getElementById('authSuccess').classList.add('hidden');
    }

    function showAuthError(message) {
        const el = document.getElementById('authError');
        el.textContent = message;
        el.classList.remove('hidden');
    }

    function showAuthSuccess(message) {
        const el = document.getElementById('authSuccess');
        el.textContent = message;
        el.classList.remove('hidden');
    }

    function setBusy(busy) {
        const button = document.getElementById('authSubmit');
        button.disabled = busy;
        button.classList.toggle('opacity-60', busy);
        button.classList.toggle('cursor-not-allowed', busy);
    }

    function validateAuth() {
        const email = document.getElementById('authEmail').value.trim();
        const password = document.getElementById('authPassword').value;
        const confirm = document.getElementById('authPasswordConfirm').value;
        const mode = authMode();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showAuthError('أدخل بريداً إلكترونياً صحيحاً.');
            return null;
        }
        if (mode !== 'forgot' && (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))) {
            showAuthError('كلمة المرور 8 أحرف على الأقل وتحتوي حرفاً ورقماً.');
            return null;
        }
        if ((mode === 'signup' || mode === 'reset') && password !== confirm) {
            showAuthError('كلمتا المرور غير متطابقتين.');
            return null;
        }
        return { email, password };
    }

    async function handleAuth(e) {
        e.preventDefault();
        const values = validateAuth();
        if (!values) return;
        setBusy(true);
        try {
            const mode = authMode();
            if (mode === 'login') {
                const { error } = await client.auth.signInWithPassword(values);
                if (error) throw error;
            } else if (mode === 'signup') {
                const { error } = await client.auth.signUp({
                    email: values.email,
                    password: values.password,
                    options: { emailRedirectTo: window.location.href.split('#')[0] }
                });
                if (error) throw error;
                setAuthMode('login');
                showAuthSuccess('تم إنشاء الحساب. راجع بريدك لتأكيد الحساب ثم سجّل الدخول.');
            } else if (mode === 'forgot') {
                const { error } = await client.auth.resetPasswordForEmail(values.email, {
                    redirectTo: window.location.href.split('#')[0]
                });
                if (error) throw error;
                showAuthSuccess('تم إرسال رابط الاستعادة إلى بريدك.');
            } else if (mode === 'reset') {
                const { error } = await client.auth.updateUser({ password: values.password });
                if (error) throw error;
                setAuthMode('login');
                showAuthSuccess('تم تغيير كلمة المرور بنجاح.');
            }
        } catch (error) {
            showAuthError(error.message || 'تعذّر إتمام العملية. حاول مرة أخرى.');
        } finally {
            setBusy(false);
        }
    }

    function showSignedIn(user) {
        authScreen().classList.add('hidden');
        appShell().classList.remove('hidden');
        const label = document.getElementById('authUserLabel');
        if (label) label.textContent = user.email || 'حسابك';
    }

    function showSignedOut() {
        authScreen().classList.remove('hidden');
        appShell().classList.add('hidden');
        setAuthMode('login');
    }

    function validateTask(task) {
        const title = String(task.title || '').trim();
        const subject = String(task.subject || '').trim();
        const start = new Date(task.startDate);
        const end = new Date(task.endDate);
        if (!title || title.length > 120) throw new Error('عنوان المهمة مطلوب وبحد أقصى 120 حرفاً.');
        if (!subject || subject.length > 60) throw new Error('المادة الدراسية مطلوبة وبحد أقصى 60 حرفاً.');
        if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) {
            throw new Error('تاريخ النهاية يجب أن يكون لاحقاً لتاريخ البدء.');
        }
        if (!['assignment', 'exam', 'project', 'review', 'other'].includes(task.category)) throw new Error('فئة المهمة غير صالحة.');
        if (!['high', 'medium', 'low'].includes(task.priority)) throw new Error('الأولوية غير صالحة.');
        if (typeof task.completed !== 'boolean') throw new Error('حالة الإنجاز غير صالحة.');
        return task;
    }

    async function loadTasks() {
        const { data: { user }, error: userError } = await client.auth.getUser();
        if (userError) throw userError;
        if (!user) return [];
        const { data, error } = await client.from('tasks').select('id,data').eq('user_id', user.id);
        if (error) throw error;
        return (data || []).map(row => validateTask({ ...row.data, id: row.id }));
    }

    async function syncFullTasks(tasks) {
        const { data: { user }, error: userError } = await client.auth.getUser();
        if (userError) throw userError;
        if (!user) throw new Error('يجب تسجيل الدخول أولاً.');
        const clean = tasks.map(task => validateTask(task));
        if (clean.length === 0) {
            const { error } = await client.from('tasks').delete().eq('user_id', user.id);
            if (error) throw error;
            return;
        }
        const rows = clean.map(task => ({
            id: String(task.id),
            user_id: user.id,
            data: task,
            updated_at: new Date().toISOString()
        }));
        const { error: upsertError } = await client.from('tasks').upsert(rows, { onConflict: 'id' });
        if (upsertError) throw upsertError;
        const { data: remote, error: selectError } = await client.from('tasks').select('id').eq('user_id', user.id);
        if (selectError) throw selectError;
        const keep = new Set(clean.map(task => String(task.id)));
        const remove = (remote || []).map(row => row.id).filter(id => !keep.has(id));
        if (remove.length) {
            const { error: deleteError } = await client.from('tasks').delete().in('id', remove).eq('user_id', user.id);
            if (deleteError) throw deleteError;
        }
    }

    async function signOut() {
        await client.auth.signOut();
        showSignedOut();
    }

    async function init() {
        document.getElementById('authForm').addEventListener('submit', handleAuth);
        document.getElementById('authSwitch').addEventListener('click', () => setAuthMode(authMode() === 'login' ? 'signup' : 'login'));
        document.getElementById('forgotButton').addEventListener('click', () => setAuthMode('forgot'));
        document.getElementById('signOutButton').addEventListener('click', signOut);
        setAuthMode('login');

        client.auth.onAuthStateChange(async (event, session) => {
            if (event === 'PASSWORD_RECOVERY') {
                setAuthMode('reset');
                authScreen().classList.remove('hidden');
                appShell().classList.add('hidden');
                return;
            }
            if (session?.user) {
                showSignedIn(session.user);
                try {
                    const remoteTasks = await loadTasks();
                    window.setTasksFromSupabase(remoteTasks);
                } catch (error) {
                    console.error('[Supabase] loadTasks', error);
                    window.showToast('تعذّر تحميل البيانات', error.message || 'تحقق من جدول tasks وسياسات RLS.', 'alert');
                }
            } else {
                showSignedOut();
            }
        });

        const { data: { session } } = await client.auth.getSession();
        if (session?.user) {
            showSignedIn(session.user);
            try {
                window.setTasksFromSupabase(await loadTasks());
            } catch (error) {
                console.error('[Supabase] loadTasks', error);
                window.showToast('تعذّر تحميل البيانات', error.message || 'تحقق من جدول tasks وسياسات RLS.', 'alert');
            }
        } else {
            showSignedOut();
        }
    }

    window.munjizSupabase = {
        client,
        init,
        syncFullTasks,
        loadTasks,
        signOut
    };

    document.addEventListener('DOMContentLoaded', init);
})();
