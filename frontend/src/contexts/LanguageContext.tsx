import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from 'react';

type Language = 'zh' | 'en';

const LANGUAGE_STORAGE_KEY = 'qifei_language';

interface LanguageContextType {
    language: Language;
    toggleLanguage: () => void;
    setLanguage: (lang: Language) => void;
    t: (zh: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const getStoredLanguage = (): Language => {
    try {
        const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (stored === 'zh' || stored === 'en') return stored;
    } catch {
        // Ignore storage errors
    }
    return 'zh';
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
    const [language, setLanguageState] = useState<Language>(getStoredLanguage);

    useEffect(() => {
        try {
            localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
            document.documentElement.lang = language;
        } catch {
            // Ignore storage errors
        }
    }, [language]);

    const toggleLanguage = useCallback(() => {
        setLanguageState((prev) => (prev === 'zh' ? 'en' : 'zh'));
    }, []);

    const setLanguage = useCallback((lang: Language) => {
        setLanguageState(lang);
    }, []);

    const t = useCallback((zh: string, en: string) => {
        return language === 'zh' ? zh : en;
    }, [language]);

    return (
        <LanguageContext.Provider value={{ language, toggleLanguage, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};
