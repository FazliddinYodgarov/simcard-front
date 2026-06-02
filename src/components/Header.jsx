import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../hooks/useTheme';
import { Sun, Moon, Globe, Maximize, Minimize, Menu, X } from 'lucide-react';

const Header = ({ isMobileOpen, onMobileMenuToggle }) => {
  const { t, i18n } = useTranslation();
  const { mode, toggleTheme } = useTheme();
  const [langOpen, setLangOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const langRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const languages = [
    { code: 'en', label: t('english') },
    { code: 'ru', label: t('russian') },
    { code: 'uz', label: t('uzbekLatn') },
    { code: 'uz-Cyrillic', label: t('uzbekCyrl') },
  ];

  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
    setLangOpen(false);
  };

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => console.log('Error entering fullscreen:', err));
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      }).catch((err) => console.log('Error exiting fullscreen:', err));
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-4 md:px-8 py-3">
      <div className="flex items-center justify-between">
        {/* Mobile hamburger — only visible on small screens */}
        <button
          onClick={onMobileMenuToggle}
          className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300"
          title="Menu"
        >
          {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        {/* Empty space on desktop */}
        <div className="hidden md:block" />

        {/* Right Actions */}
        <div className="flex items-center gap-3">
           {/* Fullscreen Toggle */}
          <button
            onClick={handleFullscreen}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800"
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800"
            title={t('theme')}
          >
            {mode === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {/* Language Selector */}
          <div ref={langRef} className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 flex items-center gap-1"
              title={t('language')}
            >
              <Globe size={20} />
              <span className="text-sm font-medium uppercase">
                {i18n.language.split('-')[0]}
              </span>
            </button>
            {langOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-slate-700"
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};

export default Header;
