import { Button, PageHeader, Pill } from '@zigordev/ui-native';
import type { Part } from './gallery';

function PageHeaders() {
  return (
    <>
      <PageHeader
        label="Round 31 · 19–20 Dec"
        title="Standings"
        end={
          <Button variant="soft" size="sm">
            Invite
          </Button>
        }
      />
      <PageHeader
        label="Office pool · EURO 2028"
        title="Predictions for the quarter-finals and the semi-finals"
        end={
          <Button variant="ghost" tone="neutral" size="sm">
            Edit
          </Button>
        }
      />
      <PageHeader
        size="lg"
        label="Case study"
        title="Kini"
        status={<Pill tone="success">Live</Pill>}
        description="A football pool for a team of friends, who pick the scores."
      />
      <PageHeader
        size="lg"
        title="A football pool that a team of friends runs together"
        status={<Pill tone="neutral">Retired</Pill>}
      />
    </>
  );
}

export const pageHeader: Part = { name: 'PageHeader', Sample: PageHeaders };
