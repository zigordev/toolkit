import { List, ListRow } from '@zigordev/ui-native';
import type { Part } from './gallery';

function Lists() {
  return (
    <List>
      <ListRow title="Kitchen" detail="Ana, every Monday" value="5" onPress={() => undefined} />
      <ListRow
        title="Bathroom"
        detail="Ben, every Thursday"
        value="3"
        current
        onPress={() => undefined}
      />
      <ListRow title="Living room" detail="Lucía" value="2" onPress={() => undefined} />
      <ListRow title="Garden" detail="Nobody yet" disabled />
    </List>
  );
}

export const list: Part = { name: 'List', Sample: Lists };
