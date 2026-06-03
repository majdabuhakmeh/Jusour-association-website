class LanguageManager {
    constructor() {
        this.currentLang = this.detectLanguage() || 'de';
        this.translations = {};
        this.init();
    }

    // ── Detect language priority:
    //    1. URL parameter  (?lang=de)
    //    2. Previously saved preference
    //    3. Browser language
    //    4. Default = 'de' (German)
    detectLanguage() {
        // 1. URL parameter
        const params = new URLSearchParams(window.location.search);
        const urlLang = params.get('lang');
        if (urlLang && ['ar', 'de', 'en'].includes(urlLang)) {
            this.saveLanguage(urlLang);
            return urlLang;
        }

        // 2. Only use saved preference if user explicitly clicked a language button
        try {
            const userChose = localStorage.getItem('userChoseLanguage');
            const saved = localStorage.getItem('selectedLanguage');
            if (userChose === '1' && saved && ['ar', 'de', 'en'].includes(saved)) {
                return saved;
            }
        } catch(e) {}

        // 3. Browser language
        const browserLang = (navigator.language || navigator.userLanguage || 'de').toLowerCase().slice(0, 2);
        if (['ar', 'de', 'en'].includes(browserLang)) {
            return browserLang;
        }

        // 4. Default: German
        return 'de';
    }

    async init() {
        await this.loadTranslations(this.currentLang);
        this.applyTranslations();
        this.updatePageDirection();
        this.updateLanguageSwitcher();
        this.highlightActiveNavLink();
    }

    getSavedLanguage() {
        try { return localStorage.getItem('selectedLanguage'); }
        catch(e) { return null; }
    }

    saveLanguage(lang, userChose = false) {
        try {
            localStorage.setItem('selectedLanguage', lang);
            if (userChose) localStorage.setItem('userChoseLanguage', '1');
        } catch(e) {}
    }

    async loadTranslations(lang) {
        try {
            const response = await fetch(`languages/${lang}.json?v=2`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            this.translations = await response.json();
        } catch (error) {
            console.error(`[LanguageManager] Failed to load ${lang}.json:`, error);
            // Fallback: try German, then empty object
            if (lang !== 'de') {
                try {
                    const fallback = await fetch('languages/de.json?v=2');
                    this.translations = await fallback.json();
                } catch(e) {
                    this.translations = {};
                }
            } else {
                this.translations = {};
            }
        }
    }

    applyTranslations() {
        // Translate text content
        document.querySelectorAll('[data-translate]').forEach(el => {
            const key = el.getAttribute('data-translate');
            if (!this.translations[key]) return;

            // Preserve child elements (icons etc.) — only replace text nodes
            const hasIcons = el.querySelector('i, svg, img');
            if (hasIcons) {
                // Replace only text nodes, keep child elements
                Array.from(el.childNodes).forEach(node => {
                    if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
                        node.textContent = ' ' + this.translations[key];
                    }
                });
                // If no text node found, append after last icon
                const hasTextNode = Array.from(el.childNodes)
                    .some(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
                if (!hasTextNode) {
                    el.appendChild(document.createTextNode(' ' + this.translations[key]));
                }
            } else if (el.children.length > 0) {
                // Has child elements but no icons — use innerHTML carefully
                el.innerHTML = this.translations[key];
            } else {
                el.textContent = this.translations[key];
            }
        });

        // Translate placeholders
        document.querySelectorAll('[data-translate-placeholder]').forEach(el => {
            const key = el.getAttribute('data-translate-placeholder');
            if (this.translations[key]) {
                el.placeholder = this.translations[key];
            }
        });

        // Update page title
        if (this.translations.site_title) {
            document.title = this.translations.site_title + ' - Jusoor';
        }

        // Update HTML lang attribute
        document.documentElement.lang = this.currentLang === 'ar' ? 'ar'
            : this.currentLang === 'de' ? 'de' : 'en';

        this.updateLanguageSwitcher();
        this.updateFormValidationMessages();
    }

    updatePageDirection() {
        const isRTL = this.currentLang === 'ar';
        document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
        document.body.classList.remove('rtl', 'ltr');
        document.body.classList.add(isRTL ? 'rtl' : 'ltr');
    }

    updateLanguageSwitcher() {
        // Update active state on language buttons
        document.querySelectorAll('.language-switcher button').forEach(btn => {
            const onclick = btn.getAttribute('onclick') || '';
            const match = onclick.match(/changeLanguage\('(\w+)'\)/);
            if (match) {
                btn.classList.toggle('active-lang', match[1] === this.currentLang);
            }
        });
    }

    highlightActiveNavLink() {
        const page = window.location.pathname.split('/').pop() || 'index.html';
        document.querySelectorAll('nav a').forEach(a => {
            const href = a.getAttribute('href') || '';
            a.classList.toggle('active', href === page || (page === '' && href === 'index.html'));
        });
    }

    // Expose translated validation messages so PHP errors can be shown in current language
    updateFormValidationMessages() {
        if (window._formValidationLang) {
            window._formValidationLang(this.currentLang, this.translations);
        }
    }

    async changeLanguage(lang) {
        if (!['ar', 'de', 'en'].includes(lang)) return;
        if (this.currentLang === lang) return;

        this.currentLang = lang;
        this.saveLanguage(lang, true); // user explicitly clicked this
        await this.loadTranslations(lang);
        this.applyTranslations();
        this.updatePageDirection();
        this.highlightActiveNavLink();
    }

    // Helper: get a translation key, fallback to key name
    t(key) {
        return this.translations[key] || key;
    }
}

const languageManager = new LanguageManager();
window.languageManager = languageManager;