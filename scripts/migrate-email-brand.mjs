import ts from "typescript";
import { readFile, writeFile } from "node:fs/promises";
const files = ["lib/email-templates.ts","lib/interviews/email-templates.ts","lib/recruitment/email-templates.ts","lib/crm-meetings/templates.ts","lib/email/transactional.ts","lib/settings/diagnostics.ts","lib/crm.ts"];
for (const path of files) {
  let text = await readFile(path,"utf8");
  const source = ts.createSourceFile(path,text,ts.ScriptTarget.Latest,true);
  const edits=[];
  function visit(node) {
    if (ts.isShorthandPropertyAssignment(node) && node.name.text === "html") edits.push([node.getStart(source),node.end,"html: brandEmail(html)"]);
    if (ts.isPropertyAssignment(node) && node.name.getText(source) === "html" && !node.initializer.getText(source).startsWith("brandEmail(")) edits.push([node.initializer.getStart(source),node.initializer.end,`brandEmail(${node.initializer.getText(source)})`]);
    ts.forEachChild(node,visit);
  }
  visit(source);
  if (!edits.length) continue;
  for (const [start,end,value] of edits.sort((a,b)=>b[0]-a[0])) text=text.slice(0,start)+value+text.slice(end);
  text='import { brandEmail } from "@/lib/email/brand";\n'+text;
  await writeFile(path,text);
}
