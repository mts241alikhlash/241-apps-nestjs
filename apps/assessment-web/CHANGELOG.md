# assessment-web

## 0.10.0

### Minor Changes

- 4977bd8: Prepare Rapor Digital PERSIS files per class. Operators download the class roster for the PERSIS website, upload the package ZIP it makes, see where each PERSIS subject's score comes from, and download the package's Excel files filled from the scores sent to the homeroom teacher, with Daurah Santri taken from Tahfidz and Pembiasaan Membersihkan Lingkungan Satuan Pendidikan taken from the cocurricular score. Upload, preview and finalization stay on the PERSIS website. New permission `rapor-digital.manage` for operators and academic admins.

## 0.9.4

### Patch Changes

- 2e7d372: Add Sikap Siswa and Legger homeroom views under Wali Kelas, wire Impor / Ekspor Excel and Kirim ke RDM into Guru Pengampu, add RDM account configuration to Konfigurasi RDM, switch Daftar Kelas Mengajar to table view with cascading class filters, fix sticky card footers and centered dialog rendering, scope legacy assessment sidebar menus to admin/coordinator permissions, include Jumlah/Rata-rata/Peringkat and centered Kepala Madrasah signature in Cetak Rapor, and standardize signer numbers to NIP only.
- Updated dependencies [2e7d372]
  - @mts241alikhlash/ui@0.7.2
  - @mts241alikhlash/platform@0.3.5

## 0.9.3

### Patch Changes

- ba1e65b: Port the RDM-style assessment UI and backend workflow: dynamic Tugas Utama and Tugas Tambahan sidebar navigation, class teaching tabs with score submission and bulk fill, classroom score lock/unlock tied to report card publishing, cocurricular submission workflow, 60:40 default final score weights, adjustedScore preservation for exam items, and enriched teacher, curriculum, competency, gender, and birth place/date metadata.
- Updated dependencies [ba1e65b]
  - @mts241alikhlash/ui@0.7.1
  - @mts241alikhlash/web-shared@0.4.1
  - @mts241alikhlash/platform@0.3.4

## 0.9.2

### Patch Changes

- 36c599b: The dashboard no longer crashes for roles without any dashboard permission, such as an extracurricular coach: the school dashboard shows only with `dashboards.read`, and other roles see the empty dashboard instead of a failed school dashboard request.

## 0.9.1

### Patch Changes

- 987069b: The RDM push now sets the class weights in RDM to the submitted summative and final-exam weights before uploading, so teachers no longer change them by hand in RDM. The RDM push dialog follows the dialog standard (scrolling body, floating fields for the RDM account, standard footer, data table for score differences), and the RDM push page lists class-subjects in a data table.

## 0.9.0

### Minor Changes

- 37e599c: Push a class-subject's scores sent to the homeroom teacher straight into the self-hosted RDM: teachers save their RDM account once and press the RDM push button on the final scores page; operators push a whole semester from a new RDM push page. The service logs in to RDM as the teacher, uploads the summative and final-exam templates, checks RDM's report scores against the app, and only then sends them. New permission `assessment-items.rdm-push-all`.

## 0.8.1

### Patch Changes

- 78e7753: Send a type-weighted Sumatif to RDM per item when the type weights follow the item counts, per type when the weighted types share equally, and as one value only when the weights differ, so materials survive where RDM's equal-weight average allows; type averages are rounded first in the per-type layout so the app and RDM agree.

## 0.8.0

### Minor Changes

- e816dc5: Let a class-subject split its Sumatif weight across Harian, Tugas, Praktikum and ASTS. The final score then weighs each type's average inside Sumatif, and the RDM export writes that Sumatif as a single SUM sheet so RDM's Nilai Rapor still matches. Class-subjects without the split keep averaging every item equally.

## 0.7.1

### Patch Changes

- b01a8a0: Save rapor data with only the fields the homeroom endpoint accepts, so the student's name, NIS, NISN, gender and birth details no longer make the save fail with 400.

## 0.7.0

### Minor Changes

