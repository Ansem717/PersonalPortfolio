import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const {default:JSZip}=await import(pathToFileURL(path.join(process.env.ATLAS_NODE_MODULES||'website/publishing/node_modules','jszip/lib/index.js')));
const bytes=fs.readFileSync('website/release/winding-atlas-content-plugin.zip'),zip=await JSZip.loadAsync(bytes),manifest=JSON.parse(fs.readFileSync('website/release/plugin-manifest.json'));
const names=Object.keys(zip.files);assert.ok(names.every(n=>n.startsWith('winding-atlas-content/')));assert.ok(!names.some(n=>/\.test-runtime|publishing\/|checks\/|node_modules|homepage-goal/.test(n)));
assert.ok(!names.some(n=>/initial-content\/.*\.md$/.test(n)));
assert.equal(manifest.version,'3.1.3');assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest.archiveSha256);
for(const record of manifest.files){const archived=await zip.file('winding-atlas-content/'+record.path).async('nodebuffer');assert.equal(createHash('sha256').update(archived).digest('hex'),record.sha256,record.path);}
for(const name of ['editor.php','assets/admin-editor.js','assets/admin.css','experience.php','assets/admin.js','assets/live-atlas.js','assets/content-compiler.js','portfolio.php','initial-content/Contact Me/content.md.php'])assert.ok(zip.file('winding-atlas-content/'+name),name);
assert.match(await zip.file('winding-atlas-content/winding-atlas-content.php').async('string'),/Version: 3\.1\.3/);
assert.doesNotMatch(await zip.file('winding-atlas-content/assets/live-atlas.js').async('string'),/test-mail-mode|test-login|\/test-mail|UNPUBLISHED SENTINEL/);
assert.doesNotMatch(await zip.file('winding-atlas-content/portfolio.php').async('string'),/travel-tip|travel-help|Got it/);
assert.doesNotMatch(await zip.file('winding-atlas-content/assets/live-atlas.js').async('string'),/atlas-camera-tip|showTravelHelp/);
for(const variant of ['desktop','mobile']){assert.equal(zip.file(`winding-atlas-content/initial-content/Assets/guide-${variant}.md.php`),null);assert.equal(names.filter(n=>n.startsWith(`winding-atlas-content/initial-content/Assets/guide-${variant}-`)&&n.endsWith('.png')).length,variant==='desktop'?6:5);}
const publicHtml=fs.readFileSync('website/release/static/index.html','utf8');assert.doesNotMatch(publicHtml,/I built this website by directing|AI-First|—/);
for(const variant of ['desktop','mobile'])for(const suffix of ['','-skip','-links'])assert.ok(zip.file(`winding-atlas-content/initial-content/Assets/map-guide-${variant}${suffix}.png`));
const homeSource=await zip.file('winding-atlas-content/initial-content/content.md.php').async('string'),homeMarkdown=Buffer.from(homeSource.slice('<?php exit; ?>\n'.length),'base64').toString();assert.match(homeMarkdown,/Start with \*\*\[Map Guide\]\(#map-guide\)\*\*/);assert.match(homeMarkdown,/"atlas:center"/);assert.doesNotMatch(homeMarkdown,/atlas:example|Explore the Atlas/);
fs.writeFileSync('website/release/plugin-package-validation.json',JSON.stringify({version:manifest.version,archiveBytes:bytes.length,archiveSha256:manifest.archiveSha256,allManifestHashesMatch:true,guardedBundledMarkdown:true,testToolingExcluded:true,publicGeneratedOutputExcludesDraftAndOldPunctuation:true},null,2));
console.log(`PASS: plugin ZIP structure, ${manifest.files.length} file hashes, guarded sources, test-tooling exclusion and generated public draft filtering.`);
