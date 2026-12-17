// URLs of the bundled fallback fonts, keyed like "arimo/400Regular/Arimo_400Regular.ttf".
const files = import.meta.glob(
  '../node_modules/@expo-google-fonts/{arimo,tinos,cousine,carlito,caladea,roboto,open-sans,lato,montserrat}/{400Regular,400Regular_Italic,700Bold,700Bold_Italic}/*.ttf',
  { query: '?url', import: 'default', eager: true },
);

export const fontUrls = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('@expo-google-fonts/')[1], url]),
);