- e29a8be: Compute the subject final score the way RDM computes Nilai Rapor: every assessed item as a whole 0-100 value with an empty item counted as 0, Rerata Sumatif as the rounded average of all non-ASAS items, then Sumatif and ASAS combined with two weights and rounded half up. Weights become Sumatif and ASAS (the old per-type weights add up into Sumatif), item weight no longer counts, and a class-subject without weights weighs 1:1. Final scores, the final score PDF, the legger and report cards print whole numbers; the final score response replaces the per-type fields, `typeWeights` and `missingTypes` with `sumatif`, `sas`, `weights` and per-item `value`.

## 0.6.3

### Patch Changes

- f40cbb9: Type multipart uploads end to end: generated clients map `format: binary` to `Blob`, uploads send typed bodies through the new `toFormData` serializer instead of `as never`, exam scores are typed as the `{ data, total, page, limit }` body the service sends, and row-delete callbacks resolve to `void`.
- Updated dependencies [d66ebae]
- Updated dependencies [f40cbb9]
  - @mts241alikhlash/ui@0.7.0
  - @mts241alikhlash/web-shared@0.4.0
  - @mts241alikhlash/platform@0.3.3

## 0.6.2

### Patch Changes

- Updated dependencies [675dfe6]
  - @mts241alikhlash/ui@0.6.2
  - @mts241alikhlash/platform@0.3.2

## 0.6.1

### Patch Changes

- 58b2961: "Kirim ke Wali Kelas" sends an empty JSON object instead of `null`, which the server rejected with a 400. A failed send or manual-score save now shows an error message instead of crashing the Nilai Akhir page.

## 0.6.0

### Minor Changes

- 4694acd: Subject teachers now send a subject's scores for a class to the homeroom teacher with "Kirim ke Wali Kelas" on Nilai Akhir. Each send stores a copy of the scores, items and type weights; Nilai Akhir for readers, the legger, rapor data and report card generation read the latest send, so later edits stay a draft until the next send. Editors see when the subject was last sent and whether it has unsent changes; a subject never sent shows "Belum dikirim". The migration records the current scores of every teaching assignment as an initial send so nothing disappears at deploy.

## 0.5.1

### Patch Changes

- 94f7c70: A weighted assessment type the class has already been scored in now counts as zero for a student who has no score in it, so final scores, the legger and report cards keep the full weighting instead of renormalizing over the types the student happens to have. Types nobody in the class has been scored in yet are still left out. The final score detail dialog shows such a type as "Belum ada nilai, dihitung 0".

## 0.5.0

### Minor Changes

- b5033ef: An exam score sent from Istiqra can be adjusted, such as after a remedial. The original stays; the adjusted score counts in the final scores, the legger, the report card, RDM, the dashboards and a student's own scores, and the exam scores, final scores and score entry pages mark it the same way. Score entry edits an adjusted score as an adjustment, so the original is never overwritten. The curriculum vice principal may now change any score, like the academic admin.
- b5033ef: An extracurricular coach manages the members of the extracurricular they supervise from the extracurricular scores page (Manage Members button), without waiting for the coordinator. The new permission `extracurricular-members.manage` goes to the extracurricular coach role with `classrooms.read` and `enrollments.read`; academic-service lets it change only the members of an extracurricular whose supervisor is the caller. The extracurricular scores page lists a coach only the extracurriculars they supervise; the coordinator and admin still see every one.
- b5033ef: The final scores page prints the shown subject of a class as a PDF, so a subject teacher can check the scores on paper.

### Patch Changes

- b5033ef: RDM import no longer skips a sheet whose name cell (B2) is empty. Workbooks exported from RDM often fill only the material, so every sheet was skipped and nothing was imported. Such a sheet is now imported under its sheet name (SUM 1, SUM 2, ...), with its material. A KKTP written the RDM way, as text with a comparison sign and a pass note such as `> 70 (...)`, is read as 70 instead of being skipped as invalid. The import preview shows each sheet's material under its name, and the notice says a workbook downloaded from RDM works as well as the downloaded template.

## 0.4.2

### Patch Changes

