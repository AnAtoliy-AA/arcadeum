'use client';

import { useTranslation } from '@/shared/i18n/useTranslation';
import {
  inventoryForCategory,
  type InventoryEntry,
  type StorageDuration,
} from '../model/inventory';
import { CONSENT_CATEGORIES, type ConsentCategory } from '../model/types';

type Translate = ReturnType<typeof useTranslation>['t'];

function formatDuration(t: Translate, duration: StorageDuration): string {
  switch (duration.unit) {
    case 'session':
      return t('pages.cookieConsent.table.session');
    case 'persistent':
      return t('pages.cookieConsent.table.persistent');
    case 'days':
      return t('pages.cookieConsent.table.days', { count: duration.count });
    case 'minutes':
      return t('pages.cookieConsent.table.minutes', { count: duration.count });
  }
}

function Row({ entry, t }: { entry: InventoryEntry; t: Translate }) {
  return (
    <tr
      className="border-t border-[var(--glassBorder)] align-top"
      data-testid={`cookie-row-${entry.id}`}
    >
      <td className="py-2 pr-3">
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {entry.names.map((name) => (
            <li key={name}>
              <code className="break-all text-xs">{name}</code>
            </li>
          ))}
        </ul>
      </td>
      <td className="py-2 pr-3">
        {t(`pages.cookieConsent.inventory.${entry.id}`)}
        {entry.condition ? (
          <span className="mt-1 block text-xs italic">
            {t('pages.cookieConsent.table.conditional')}
          </span>
        ) : null}
      </td>
      <td className="py-2 pr-3 whitespace-nowrap">
        {t(`pages.cookieConsent.table.kinds.${entry.kind}`)}
      </td>
      <td className="py-2 pr-3 whitespace-nowrap">
        {formatDuration(t, entry.duration)}
      </td>
      <td className="py-2">
        {entry.party === 'first'
          ? t('pages.cookieConsent.table.first')
          : t('pages.cookieConsent.table.third')}
        <span className="block text-xs">{entry.provider}</span>
      </td>
    </tr>
  );
}

function CategoryTable({
  category,
  t,
}: {
  category: ConsentCategory;
  t: Translate;
}) {
  const entries = inventoryForCategory(category);
  const headingId = `cookie-table-${category}`;
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2">
      <h3
        id={headingId}
        className="m-0 text-base font-bold text-[var(--color)]"
      >
        {t(`pages.cookieConsent.categories.${category}.title`)}
      </h3>
      <p className="m-0 text-sm text-[var(--textSecondary)]">
        {t(`pages.cookieConsent.categories.${category}.description`)}
      </p>
      {entries.length === 0 ? (
        <p
          className="m-0 text-sm italic text-[var(--textSecondary)]"
          data-testid={`cookie-empty-${category}`}
        >
          {t('pages.cookieConsent.table.noMarketing')}
        </p>
      ) : (
        // Scrolls inside its own box on narrow screens, never the page.
        <div
          className="overflow-x-auto rounded-xl border border-[var(--glassBorder)] px-3"
          role="region"
          aria-labelledby={headingId}
          tabIndex={0}
        >
          <table className="w-full min-w-[640px] border-collapse text-left text-sm text-[var(--textSecondary)]">
            <caption className="sr-only">
              {t('pages.cookieConsent.table.caption')}:{' '}
              {t(`pages.cookieConsent.categories.${category}.title`)}
            </caption>
            <thead>
              <tr className="text-xs uppercase tracking-wide text-[var(--color)]">
                <th scope="col" className="py-2 pr-3">
                  {t('pages.cookieConsent.table.name')}
                </th>
                <th scope="col" className="py-2 pr-3">
                  {t('pages.cookieConsent.table.purpose')}
                </th>
                <th scope="col" className="py-2 pr-3">
                  {t('pages.cookieConsent.table.type')}
                </th>
                <th scope="col" className="py-2 pr-3">
                  {t('pages.cookieConsent.table.duration')}
                </th>
                <th scope="col" className="py-2">
                  {t('pages.cookieConsent.table.party')}
                </th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <Row key={entry.id} entry={entry} t={t} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/** Cookie table generated from the same inventory the consent manager uses. */
export function CookieInventoryTable() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-6" data-testid="cookie-inventory">
      <h2 className="m-0 text-lg font-bold text-[var(--color)]">
        {t('pages.cookieConsent.table.caption')}
      </h2>
      {CONSENT_CATEGORIES.map((category) => (
        <CategoryTable key={category} category={category} t={t} />
      ))}
    </div>
  );
}
