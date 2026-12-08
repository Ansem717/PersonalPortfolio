# Winding Atlas Content 3.1.3: install and publish

Install `website/release/winding-atlas-content-plugin.zip` through **Plugins**. Keep your current theme. The historical theme/static ZIPs are not needed.

## Host discovery, backups and staging

The domain does not establish WordPress.com hosting, another WordPress host, account plan or administrator capabilities. Check the hosting/billing dashboard and confirm plugin upload/activation, required PHP extensions, writable uploads and REST access with the host. Historical plan/SFTP tables are dated research, not current entitlement evidence. Test on staging when available; a static preview does not validate WordPress integration.

Record the installed plugin/theme version, homepage/Reading settings, current content revision, recipient, important URLs and any customizations. Keep a full host-supported files/database backup and verify how to restore it. Tools → Export can supplement that backup but does not preserve all plugins, theme settings or asset files. Retain the previous ZIP and upload/database backup through review. No host account capability or staging restore has been verified by this cleanup.

## Installation

1. Keep a current host backup of site files and the WordPress database. Requirements: WordPress 6.5+, PHP 7.4+ with DOM/XML and mbstring, writable uploads, and working REST endpoints.
2. Open **Plugins → Add New Plugin → Upload Plugin**. Choose the ZIP and **Install Now**.
3. First installation: **Activate Plugin**. Existing installation: **Replace current with uploaded**, then confirm Winding Atlas Content **3.1.3** is active.
4. Open **Portfolio Content**. A first installation uses the current content bundled in the ZIP. Replacement preserves previously uploaded content, homepage mode, and mail recipient. Localhost settings/editor saves are not automatically transferred.

## Content

The retained 3.1.3 ZIP includes the content snapshot present when it was built. Its 96 manifest hashes establish packaged identity, not future synchronization with repository or hosted edits. A separate content upload is optional for a first installation. If you previously uploaded a content snapshot, replacing the plugin does not overwrite it. To synchronize it with the current repository:

1. Expand **Import a complete content folder**.
2. Select `C:\Users\me\source\repos\PersonalPortfolio\website\content`, choosing **content** itself.
3. Choose **Upload content folder** and wait for success. This replaces the entire snapshot, including removing files absent from the folder. Merge any hosted editor changes into the local folder first.

You can also select a page, edit its Markdown, and **Save Markdown**, or use **Add child page**. Status is in Markdown: `## Section title {draft}` hides a section publicly while retaining it in authenticated previews. Remove `{draft}` to publish. Keep Home's **How I Built This Website** draft marker unless you decide to publish it.

## Preview and publish

1. Confirm **Contact mail → Recipient email**, then **Save contact email**. The plugin uses WordPress `wp_mail`; your host or SMTP plugin must provide transport. Test actual inbox receipt.
2. Choose **Preview portfolio**. It includes drafts for logged-in administrators without changing what anonymous visitors see. Check Home, Map Guide, navigation, images, and downloads.
3. Choose **Show portfolio on homepage**. Purge your host/cache-plugin homepage cache if enabled.
4. Open your domain in a private/logged-out window. Check loading, Map Guide, public draft exclusion, your physical phone, and receipt of a Contact Me message.

On the host, protected `.md.php` source URLs must return an empty or access-denied response, never PHP source/base64 text. Public REST responses must exclude draft prose, and administrator previews must not be publicly cached.

## Hosted checks and troubleshooting

Share fragment URLs copied after navigation, for example `https://andymalik.com/#/About%20Me/Producer%20Digest`; the fragment stays in the browser and atlas paths need no server directory rewrites. Preserve source folder/heading names or update links after renaming. Keep HTTPS and check mixed-content, REST/module loading, Blob/asset policies, cache/CDN and optimization/security-plugin interactions in the actual host environment. Do not change DNS or WordPress root files to install this plugin.

| Symptom | Checks |
| --- | --- |
| Plugin upload missing/rejected | Administrator capability, host restrictions, correct single-plugin-folder ZIP, upload limits |
| Blank/loading view | Browser console/network and PHP logs, REST authorization/JSON, required extensions and active version |
| Missing image/download | Complete snapshot, case/space-preserving source paths, REST/assets and security policy |
| Wrong page after refresh | Copy exact fragment URL; inspect renamed folder/heading anchors |
| Old homepage/content | Confirm active plugin and saved snapshot before clearing browser/host/CDN caches |
| PHP fatal error | Use dashboard/host recovery to disable or restore plugin, then restore full backup if required |

Check anonymous responses and hidden-section direct URLs, authenticated drafts, guarded `.md.php` requests, public cache isolation, images/downloads, keyboard/reduced motion, navigation/history and physical-phone browser chrome/safe areas. Keep **How I Built This Website** Draft after any temporary publish test. For Contact Me, verify validation, duplicate prevention and error recovery as well as actual inbox receipt; wp_mail acceptance/local capture alone is insufficient. Report browser, URL, active version and reproduction steps when collecting failures.

## Recovery and future changes

- **Restore theme homepage** restores the existing theme homepage and keeps portfolio content. Deactivation also removes the override.
- **Restore previous content** swaps whole content revisions. Press again to switch back. It does not roll back plugin code.
- Text/assets changes need a Markdown save or complete folder import. Website code/styles changes need a new plugin ZIP.
- Hosted editor changes do not update your repository. Saved uploaded content survives plugin replacement.
- Pre-2.1 plugin versions cannot read guarded Markdown; rolling back to those requires the matching full backup.

Historical local checks are recorded in [manual review and pending checks](../docs/homepage-manual-validation.md); none were rerun by this cleanup. The 3.1.3 package/source hashes are retained, while its packaged readme still says Stable tag 2.1.0 and describes superseded visibility controls. Metadata correction and regeneration are deferred work unit B. Hosted WordPress compatibility, source protection, physical-phone behavior, caching and actual inbox delivery remain unverified. Earlier saved hosted HTML tagged 2.0.0 establishes only prior capture evidence, with deployment actor unknown; this pass performed no deployment or live inspection.
