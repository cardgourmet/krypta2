import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import authDE from '@/../locales/auth/de.json';
import authEN from '@/../locales/auth/en.json';
import cardsDE from '@/../locales/cards/de.json';
import cardsEN from '@/../locales/cards/en.json';
import commonDE from '@/../locales/common/de.json';
import commonEN from '@/../locales/common/en.json';
import dlcDE from '@/../locales/dlc/de.json';
import dlcEN from '@/../locales/dlc/en.json';
import historyDE from '@/../locales/history/de.json';
import historyEN from '@/../locales/history/en.json';
import homeDE from '@/../locales/home/de.json';
import homeEN from '@/../locales/home/en.json';
import listsDE from '@/../locales/lists/de.json';
import listsEN from '@/../locales/lists/en.json';
import mtgDE from '@/../locales/mtg/de.json';
import mtgEN from '@/../locales/mtg/en.json';
import navDE from '@/../locales/nav/de.json';
import navEN from '@/../locales/nav/en.json';
import pcgDE from '@/../locales/pcg/de.json';
import pcgEN from '@/../locales/pcg/en.json';
import savedDE from '@/../locales/saved/de.json';
import savedEN from '@/../locales/saved/en.json';
import searchDE from '@/../locales/search/de.json';
import searchEN from '@/../locales/search/en.json';
import selectionDE from '@/../locales/selection/de.json';
import selectionEN from '@/../locales/selection/en.json';
import setsDE from '@/../locales/sets/de.json';
import setsEN from '@/../locales/sets/en.json';
import { defaultLocale, isAppLocale, readStoredLocale, storeLocale, supportedLocales } from '@/parcels/i18n/locales';
import detailsDE from '../../../locales/details/de.json';
import detailsEN from '../../../locales/details/en.json';
import kitchenDE from '../../../locales/kitchen/de.json';
import kitchenEN from '../../../locales/kitchen/en.json';
import notificationsDE from '../../../locales/notifications/de.json';
import notificationsEN from '../../../locales/notifications/en.json';

const resources = {
  en: {
    auth: authEN,
    cards: cardsEN,
    nav: navEN,
    search: searchEN,
    selection: selectionEN,
    lists: listsEN,
    history: historyEN,
    saved: savedEN,
    kitchen: kitchenEN,
    sets: setsEN,
    home: homeEN,
    details: detailsEN,
    notifications: notificationsEN,
    common: commonEN,
    mtg: mtgEN,
    pcg: pcgEN,
    dlc: dlcEN,
  },
  de: {
    auth: authDE,
    cards: cardsDE,
    nav: navDE,
    search: searchDE,
    selection: selectionDE,
    lists: listsDE,
    history: historyDE,
    saved: savedDE,
    kitchen: kitchenDE,
    sets: setsDE,
    home: homeDE,
    details: detailsDE,
    notifications: notificationsDE,
    common: commonDE,
    mtg: mtgDE,
    pcg: pcgDE,
    dlc: dlcDE,
  },
};

// Single place that reacts to locale changes: keeps <html lang> (hyphenation, a11y) and the stored choice in sync.
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
  if (isAppLocale(lng)) storeLocale(lng);
});

// noinspection JSIgnoredPromiseFromCall
i18n.use(initReactI18next).init({
  resources,
  lng: readStoredLocale() ?? defaultLocale,
  fallbackLng: defaultLocale,
  supportedLngs: supportedLocales,
  ns: [
    'auth',
    'cards',
    'nav',
    'search',
    'selection',
    'lists',
    'history',
    'saved',
    'kitchen',
    'sets',
    'home',
    'notifications',
    'details',
    'common',
    'mtg',
    'pcg',
    'dlc',
  ],
  defaultNS: 'cards',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
