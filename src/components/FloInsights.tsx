'use client';
import { useI18n } from '../lib/i18n';

import React from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { InfoHint } from './InfoHint';

const insights = [
  {
    id: 'gentle-cleansing',
    tag: 'Комфорт кожи',
    title: 'После умывания тянет кожу?',
    preview: 'Ощущения помогают заметить, когда привычный уход стоит пересмотреть.',
    content: 'Стянутость сама по себе не измеряет увлажнённость и не подтверждает повреждение барьера. Для мягкого очищения AAD рекомендует неабразивное средство, чуть тёплую воду и умывание кончиками пальцев без трения. При сухости или зуде может помочь привычное увлажняющее средство. Если дискомфорт сохраняется, обсуди его с дерматологом.',
    source: 'AAD: Face washing 101',
    url: 'https://www.aad.org/public/everyday-care/skin-care-basics/care/face-washing-101',
  },
  {
    id: 'new-product',
    tag: 'Новое средство',
    title: 'Познакомь кожу с новым уходом',
    preview: 'Добавляй средства постепенно и отмечай свою реакцию.',
    content: 'Перед добавлением косметического средства AAD рекомендует пробовать его на небольшом участке кожи в течение 7–10 дней, учитывая инструкцию средства. При реакции прекрати использование. Выраженное или сохраняющееся раздражение — повод обратиться к специалисту. Домашняя проба не заменяет медицинское обследование на контактную аллергию.',
    source: 'AAD: How to test skin care products',
    url: 'https://www.aad.org/public/everyday-care/skin-care-secrets/prevent-skin-problems/test-skin-care-products',
  },
  {
    id: 'sun-protection',
    tag: 'Защита от солнца',
    title: 'SPF — это ещё и обновление',
    preview: 'Защита нужна и в облачный день. Ориентируйся на время на улице.',
    content: 'AAD рекомендует солнцезащитное средство широкого спектра UVA/UVB с SPF 30 или выше и водостойкостью. Наноси достаточное количество по инструкции, не забывая шею и уши. На улице обновляй защиту примерно каждые два часа и после плавания или потоотделения. «Два пальца» — приблизительная подсказка, а не универсальная точная доза.',
    source: 'AAD: How to apply sunscreen',
    url: 'https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/how-to-apply-sunscreen',
  },
];

export const FloInsights: React.FC = () => {
  const { t } = useI18n();
  return (
  <section aria-labelledby="mina-insights-title">
    <div className="mina-section-heading">
      <h2 id="mina-insights-title">{t('Об уходе')}</h2>
      <span>{t('3 памятки')}</span>
    </div>
    <div className="mina-insights-list">
      {insights.map((item) => (
        <details key={item.id} className="mina-insight">
          <summary>
            <span className="mina-insight-tag">{t(item.tag)}</span>
            <span className="mina-insight-title">{t(item.title)}<ChevronDown size={18} aria-hidden="true" /></span>
            <span className="mina-insight-preview">{t(item.preview)}</span>
          </summary>
          <div className="mina-insight-body">
            <p>{t(item.content)}</p>
            <a href={item.url} target="_blank" rel="noopener noreferrer">
              <span>{t('{source} (на английском, новая вкладка)', { source: t(item.source) })}</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </details>
      ))}
    </div>
    <div className="mina-insights-footnote">
      <InfoHint label={t('Подробнее')}>
        <p>{t('Образовательные материалы помогают разобраться в уходе и не заменяют консультацию специалиста.')}</p>
      </InfoHint>
    </div>
  </section>
  );
};
