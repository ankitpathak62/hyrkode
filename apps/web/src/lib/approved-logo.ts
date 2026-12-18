// Local company files are visible by default. Deployments can opt in to a restricted list.
export function approvedLogo(path: string) {
  const file = path.match(/^\/logos\/companies\/([a-z0-9_-]+)\.(svg|png|webp)$/i);
  if (!file) return false;
  const allowed = process.env.NEXT_PUBLIC_APPROVED_LOGOS?.trim();
  return !allowed || allowed.split(',').some(name => name.trim() === file[1]);
}
