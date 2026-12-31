import { Brand, type BrandSize } from '@zigordev/ui-native';
import { Image } from 'react-native';
import { useTranslations } from 'use-intl';
import icon from '../assets/logo/icon.png';

const sides = { sm: 24, md: 28 } as const satisfies Record<BrandSize, number>;

export function AppBrand({ size = 'md' }: { readonly size?: BrandSize }) {
  const t = useTranslations('app');
  const side = sides[size];
  return (
    <Brand
      logo={<Image source={icon} style={{ width: side, height: side, borderRadius: side / 4 }} />}
      name={t('name')}
      size={size}
    />
  );
}
