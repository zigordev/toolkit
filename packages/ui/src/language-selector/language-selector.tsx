'use client';

import { Menu } from '@base-ui/react/menu';
import { useId, useRef } from 'react';
import { Icon } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';

export interface LanguageOption {
  readonly value: string;
  readonly label: string;
  readonly href?: string;
}

export interface LanguageSelectorProps {
  readonly label: string;
  readonly value: string;
  readonly languages: readonly LanguageOption[];
  readonly onValueChange?: (value: string) => void;
  readonly className?: string;
}

export function LanguageSelector({
  label,
  value,
  languages,
  onValueChange,
  className,
}: LanguageSelectorProps) {
  const holder = useRef<HTMLSpanElement>(null);
  const id = useId();
  const labelId = `${id}label`;
  const currentId = `${id}current`;
  const current = languages.find((language) => language.value === value);
  const asLinks = languages.every((language) => language.href !== undefined);
  return (
    <Menu.Root>
      <Menu.Trigger
        className={classNames('ds-language-selector__trigger', className)}
        aria-labelledby={current ? `${labelId} ${currentId}` : labelId}
      >
        <Icon name="languages" className="ds-language-selector__icon" />
        <span id={labelId} hidden>
          {label}
        </span>
        {current ? (
          <span id={currentId} className="ds-language-selector__current" lang={current.value}>
            {current.label}
          </span>
        ) : null}
        <Icon name="chevron-down" className="ds-language-selector__chevron" />
      </Menu.Trigger>
      <span ref={holder} className="ds-language-selector__holder" />
      <Menu.Portal container={holder}>
        <Menu.Positioner
          className="ds-language-selector__positioner"
          positionMethod="fixed"
          side="bottom"
          align="end"
          sideOffset={8}
          collisionPadding={8}
        >
          <Menu.Popup className="ds-language-selector" aria-label={label}>
            <div className="ds-language-selector__title" aria-hidden="true">
              {label}
            </div>
            {asLinks ? (
              languages.map((language) => {
                const chosen = language.value === value;
                return (
                  <Menu.LinkItem
                    key={language.value}
                    href={language.href}
                    hrefLang={language.value}
                    label={language.label}
                    closeOnClick
                    aria-current={chosen ? 'page' : undefined}
                    className="ds-language-selector__item"
                  >
                    {chosen ? (
                      <span className="ds-language-selector__check">
                        <Icon name="check" />
                      </span>
                    ) : null}
                    <span className="ds-language-selector__name" lang={language.value}>
                      {language.label}
                    </span>
                  </Menu.LinkItem>
                );
              })
            ) : (
              <Menu.RadioGroup
                value={value}
                onValueChange={(chosen: string) => onValueChange?.(chosen)}
              >
                {languages.map((language) => (
                  <Menu.RadioItem
                    key={language.value}
                    value={language.value}
                    label={language.label}
                    closeOnClick
                    className="ds-language-selector__item"
                  >
                    <Menu.RadioItemIndicator className="ds-language-selector__check">
                      <Icon name="check" />
                    </Menu.RadioItemIndicator>
                    <span className="ds-language-selector__name" lang={language.value}>
                      {language.label}
                    </span>
                  </Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
            )}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
