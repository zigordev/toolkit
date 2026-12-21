'use client';

import { useRender } from '@base-ui/react/use-render';
import type { ReactElement, ReactNode } from 'react';
import { Button } from '../button/button.tsx';
import { Icon } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';

export interface SearchSource {
  readonly href: string;
  readonly label: string;
}

export interface SearchAnswerProps {
  readonly question: string;
  readonly by: string;
  readonly pending?: boolean | undefined;
  readonly children: ReactNode;
  readonly sourcesLabel?: string | undefined;
  readonly sources?: readonly SearchSource[] | undefined;
  readonly renderLink?: ((source: SearchSource) => ReactElement) | undefined;
  readonly note?: ReactNode | undefined;
  readonly newQuestionLabel: string;
  readonly onNewQuestion: () => void;
  readonly className?: string | undefined;
}

interface SourceLinkProps {
  readonly source: SearchSource;
  readonly render: ReactElement | undefined;
}

function SourceLink({ source, render }: SourceLinkProps) {
  return useRender({
    render,
    defaultTagName: 'a',
    props: {
      href: source.href,
      className: 'ds-search-answer__source',
      children: (
        <>
          {source.label}
          <Icon name="chevron-right" className="ds-search-answer__source-icon" />
        </>
      ),
    },
  });
}

export function SearchAnswer({
  question,
  by,
  pending = false,
  children,
  sourcesLabel,
  sources = [],
  renderLink,
  note,
  newQuestionLabel,
  onNewQuestion,
  className,
}: SearchAnswerProps) {
  return (
    <div
      className={classNames('ds-search-answer', className)}
      aria-live="polite"
      aria-busy={pending ? true : undefined}
    >
      <p className="ds-search-answer__question">{question}</p>
      <p className="ds-search-answer__by">
        <Icon name="sparkles" className="ds-search-answer__by-icon" />
        {by}
      </p>
      <div className="ds-search-answer__text" data-pending={pending ? '' : undefined}>
        {children}
      </div>
      {!pending && sources.length > 0 ? (
        <p className="ds-search-answer__sources">
          {sourcesLabel ? <span>{sourcesLabel}</span> : null}
          {sources.map((source) => (
            <SourceLink key={source.href} source={source} render={renderLink?.(source)} />
          ))}
        </p>
      ) : null}
      {note ? <p className="ds-search-answer__note">{note}</p> : null}
      <Button variant="outline" tone="neutral" size="sm" onClick={onNewQuestion}>
        {newQuestionLabel}
      </Button>
    </div>
  );
}