- 51394c9: Fix findings from the assessment-web walkthrough. The student enrollment list returns each student's NIS, so Input Presensi shows it instead of "-". Final scores keep Nilai Akhir and Predikat pinned beside Ketuntasan on laptop widths. A table toolbar wraps the search box to its own line when the filters fill the row. Assessment filters and the homeroom student picker no longer clear when the selected option is picked again (`AppCombobox` gains `clearable`, on by default). Grades in Input Presensi sort by level, Legger shows decimals with a comma, the extracurricular page asks for an extracurricular before saying it has no members, attendance pages are titled Presensi like the menu, the weights page counts "mata pelajaran", "tingkat" and "kelas", the sidebar toggle reads "Ciutkan menu"/"Lebarkan menu", and the dashboard no longer repeats a class code as its name.
- 8c976b1: The grading student list of an exam now lists every student enrolled in the class. A student who has not sat the exam or its makeup has a row with no session, a score of 0 and the status "Belum mengerjakan" or "Belum ikut susulan". The exam scores page in assessment-web also lists every student of the class, with 0 and "Belum ada nilai" for those without a sent score.
- Updated dependencies [51394c9]
  - @mts241alikhlash/ui@0.6.1
  - @mts241alikhlash/platform@0.3.1

## 0.4.1

### Patch Changes

- 0ad752f: Listing report cards no longer creates or recalculates them. The Rapor page asks for a recalculation of the chosen class first, and only for users who may create report cards; TU Administrasi and Waka Kurikulum now get that permission by default.
  
  Forms validate with zod 4 through `toTypedSchema` from `@mts241alikhlash/ui/form`, which reads any Standard Schema, so `@vee-validate/zod` and zod 3 are gone. The forms that still checked fields by hand now validate the same way: the gate and card dialogs, manual presence and corrections, leave requests (which can now pick dates after today), extracurricular schedules (an end before the start is refused), Safe Exam Browser configurations, new exam packages, policy presets (which share one range schema with the activity policy dialog), staff sign-in, loans and unit edits. Patched transitive dependencies (cross-spawn, terser, effect, glob, minimatch) are pinned through pnpm overrides.
  
  The staff sign-in page of 241 Akun now uses the platform login page that PPDB uses, without Google sign-in and without the staff link; `LoginView` takes `google`, `staffLink` and a custom `submit`.
  
  The 241 Akun home is a full-width launcher: a slim header with the 241 Apps logo and the account menu, a greeting panel with the Gregorian and Hijri dates, the time, the three nearest school activities from the portal and a link to the profile, and app tiles grouped by category with search and category tabs. Account now routes `/portal/public` to the portal service for those activities.
- Updated dependencies [0ad752f]
  - @mts241alikhlash/ui@0.6.0
  - @mts241alikhlash/platform@0.3.0

## 0.4.0

### Minor Changes

- 65755c7: Rapor printing reads the school identity from the academic settings and prints the cover, identity, rekap and score pages; a published rapor keeps a frozen snapshot, and a whole class can be published or unpublished at once. Kokurikuler gets its own activities, scores and roles (Guru and Koordinator Kokurikuler) and prints between Kepribadian and Ekstrakurikuler, with the Kokurikuler and Ekstrakurikuler scores in words. The parent response field and the manual rank are gone from the homeroom data and the report card update. Assessment items carry an optional date, the exam score list returns the student gender, and the Daftar Tugas, Butir Penilaian, Impor/Ekspor Nilai, Nilai Ekstrakurikuler and Nilai Ujian pages are one page with chained filters instead of a drill-down.

### Patch Changes

- 65755c7: Table headers can be clicked to sort the rows (ascending, descending, back to the given order) for tables that hold all their rows; server-paged tables stay unsorted unless the page controls the sort. The exam grading lists sort by any column and show a Status column (Selesai, Sebagian, Belum dinilai). Tables that held their own page slices now hand every row to the table, and a lint rule rejects slicing a page in a component.
- Updated dependencies [65755c7]
- Updated dependencies [65755c7]
  - @mts241alikhlash/ui@0.5.0
  - @mts241alikhlash/web-shared@0.3.1
  - @mts241alikhlash/platform@0.2.10

## 0.3.0

### Minor Changes

