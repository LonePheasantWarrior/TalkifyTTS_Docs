import { defineTranslations } from 'fumadocs-core/i18n';
import { uiTranslations } from 'fumadocs-ui/i18n';
import { zhCN } from '@fumadocs/language/zh-cn';

export const translations = defineTranslations()
  .extend(uiTranslations())
  .preset(zhCN());
