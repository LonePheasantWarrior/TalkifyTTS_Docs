import defaultMdxComponents from 'fumadocs-ui/mdx';
import * as TabsComponents from 'fumadocs-ui/components/tabs';
import * as StepsComponents from 'fumadocs-ui/components/steps';
import * as AccordionComponents from 'fumadocs-ui/components/accordion';
import * as FilesComponents from 'fumadocs-ui/components/files';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import type { MDXComponents } from 'mdx/types';
import {
  ShotHome,
  ShotSetup,
  ShotProviders,
  ShotImmersive,
  ShotStudio,
  ShotLocalModel,
  ShotAbout,
  ShotKeyAliyun,
  ShotKeyVolcengine,
  ShotKeyTencent,
  ShotKeyMiniMax,
  ShotKeyXiaomi,
} from '@/components/shots';
import { AbiPicker } from '@/components/AbiPicker';
import { RoleDemo } from '@/components/RoleDemo';
import { WaveBars } from '@/components/WaveBars';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    ...TabsComponents,
    ...StepsComponents,
    ...AccordionComponents,
    ...FilesComponents,
    img: (props) => <ImageZoom {...(props as any)} />,
    ShotHome,
    ShotSetup,
    ShotProviders,
    ShotImmersive,
    ShotStudio,
    ShotLocalModel,
    ShotAbout,
    ShotKeyAliyun,
    ShotKeyVolcengine,
    ShotKeyTencent,
    ShotKeyMiniMax,
    ShotKeyXiaomi,
    AbiPicker,
    RoleDemo,
    WaveBars,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
