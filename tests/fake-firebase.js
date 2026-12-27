// A tiny stand-in for the Firebase scripts, so the tests need no network or real accounts. Data stays in localStorage.
(() => {
  if (window.firebase) return;
  const load = () => JSON.parse(localStorage.getItem('fake-fb') || '{"users":{},"docs":{},"me":null}');
  const save = s => localStorage.setItem('fake-fb', JSON.stringify(s));
  const fail = code => { throw Object.assign(new Error(code), { code }); };
  const watchers = new Set();
  addEventListener('storage', e => { if (e.key === 'fake-fb') watchers.forEach(f => f()); });   // another tab plays a second device
  const user = mail => {
    const u = mail && load().users[mail];
    return u ? { uid: u.uid, email: mail, displayName: u.name, updateProfile: async p => { const s = load(); s.users[mail].name = p.displayName; save(s); } } : null;
  };
  const enter = mail => { const s = load(); s.me = mail; save(s); return { user: user(mail) }; };
  const auth = {
    onAuthStateChanged(cb) { setTimeout(() => cb(user(load().me)), 0); return () => {}; },
    async createUserWithEmailAndPassword(mail, pass) {
      const s = load();
      if (s.users[mail]) fail('auth/email-already-in-use');
      s.users[mail] = { uid: 'uid-' + Object.keys(s.users).length, pass, name: null }; save(s);
      return enter(mail);
    },
    async signInWithEmailAndPassword(mail, pass) { if (load().users[mail]?.pass !== pass) fail('auth/invalid-credential'); return enter(mail); },
    async sendPasswordResetEmail() {},
    async signOut() { enter(null); },
  };
  const guard = path => { const u = user(load().me); if (!u || !path.startsWith(`users/${u.uid}/`)) fail('permission-denied'); };
  const doc = path => ({
    async get() { guard(path); const v = load().docs[path]; return { exists: !!v, data: () => v }; },
    async set(v) { guard(path); const s = load(); s.docs[path] = v; save(s); watchers.forEach(f => f()); },
    async delete() { guard(path); const s = load(); delete s.docs[path]; save(s); watchers.forEach(f => f()); },
  });
  const collection = path => {
    const snap = () => { guard(path); return { metadata: { fromCache: false }, docs: Object.entries(load().docs).filter(([k]) => k.startsWith(path + '/')).map(([k, v]) => ({ id: k.slice(path.length + 1), data: () => v })) }; };
    return {
      doc: id => doc(path + '/' + id),
      get: async () => snap(),
      onSnapshot(_options, ok, no) { const f = () => { try { ok(snap()); } catch (e) { no(e); } }; watchers.add(f); setTimeout(f, 0); return () => watchers.delete(f); },
    };
  };
  window.firebase = { apps: [], initializeApp() { this.apps.push(1); }, auth: () => auth, firestore: () => ({ doc, collection }) };
})();
