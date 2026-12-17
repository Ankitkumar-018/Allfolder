import fs from "fs";
import path from "path";

export function saveFiles(lo, files) {
  const basePath = `./output/Module-${lo.module}/${lo.topic}/${lo.loCode}`;

  Object.entries(files).forEach(([fileName, content]) => {
    const fullPath = path.join(basePath, fileName);

    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content);
  });

  console.log("✅ Saved:", lo.loCode);
}