- 8a626b5: Use English page addresses and query names in the assessment app, and rename the report card endpoints to `/student-report-cards` and `/report-card-formats`. Subject predicates on the printed rapor follow the passing score, the conduct scale has four steps, and the print date uses the date picker.
- 8a626b5: Carry the exam period with every published score: exam-service sends eventId, eventName and examType, assessment-service stores them on exam_scores, and an ASTS import fills a UTS (MIDTERM) rapor column instead of UAS. Nilai Ujian drills Periode, Mapel, Tingkat, Kelas, then the class detail with Import ke Rapor, and replaces the Daftar Ujian and Butir Ujian pages.
- 8a626b5: Add extracurriculars: the academic app manages them with their coach, practice schedule and members, and the assessment app lets the coach grade each member with a predicate and a description that go into the rapor. Two new roles, Pembina Ekskul and Koordinator Ekskul, hold the permissions; the Guru role no longer grades extracurriculars.
- 8a626b5: Add Rapor › Nilai Akhir: GET /final-scores/classrooms lists the classes the caller may see, and GET /final-scores/classrooms/:id gives each subject's Harian, Tugas, UTS and UAS averages with the weighted final score, predicate and ketuntasan, computed like the Legger and rapor. Subject teachers see only their subjects, homeroom teachers their whole class, admins every class. Nilai Ujian links to the exam app's Nilai Offline page.
- 8a626b5: Data Rapor drills from grade to class to a page per student with the subject scores, a new kokurikuler description, extracurriculars, personality, absence and the homeroom note. A subject teacher can set a manual final score that replaces the calculated one. The passing score comes from the academic setting and defaults to 70. Exam scores flow into the rapor, score import and export move to their own menu pages, and the academic list pages use the standard card layout.
- 8a626b5: Rate personality on Ibadah, Akhlak and Kerajinan with their descriptions, add the parent response, and drop the Bidang Kajian column while keeping sub-groups. The subject order per grade moves to the academic app. The rapor is signed by the kepala madrasah and the homeroom teacher taken from identity, academic and HR data with their NIP or NUPTK; Pengaturan Rapor keeps only the print place, print date and predicate scales.
- 8a626b5: Record student achievements in the academic app with the competition field and level, and print the term's achievements on the rapor and Data Rapor. The extracurricular coordinator may manage them.

### Patch Changes

- 8a626b5: Show grades in roman numerals with a Tingkat column beside Kelas in tables, titles, breadcrumbs and exam documents.
- Updated dependencies [8a626b5]
- Updated dependencies [8a626b5]
- Updated dependencies [8a626b5]
  - @mts241alikhlash/web-shared@0.3.0
  - @mts241alikhlash/ui@0.4.0
  - @mts241alikhlash/platform@0.2.9

## 0.2.0

### Minor Changes

- 76efd65: Cascading filters on every assessment list page. The web filter order is academic year, semester, grade, classroom, subject, then type where the page has one: assessment items and grading (already), weights, rapor, attendance input, attendance recap, exam scores, and the homeroom legger and rapor data pages, which previously took the classroom from the query string alone. `GET /exam-scores` takes `gradeId`, and `GET /homeroom/classrooms` lists the classes a caller is homeroom teacher of for a term.
  
  The rapor print format is no longer named after one school's template: `persis-rapor` is now `rapor-format` (`/rapor-format/*` endpoints, `rapor_format_*` tables, the `rapor-format` feature in assessment-web, and `/pengaturan/rapor` in the menu). The format is a school setting that may change, so the code names the layer rather than the template it currently prints.
- c0097ea: Nilai ujian now drills from subject to exam, grade, class and student, and Bobot Penilaian drills from subject to grade to class. Both pages take their filters from the drill path, so only the front page keeps the term filter. The Butir Penilaian and Butir Ujian cards name only the level being viewed, the grading list gained a status filter and a row number, and Daftar Tugas/Ujian gained a Tingkat column.
  
  Pengaturan Rapor shows its sections as detail cards with an Ubah action per card, built from the shared UI components; the scale bands and the Bidang Kajian layout are DataTables, with the layout editable in place.
  
  The exam score list response now includes `gradeId`, which the drill needs; the contract and the generated client are regenerated.

