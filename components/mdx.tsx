import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Callout as FumaCallout } from 'fumadocs-ui/components/callout';
import * as TabsComponents from 'fumadocs-ui/components/tabs';
import * as StepsComponents from 'fumadocs-ui/components/steps';
import * as AccordionComponents from 'fumadocs-ui/components/accordion';
import * as FilesComponents from 'fumadocs-ui/components/files';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import type { MDXComponents } from 'mdx/types';
import {
  ShotHome,
  ShotNotification,
  ShotBackground,
  ShotSetup,
  ShotProviders,
  ShotConfigAzure,
  ShotImmersive,
  ShotImmersiveAdvanced,
  ShotImmersiveMore,
  ShotAbout,
  ShotKeyAliyun,
  ShotKeyVolcengine,
  ShotKeyTencent,
  ShotKeyMiniMax,
  ShotKeyXiaomi,
  ShotKeyFishAudio,
  ShotKeyElevenLabs,
} from '@/components/shots';
import { AbiPicker } from '@/components/AbiPicker';
import { ReleaseHistory } from '@/components/ReleaseHistory';
import { RoleDemo } from '@/components/RoleDemo';
import { WaveBars } from '@/components/WaveBars';
import { MdxTable } from '@/components/MdxTable';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    ...TabsComponents,
    ...StepsComponents,
    ...AccordionComponents,
    ...FilesComponents,
    img: (props) => <ImageZoom {...(props as any)} />,
    table: MdxTable,
    Callout: (props: ComponentProps<typeof FumaCallout>) => (
      <FumaCallout {...props} className={cn('tf-callout', props.className)} />
    ),
    ShotHome,
    ShotNotification,
    ShotBackground,
    ShotSetup,
    ShotProviders,
    ShotConfigAzure,
    ShotImmersive,
    ShotImmersiveAdvanced,
    ShotImmersiveMore,
    ShotAbout,
    ShotKeyAliyun,
    ShotKeyVolcengine,
    ShotKeyTencent,
    ShotKeyMiniMax,
    ShotKeyXiaomi,
    ShotKeyFishAudio,
    ShotKeyElevenLabs,
    AbiPicker,
    ReleaseHistory,
    RoleDemo,
    WaveBars,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
