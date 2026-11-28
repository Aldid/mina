'use client';
import { useI18n } from '../lib/i18n';
import { House, ScanFace, Droplets, BookOpen } from 'lucide-react';

export type MainScreen = 'today' | 'photos' | 'care' | 'journal';
const items = [
  { id: 'today', label: 'Сегодня', icon: House },
  { id: 'photos', label: 'Фото', icon: ScanFace },
  { id: 'care', label: 'Уход', icon: Droplets },
  { id: 'journal', label: 'Дневник', icon: BookOpen },
] as const;

export function AppNavigation({ active, onSelect }: { active: MainScreen; onSelect: (screen: MainScreen) => void }) {
  const { t } = useI18n();
  return <nav className="mina-tabbar" aria-label={t('Разделы Mina')}>{items.map(item => <button key={item.id} type="button" aria-current={active === item.id ? 'page' : undefined} onClick={() => onSelect(item.id)}>
    <span><item.icon aria-hidden="true" size={23} strokeWidth={active === item.id ? 2.2 : 1.7} /></span><span>{t(item.label)}</span>
  </button>)}</nav>;
}
