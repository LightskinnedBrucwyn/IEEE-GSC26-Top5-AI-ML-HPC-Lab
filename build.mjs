import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const js = await build({
  entryPoints: ["app.js"],
  bundle: true,
  minify: true,
  write: false,
  legalComments: "inline",
});
const code = js.outputFiles[0].text.replaceAll("</script", "<\\/script");
const license = readFileSync("THREE-LICENSE.txt", "utf8");
writeFileSync(
  "template.html",
  readFileSync("shell.html", "utf8").replace(
    "__APP__",
    () => "/* " + license + " */\n" + code,
  ),
);