### Patch Changes

- c0097ea: Open Rapor Siswa and Rekap Presensi on Semua tingkat and Semua kelas instead of asking for a class first: GET /rapors accepts classroomIds to list a whole grade, and the attendance recap and its monthly trend combine every class in the filter.
- c0097ea: Carry each homeroom classroom's grade (gradeId, gradeName, gradeLevel) from academic-service through GET /homeroom/classrooms, so Legger and Data Rapor filter by Tahun Ajaran, Semester, Tingkat and Kelas, with Tingkat and Kelas on Semua by default and every matching class loaded together.
- c0097ea: Build the Legger and Data Rapor pages from the shared card, table, filter and dialog components: Legger is a DataTable with pinned name columns, and Data Rapor lists the class and edits one student at a time in a dialog that saves on its own.
- 326a1fd: Show one error toast per failed request: `notifyError` replaces the double toast from `getIndonesianErrorMessage` and outage notifications, and identical toasts share an id.
- Updated dependencies [326a1fd]
  - @mts241alikhlash/web-shared@0.2.3
  - @mts241alikhlash/platform@0.2.8
  - @mts241alikhlash/ui@0.3.2

## 0.1.14

### Patch Changes

- 5e319cb: Route the homeroom, Persis rapor and final-exam import endpoints to assessment-service through the gateway.

## 0.1.13

### Patch Changes

- e3cf667: Teachers save scores, Chromium ships for rapor PDF, rapor counts untyped subjects equally and drops deleted items, items and weights limited to the teacher's classes, dashboard asks for at most 2000 enrollments, and final-exam scores can be pulled into a UAS item.
- de9ad46: Homeroom pages for the class legger and rapor data, and their client endpoints.
- 12474d3: Add the "Pengaturan Rapor Persis" admin page and the "Cetak Rapor Persis" buttons on the wali kelas rapor data page.

## 0.1.12

### Patch Changes

- 9d66ce9: Assessment UI refresh: the assessment item, grading, weight, attendance, rapor and dashboard views are reworked, with a weight list page, score notes and an academic period filter; assessment items filter by several teaching assignments and carry graded and student counts; enrollment summaries carry NISN and gender; exam grading shows the participant number.
- 2746853: RDM Excel bridge, service part: assessment items gain materi and KKTP and unique names per class and subject; a teacher fills RDM's sumatif and SAS templates from assessment scores, downloads an RDM-layout workbook for any subject and imports it back with a preview; RDM settings choose which assessment types go to sumatif and SAS; enrollment summaries carry NISN; new permissions `assessment-items.rdm`, `assessment-settings.read` and `assessment-settings.update`.
- 2746853: RDM Excel bridge, web part: assessment item form adds materi and KKTP fields, shows a rename warning when an item has scores, and surfaces duplicate or blank name errors on the name field; assessment items view adds the RDM menu to fill RDM templates, download RDM-layout workbooks, and preview/import workbooks; adds the `/settings/rdm` RDM settings page to map assessment types to the Sumatif and SAS templates.
- Updated dependencies [2746853]
  - @mts241alikhlash/web-shared@0.2.2
  - @mts241alikhlash/platform@0.2.7
  - @mts241alikhlash/ui@0.3.1

## 0.1.11

### Patch Changes

- Updated dependencies [be1132e]
  - @mts241alikhlash/ui@0.3.0
  - @mts241alikhlash/platform@0.2.6

## 0.1.10

### Patch Changes

- Updated dependencies [77e82c9]
  - @mts241alikhlash/ui@0.2.4
  - @mts241alikhlash/platform@0.2.5

## 0.1.9

### Patch Changes

- Updated dependencies [e21b2ef]
  - @mts241alikhlash/ui@0.2.3
  - @mts241alikhlash/platform@0.2.4

## 0.1.8

### Patch Changes

- Updated dependencies [77a3a27]
  - @mts241alikhlash/ui@0.2.2
  - @mts241alikhlash/platform@0.2.3

## 0.1.7

### Patch Changes

