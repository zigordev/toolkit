import { Avatar, AvatarGroup, useTokens } from '@zigordev/ui-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Part } from './gallery';

function Row({ children }: { readonly children: ReactNode }) {
  const tokens = useTokens();
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: tokens['space-3'],
      }}
    >
      {children}
    </View>
  );
}

function Avatars() {
  return (
    <>
      <Row>
        <Avatar name="Ada Lovelace" size="sm" />
        <Avatar name="Ada Lovelace" />
        <Avatar name="Ada Lovelace" size="lg" />
      </Row>
      <Row>
        <Avatar name="Ana" />
        <Avatar name="  maría   josé  garcía " />
        <Avatar name="Peña El Rondo" initials="ER" shape="square" />
        <Avatar name="Mikel Etxeberria" initials="M" />
      </Row>
      <Row>
        <AvatarGroup label="Ana and Ben" surface="page">
          <Avatar name="Ana" />
          <Avatar name="Ben" />
        </AvatarGroup>
        <AvatarGroup label="Carla and Dani" surface="page">
          <Avatar name="Carla" size="sm" />
          <Avatar name="Dani" size="sm" />
        </AvatarGroup>
        <AvatarGroup label="Eva, Fermín and Gorka" surface="page">
          <Avatar name="Eva" size="lg" />
          <Avatar name="Fermín" size="lg" />
          <Avatar name="Gorka" size="lg" />
        </AvatarGroup>
      </Row>
    </>
  );
}

export const avatar: Part = { name: 'Avatar', Sample: Avatars };
