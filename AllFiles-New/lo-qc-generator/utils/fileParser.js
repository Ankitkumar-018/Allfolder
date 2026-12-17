export function parseFiles(text) {
  const files = {};
  const regex = /===FILE:\s*(.*?)===\n([\s\S]*?)(?=\n===FILE:|$)/g;

  let match;

  while ((match = regex.exec(text)) !== null) {
    const fileName = match[1].trim();
    const content = match[2].trim();
    files[fileName] = content;
  }

  return files;
}