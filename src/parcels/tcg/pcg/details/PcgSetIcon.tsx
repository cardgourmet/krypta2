const images = import.meta.glob<string>('/src/parcels/tcg/pcg/icons/sets/**/*.{png,svg}', {
  eager: true,
  import: 'default',
});

/** Returns the bundled icon of a set, not every set has one. */
export function findPcgSetIcon(setCode: string) {
  const fileName = `${setCode.toLowerCase()}.`;
  // compared by file name, a plain substring check would also match codes contained in other paths
  const entry = Object.entries(images).find(([path]) => path.split('/').at(-1)?.startsWith(fileName));

  return entry ? { name: entry[0], url: entry[1] } : undefined;
}

export function PcgSetIcon({ setCode }: { setCode: string }) {
  const icon = findPcgSetIcon(setCode);
  if (!icon) return null;

  return <img alt={icon.name} src={icon.url} width={28} />;
}
