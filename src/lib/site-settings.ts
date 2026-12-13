import type { Prisma, SiteSetting } from "@prisma/client";

export function settingValueToString(value: Prisma.JsonValue): string {
  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (value === null) {
    return "";
  }

  return JSON.stringify(value);
}

export function createSettingsMap(settings: SiteSetting[]) {
  return Object.fromEntries(
    settings.map((setting) => [
      setting.key,
      settingValueToString(setting.value),
    ]),
  );
}
