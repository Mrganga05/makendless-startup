/** Services that have a picture in ServiceScenes.tsx. A service added later in /admin simply shows no picture. */
export const SERVICES = ["short-videos", "long-videos", "motion-graphics", "websites", "automation", "ai-assistants", "saas", "apps", "website-care", "meta-google-ads", "social-media", "local-presence"] as const;
export type ServiceId = (typeof SERVICES)[number];
export const hasScene = (id: string) => (SERVICES as readonly string[]).includes(id);
