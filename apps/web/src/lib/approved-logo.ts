export function approvedLogo(path: string) {
  const file = path.match(/^\/logos\/companies\/([a-z0-9-]+)\.(svg|png|webp|jpe?g)$/i);
  return !!file && (process.env.NEXT_PUBLIC_APPROVED_LOGOS ?? '').split(',').some(name => name.trim() === file[1]);
}
