import { Card, List, ListRow, PageSection, Pill, useTokens } from '@zigordev/ui-native';
import { View } from 'react-native';
import type { Part } from './gallery';

function PageSections() {
  const tokens = useTokens();
  return (
    <View style={{ gap: tokens['space-5'] }}>
      <PageSection title="Standings" end={<Pill tone="neutral">Week 51</Pill>}>
        <Card>
          <List>
            <ListRow position={1} title="Ane" detail="9 tasks" value={117} />
            <ListRow position={2} title="Zigor (you)" detail="8 tasks" value={109} current />
          </List>
        </Card>
      </PageSection>
      <PageSection variant="label" title="Still to do" end="2 tasks">
        <Card title="Clean the kitchen" end={<Pill>Today</Pill>} />
        <Card title="Take out the bins" end={<Pill tone="neutral">Saturday</Pill>} />
      </PageSection>
      <PageSection title="Members" end="2 people">
        <Card label="Your home" title="Casa Olaso">
          <List>
            <ListRow title="Ane" detail="Since 2024" />
            <ListRow title="Mikel" detail="Since 2025" />
          </List>
        </Card>
      </PageSection>
    </View>
  );
}

export const pageSection: Part = { name: 'PageSection', Sample: PageSections };
