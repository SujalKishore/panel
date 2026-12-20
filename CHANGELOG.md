## 0.2.2
- Filename inference and embedded ComicInfo metadata for ZIP/CBZ.
- Refresh missing metadata without replacing manual fields.
- Publisher, writer, year, volume and summary editing.

## Beta 0.1.10
- Fix linked ZIP reader TypeScript superclass access; enable skipLibCheck and CI typecheck.
- Validate linked byte ranges and reject incomplete reads.
- Relink moved originals by matching name, size and page count, preserving progress.
- Roll back linked reference if copy deletion fails; improve page errors and layout constraints.
- Clarify web storage estimates.

## Beta 0.1.0
- 22 selectable color themes and 12 original in-app logo marks.
- Live preview, theme filters, independent logo selection and reset.
- Existing archive and updater code retained.

# Beta 0.0.9
- CBR/RAR enabled in library picker and expanded MIME filters.
- Preserve browser webpack fix.
- Update storage preflight and failed download cleanup.
- Beta branding; numeric release tags retained.

## 0.0.8
- CBR/RAR import and page extraction in a dedicated worker.
- Archive signature detection and clearer import errors.
- Existing CBZ reader and native updater retained.
- RAR decoder loads compressed archive into memory; solid archives may be slower. Password-protected archives are unsupported.

## 0.0.7
- Native PackageInstaller sessions, unique APK names, SHA-256 verification using GitHub release asset digest, package/version/signature checks and installer status messages.

# v0.0.5 — Performance hotfix
- Random-access CBZ reading from stored blobs; serial on-demand extraction.
- Three-page cache in single mode; five-page batches in vertical mode.
- Release image URLs and archive on reader exit.
- Preserve existing IndexedDB and library metadata.

# v0.0.4

- Discovery categories, curated search shortcuts, result counts and empty states.
- Retains v0.0.3 signing and native updater; existing storage unchanged.
- Google Books results are keyword-based, not verified publisher catalogs.

# 0.0.3 — Stability

Gradle release signing, certificate and alignment checks, automatic publishing, installer URI grant improvements. Existing library and UI unchanged.

# PANEL 0.0.2
- Mobile editorial home, five themes, five-tab navigation and quick links.
- Favorites, ratings, library search, sorting, status filters, removal confirmation.
- Collection completion goal and progress indicators.
- Reader swipes, direction preferences, zoom controls, single-page chrome toggle and page bookmarks.
- JSON library metadata export and merge import (not comic files).
- Retains native updater, package ID and storage keys; includes Android SDK package fix.
- Online chapter reading, PDF/CBR and cloud sync are not included.

## 0.0.6
- Cover-first visual overhaul, compact library management, theme previews, refreshed navigation and statistics.
- Preserve archive reader and signing configuration; derive APK verification version dynamically.

## Beta 0.1.1
- Immersive reader overlay, double-page layout, tap zones, zoom gestures, fit controls and numbered page navigator.
- Vertical reading retains five-page batches to bound memory use.

## 0.1.2
- Series and issue metadata, named collections, grouping, list layout, bulk status and collection editing.

## Beta 0.1.4
- Offline local cover thumbnails, sequential backfill and retry.
- Storage estimate and avoidance of redundant archive writes.

## Beta 0.1.5
- Fixed viewport shell and independently scrolling content; constrained release notes and removed raw URLs.
- Added on-demand PDF page rendering and PDF cover generation.

## 0.1.6
- Local reading activity, streaks, monthly time, heatmap and achievements.
- Clarify imported archive storage duplication.

## Beta 0.1.8
- Restored original wordmark; removed in-app logo selection.
- Theme search, custom accent, compact library, optional Android launcher icons.

## Beta 0.1.9
- Linked ZIP range reads, verified conversion of stored copies, system bar contrast and page navigation haptics.

## 0.2.0
- Paginated Internet Archive public-domain discovery, permission recheck, cancellable downloads and offline reading. Commercial catalog links remain external.

## 0.2.1
- Native Archive download transport with bounded temporary file and cleanup.
- Six persistent event checklists.
