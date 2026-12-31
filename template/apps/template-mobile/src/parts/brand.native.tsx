import { Brand } from '@zigordev/ui-native';
import { Image } from 'react-native';
import icon from '../../assets/logo/icon.png';
import type { Part } from './gallery';

function Logo({ side }: { readonly side: number }) {
  return <Image source={icon} style={{ width: side, height: side, borderRadius: side / 4 }} />;
}

function Brands() {
  return (
    <>
      <Brand logo={<Logo side={28} />} name="Template" />
      <Brand logo={<Logo side={24} />} name="Template" size="sm" />
      <Brand
        logo={<Logo side={28} />}
        name="The Football Pool of the Thursday Evening Team of the Office"
      />
    </>
  );
}

export const brand: Part = { name: 'Brand', Sample: Brands };
