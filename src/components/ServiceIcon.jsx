import React from 'react';
import {
  Wrench,
  Cog,
  Disc,
  BatteryCharging,
  CircleDot,
  Wind,
  Droplets,
  Compass,
  Sparkles,
  Paintbrush,
  AlertTriangle,
} from 'lucide-react';

const ICON_MAP = {
  Wrench,
  Cog,
  Disc,
  BatteryCharging,
  CircleDot,
  Wind,
  Droplets,
  Compass,
  Sparkles,
  Paintbrush,
  AlertTriangle,
};

export default function ServiceIcon({ name, size = 26 }) {
  const IconComp = ICON_MAP[name] || Wrench;
  return <IconComp size={size} aria-hidden="true" />;
}
