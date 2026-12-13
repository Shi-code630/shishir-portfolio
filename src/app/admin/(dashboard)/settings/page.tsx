import { AdminEntityList } from "@/components/admin/admin-entity-list";
import { SiteSettingForm } from "@/features/settings/site-setting-form";
import { deleteSiteSetting } from "@/features/settings/actions";
import {
  getSiteSettingByKey,
  getSiteSettings,
} from "@/features/settings/queries";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const { key } = await searchParams;
  const [settings, setting] = await Promise.all([
    getSiteSettings(),
    key ? getSiteSettingByKey(key) : Promise.resolve(null),
  ]);

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-8">
        <p className="text-sm uppercase tracking-[0.2em] text-zinc-500">
          Dynamic Content
        </p>
        <h1 className="mt-2 text-3xl font-semibold">
          {setting ? `Edit setting: ${setting.key}` : "Site settings"}
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Edit any setting below to update text, branding, and contact details live across the portfolio.
        </p>
      </header>
      <SiteSettingForm setting={setting ?? undefined} />
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold">All settings</h2>
        <AdminEntityList
          items={settings.map((item) => ({
            id: item.key,
            title: item.key,
            subtitle: JSON.stringify(item.value),
          }))}
          editHref={(itemKey) => `/admin/settings?key=${encodeURIComponent(itemKey)}`}
          deleteAction={deleteSiteSetting}
          idFieldName="key"
          emptyMessage="No site settings yet."
        />
      </section>
    </div>
  );
}
