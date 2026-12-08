import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const origin=process.env.ATLAS_TEST_ORIGIN||'http://127.0.0.1:4186';
const {compileContent}=await import('../wordpress-plugin/winding-atlas-content/assets/content-compiler.js');
await fetch(origin+'/reset-test');
const fixture='# Home\n\nOpening.\n\n## Keep\n\nOne.\n\n## Hidden\n\nUNPUBLISHED SENTINEL\n\n### Repeat\n\nHidden detail.\n\n## Keep\n\nTwo.\n\n### Repeat\n\nVisible detail.\n\n```md\n## Literal heading\n```\n\n## Tail\n\nEnd.';
const id='a'.repeat(32),oldId='b'.repeat(32),base=path.resolve('website/publishing/.test-runtime/uploads/winding-atlas-content/revisions');
for(const revision of [id,oldId]){fs.mkdirSync(path.join(base,revision),{recursive:true});fs.writeFileSync(path.join(base,revision,'content.md'),fixture);}
fs.writeFileSync('website/publishing/.test-runtime/test-state.json',JSON.stringify({wac_revision:id,wac_previous:oldId,wac_visibility:{home:{hidden:{status:'draft',title:'Hidden'},'old-name':{status:'draft',title:'Renamed'}}}}));
const publicResponse=await fetch(origin+'/wp-json/winding-atlas/v1/content');assert.equal(publicResponse.status,200);const publicManifest=await publicResponse.json();assert.doesNotMatch(JSON.stringify(publicManifest),/UNPUBLISHED SENTINEL|Hidden detail/);
const {data,warnings}=await compileContent(publicManifest);assert.deepEqual(warnings,[]);assert.deepEqual(data.pages[0].sections.map(s=>s.anchor),['','keep','keep-2','tail']);assert.equal(data.pages[0].anchors['repeat-2'],2);assert.equal(data.pages[0].anchors['literal-heading'],undefined);
for(const revision of [id,oldId]){assert.equal(fs.existsSync(path.join(base,revision,'content.md')),false);assert.equal(fs.existsSync(path.join(base,revision,'content.md.php')),true);const r=await fetch(origin+'/publishing/.test-runtime/uploads/winding-atlas-content/revisions/'+revision+'/content.md.php');assert.equal(await r.text(),'');}
const preview=await (await fetch(origin+'/wp-json/winding-atlas/v1/content?atlas_drafts=1',{headers:{cookie:'test-admin=yes','X-WP-Nonce':'test-nonce'}})).json();assert.match(JSON.stringify(preview),/UNPUBLISHED SENTINEL/);
const admin=await (await fetch(origin+'/admin',{headers:{cookie:'test-admin=yes'}})).text();assert.match(admin,/Review unmatched or renamed section: home \/ old-name/);assert.ok(admin.includes('value="published" selected'));
const settings=JSON.parse(fs.readFileSync('website/publishing/.test-runtime/test-state.json')).wac_visibility;assert.equal(settings.home.hidden.status,'draft');assert.equal(settings.home.tail.status,'published');assert.equal(settings.home['old-name'].status,'draft');
fs.writeFileSync('website/release/visibility-validation.json',JSON.stringify({migrationOfExistingAndRollbackSnapshots:true,guardedSourceDirectAccessEmpty:true,publicDraftProseExcluded:true,authenticatedPreview:true,duplicateAndLowerHeadingAnchorsPreserved:true,fencedHeadingsIgnored:true,newSectionsPublished:true,unmatchedEntriesFlagged:true},null,2));
console.log('PASS: existing snapshot migration, direct-source protection, draft filtering, original duplicate/H3 anchors, fenced literals, new-section defaults and unmatched-entry review.');
