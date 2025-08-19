// components/icons/index.ts
// import { SnowflakeIcon } from "./SnowflakeIcon";
// import { FireIcon } from "./FireIcon";
// import { LightningIcon } from "./LightningIcon";
// import { ShieldIcon } from "./ShieldIcon";

import { SnowflakeIcon } from "./SnowflakeIcon";
import { FireIcon } from "./FireIcon";
import { LightningIcon } from "./LightningIcon";
import { ShieldIcon } from "./ShieldIcon";

export const ICONS = {
  snowflake: SnowflakeIcon,
  fire: FireIcon,
  lightning: LightningIcon,
  shield: ShieldIcon,
} as const;

export type IconType = keyof typeof ICONS;
