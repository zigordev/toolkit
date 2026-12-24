import { Card, DescriptionItem, DescriptionList } from '@zigordev/ui-native';
import type { Part } from './gallery';

function Descriptions() {
  return (
    <>
      <Card title="Your points">
        <DescriptionList>
          <DescriptionItem label="Your pick" value="0–2" />
          <DescriptionItem label="Exact score" value="+5" />
          <DescriptionItem label="Total" value="+5" total />
        </DescriptionList>
      </Card>
      <Card title="How it chooses">
        <DescriptionList>
          <DescriptionItem label="State" value="On: it starts and replaces runs by itself" />
          <DescriptionItem
            label="Rank results by"
            value="Score: the profit, minus penalties for the deepest drop and for flips"
          />
        </DescriptionList>
      </Card>
      <DescriptionList layout="columns">
        <DescriptionItem label="Role" value="Product engineer, alone" />
        <DescriptionItem label="When" value="2024 to 2026" />
        <DescriptionItem label="Technologies" value="Next.js, Fastify and PostgreSQL" />
      </DescriptionList>
    </>
  );
}

export const descriptionList: Part = { name: 'DescriptionList', Sample: Descriptions };