- Updated dependencies [4bb8539]
  - @mts241alikhlash/ui@0.2.1
  - @mts241alikhlash/platform@0.2.2

## 0.1.6

### Patch Changes

- 6d04832: The design system settles on Inter with the `nova` control sizes (20/24/32/36 px, 24/32/36/40 px on a phone) and one type scale. `text-xs` and `text-sm` both read `--text-control` (12 px, 13 px on phones) so sidebar, breadcrumb, table and control text share one size; headings read `--text-heading-sm|heading|title|display|display-lg` (16/18/20/24/30 px); a floating label sits at `--text-label` (11 px). Radius follows the `nova` scale from `--radius` so controls and dialogs sit at 8 px and cards at 10 px, a status colour is a token (`--success`, `--warning`, `--info`, `--destructive`) with no Tailwind palette class outside the admission landing page and the kiosk, `text-control` is a utility registered in `cn` so `twMerge` keeps it, the sidebar is 17rem, tabs are an underline strip only, a card header and footer are 48 px, and the active sidebar item and breadcrumb are marked by `text-primary` alone. Dead variants are gone: `Card variant="flat"`, `CardFooter` `standard`/`thin`, `FieldLegend` `variant`, and the pill `Tabs` variant. Pages no longer set a size of their own: no `text-[Npx]`, no `font-size`, no `font-mono`, no `font-bold`. A badge is plain coloured text with an optional icon instead of a chip, a card uses `CardHeader plain` for a list page's borderless header and `p-4` padding, table surfaces read `--table-stripe`/`--table-header` so a sticky column never shows the cells under it, and spacing uses one scale (0, 0.5, 1, 1.5, 2, 3, 4, 6) checked by `check-card-overrides`.
- Updated dependencies [6d04832]
- Updated dependencies [6d04832]
  - @mts241alikhlash/web-shared@0.2.1
  - @mts241alikhlash/ui@0.2.0
  - @mts241alikhlash/platform@0.2.1

## 0.1.5

### Patch Changes

- 2c689bc: exam-web is presented as Istiqra: tab title, login, header, app switcher, exam sheet and favicon carry the Istiqra name and symbol, and the SSO launcher lists it as Istiqra. The auth config takes a logoSrc so an app can show its own logo while the school wordmark stays. Every app drops the leftover Vite favicon for the school logo.
- b96d6ad: Every web app declares a light colour scheme (meta tag and `color-scheme: light` on `:root`), so a phone in dark mode no longer darkens form controls and scrollbars; dark mode is left for a later phase. The admission landing drops its template comments.
- Updated dependencies [2c689bc]
- Updated dependencies [b96d6ad]
  - @mts241alikhlash/platform@0.2.0
  - @mts241alikhlash/ui@0.1.3

## 0.1.4

### Patch Changes

- 0d58a39: The identity catalog now has `exam-schedules.manage`, which exam-service and exam-web already checked, so the Kegiatan menu and pages open for the roles that schedule exams. The admin-web school unit type menu checks `school-units.read`, the permission its endpoints use. Every web app opens in Indonesian whatever the browser language, as admission-web already did.

## 0.1.3

### Patch Changes

- Updated dependencies [fa71065]
  - @mts241alikhlash/ui@0.1.2
  - @mts241alikhlash/platform@0.1.3

## 0.1.2

### Patch Changes

- 7110781: Lint runs one type-aware ESLint config; `lint:strict` and `eslint.typecheck.config.mjs` are gone.
- Updated dependencies [b816247]
- Updated dependencies [061bc87]
- Updated dependencies [d587566]
- Updated dependencies [7110781]
- Updated dependencies [d587566]
  - @mts241alikhlash/ui@0.1.1
  - @mts241alikhlash/platform@0.1.2
  - @mts241alikhlash/web-shared@0.2.0

## 0.1.1

### Patch Changes

- b3d7bc7: Add the School panel cards to the assessment dashboard.
- 8894dbd: Drop the shared dashboard that called a missing endpoint.
- 63ffb1e: Serve build files under /_app so app routes under /assets work.
- Updated dependencies [8894dbd]
  - @mts241alikhlash/platform@0.1.1
