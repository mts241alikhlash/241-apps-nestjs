# assessment-service

## 0.12.0

### Minor Changes

- 4977bd8: Prepare Rapor Digital PERSIS files per class. Operators download the class roster for the PERSIS website, upload the package ZIP it makes, see where each PERSIS subject's score comes from, and download the package's Excel files filled from the scores sent to the homeroom teacher, with Daurah Santri taken from Tahfidz and Pembiasaan Membersihkan Lingkungan Satuan Pendidikan taken from the cocurricular score. Upload, preview and finalization stay on the PERSIS website. New permission `rapor-digital.manage` for operators and academic admins.

## 0.11.1

### Patch Changes

- 2e7d372: Add Sikap Siswa and Legger homeroom views under Wali Kelas, wire Impor / Ekspor Excel and Kirim ke RDM into Guru Pengampu, add RDM account configuration to Konfigurasi RDM, switch Daftar Kelas Mengajar to table view with cascading class filters, fix sticky card footers and centered dialog rendering, scope legacy assessment sidebar menus to admin/coordinator permissions, include Jumlah/Rata-rata/Peringkat and centered Kepala Madrasah signature in Cetak Rapor, and standardize signer numbers to NIP only.

## 0.11.0

### Minor Changes

- ba1e65b: Port the RDM-style assessment UI and backend workflow: dynamic Tugas Utama and Tugas Tambahan sidebar navigation, class teaching tabs with score submission and bulk fill, classroom score lock/unlock tied to report card publishing, cocurricular submission workflow, 60:40 default final score weights, adjustedScore preservation for exam items, and enriched teacher, curriculum, competency, gender, and birth place/date metadata.

## 0.10.7

### Patch Changes

- 3f71041: Support multiline school names on rapor headers and cover pages, fix top/left cell borders on rapor tables, use student admission date on identity page signatures, and list up to three unique competency topics with fallback to non-exam assessment names.

## 0.10.6

### Patch Changes

- 2d10ee7: Lay the printed rapor out at the A4 print width, so subjects that do not fit on the score page move to the next page instead of printing over it.

## 0.10.5

### Patch Changes

- b142fce: Rank tied students the same and skip the places they take, so two students at rank 2 are followed by rank 4 in the legger, report cards and printed rapor.

## 0.10.4

### Patch Changes

- a73c35f: The report card identity page no longer prints the previous school row; the report is issued by the current school, and the row stays out of the official identity page.

## 0.10.3

### Patch Changes

- b8fe48a: The RDM push leaves the manual final score item out of the RDM templates (it made the final-exam template see two final items) and sends a student's manual final score as the report score, after checking RDM's computed score against the app's computed score; it then reads RDM back and fails if the manual score was not kept.

## 0.10.2

### Patch Changes

- 987069b: The RDM push now sets the class weights in RDM to the submitted summative and final-exam weights before uploading, so teachers no longer change them by hand in RDM. The RDM push dialog follows the dialog standard (scrolling body, floating fields for the RDM account, standard footer, data table for score differences), and the RDM push page lists class-subjects in a data table.

## 0.10.1

### Patch Changes

- 6fc333b: Fix the RDM push for class-subjects without summative components in RDM: an item without material now sends its name as material, since RDM drops summative sheets with an empty material. The push also matches RDM report rows by NISN as well as NIS, stops when a student is missing from RDM's report or when RDM stores fewer sheets than uploaded.

## 0.10.0

### Minor Changes

- 37e599c: Push a class-subject's scores sent to the homeroom teacher straight into the self-hosted RDM: teachers save their RDM account once and press the RDM push button on the final scores page; operators push a whole semester from a new RDM push page. The service logs in to RDM as the teacher, uploads the summative and final-exam templates, checks RDM's report scores against the app, and only then sends them. New permission `assessment-items.rdm-push-all`.

## 0.9.0

### Minor Changes

- 78e7753: Send a type-weighted Sumatif to RDM per item when the type weights follow the item counts, per type when the weighted types share equally, and as one value only when the weights differ, so materials survive where RDM's equal-weight average allows; type averages are rounded first in the per-type layout so the app and RDM agree.

## 0.8.0

### Minor Changes

- e816dc5: Let a class-subject split its Sumatif weight across Harian, Tugas, Praktikum and ASTS. The final score then weighs each type's average inside Sumatif, and the RDM export writes that Sumatif as a single SUM sheet so RDM's Nilai Rapor still matches. Class-subjects without the split keep averaging every item equally.

## 0.7.4

### Patch Changes

- da64b17: Link ASAS and ASTS items to their exam period by id, so a renamed period keeps filling the same item, and show the current item name on sent score copies.

## 0.7.3

### Patch Changes

- 63764cc: Legger, printed rapor and stored report cards average a student's scores over every subject with a sent score in the class, so a subject not yet sent for that student counts as 0 instead of being left out; ranks follow the new averages.

## 0.7.2

### Patch Changes

- 38fa020: On the homeroom pages (Nilai Akhir, Data Rapor) an operator who may manage every score now sees what the homeroom teacher sees: the copy each subject teacher last sent, and the live draft only for the subjects they teach in that class.

## 0.7.1

### Patch Changes

- b8964b8: Exam score adjustments find the ASAS/ASTS item by the period name stored with the exam scores, so a page opened before a period rename no longer creates a second item that halves the ASAS.

## 0.7.0

### Minor Changes

- e29a8be: Compute the subject final score the way RDM computes Nilai Rapor: every assessed item as a whole 0-100 value with an empty item counted as 0, Rerata Sumatif as the rounded average of all non-ASAS items, then Sumatif and ASAS combined with two weights and rounded half up. Weights become Sumatif and ASAS (the old per-type weights add up into Sumatif), item weight no longer counts, and a class-subject without weights weighs 1:1. Final scores, the final score PDF, the legger and report cards print whole numbers; the final score response replaces the per-type fields, `typeWeights` and `missingTypes` with `sumatif`, `sas`, `weights` and per-item `value`.

## 0.6.1

### Patch Changes

- 7fad997: The final score and legger PDFs now open with the madrasah letterhead, the same kop image the exam prints use. The legger places it beside the title and class details so a class of 35 still fits one page per subject block.

## 0.6.0

### Minor Changes

- 4694acd: Subject teachers now send a subject's scores for a class to the homeroom teacher with "Kirim ke Wali Kelas" on Nilai Akhir. Each send stores a copy of the scores, items and type weights; Nilai Akhir for readers, the legger, rapor data and report card generation read the latest send, so later edits stay a draft until the next send. Editors see when the subject was last sent and whether it has unsent changes; a subject never sent shows "Belum dikirim". The migration records the current scores of every teaching assignment as an initial send so nothing disappears at deploy.

### Patch Changes

- 61bd18d: Batch grading details of a regular exam now include the finished sessions of its makeups, each graded against its own paper, so the class score recap, grading sheet and student recap prints list makeup students with the class, marked "(Susulan)". A makeup exam with no event now syncs into the same report-card assessment item as its original instead of a separate "(Susulan)" item. A student who sat the makeup is listed once, with the makeup session, even when an unfinished session on the original exam exists.

## 0.5.1

### Patch Changes

- 94f7c70: A weighted assessment type the class has already been scored in now counts as zero for a student who has no score in it, so final scores, the legger and report cards keep the full weighting instead of renormalizing over the types the student happens to have. Types nobody in the class has been scored in yet are still left out. The final score detail dialog shows such a type as "Belum ada nilai, dihitung 0".

## 0.5.0

### Minor Changes

- b5033ef: An exam score sent from Istiqra can be adjusted, such as after a remedial. The original stays; the adjusted score counts in the final scores, the legger, the report card, RDM, the dashboards and a student's own scores, and the exam scores, final scores and score entry pages mark it the same way. Score entry edits an adjusted score as an adjustment, so the original is never overwritten. The curriculum vice principal may now change any score, like the academic admin.
- b5033ef: The final scores page prints the shown subject of a class as a PDF, so a subject teacher can check the scores on paper.

### Patch Changes

- b5033ef: An extracurricular coach manages the members of the extracurricular they supervise from the extracurricular scores page (Manage Members button), without waiting for the coordinator. The new permission `extracurricular-members.manage` goes to the extracurricular coach role with `classrooms.read` and `enrollments.read`; academic-service lets it change only the members of an extracurricular whose supervisor is the caller. The extracurricular scores page lists a coach only the extracurriculars they supervise; the coordinator and admin still see every one.
- b5033ef: Final scores judge a taught subject that has no score yet against its curriculum passing score instead of the school default.
- b5033ef: RDM import no longer skips a sheet whose name cell (B2) is empty. Workbooks exported from RDM often fill only the material, so every sheet was skipped and nothing was imported. Such a sheet is now imported under its sheet name (SUM 1, SUM 2, ...), with its material. A KKTP written the RDM way, as text with a comparison sign and a pass note such as `> 70 (...)`, is read as 70 instead of being skipped as invalid. The import preview shows each sheet's material under its name, and the notice says a workbook downloaded from RDM works as well as the downloaded template.

## 0.4.1

### Patch Changes

- 0ad752f: Listing report cards no longer creates or recalculates them. The Rapor page asks for a recalculation of the chosen class first, and only for users who may create report cards; TU Administrasi and Waka Kurikulum now get that permission by default.
  
  Forms validate with zod 4 through `toTypedSchema` from `@mts241alikhlash/ui/form`, which reads any Standard Schema, so `@vee-validate/zod` and zod 3 are gone. The forms that still checked fields by hand now validate the same way: the gate and card dialogs, manual presence and corrections, leave requests (which can now pick dates after today), extracurricular schedules (an end before the start is refused), Safe Exam Browser configurations, new exam packages, policy presets (which share one range schema with the activity policy dialog), staff sign-in, loans and unit edits. Patched transitive dependencies (cross-spawn, terser, effect, glob, minimatch) are pinned through pnpm overrides.
  
  The staff sign-in page of 241 Akun now uses the platform login page that PPDB uses, without Google sign-in and without the staff link; `LoginView` takes `google`, `staffLink` and a custom `submit`.
  
  The 241 Akun home is a full-width launcher: a slim header with the 241 Apps logo and the account menu, a greeting panel with the Gregorian and Hijri dates, the time, the three nearest school activities from the portal and a link to the profile, and app tiles grouped by category with search and category tabs. Account now routes `/portal/public` to the portal service for those activities.

## 0.4.0

### Minor Changes

- 65755c7: Rapor printing reads the school identity from the academic settings and prints the cover, identity, rekap and score pages; a published rapor keeps a frozen snapshot, and a whole class can be published or unpublished at once. Kokurikuler gets its own activities, scores and roles (Guru and Koordinator Kokurikuler) and prints between Kepribadian and Ekstrakurikuler, with the Kokurikuler and Ekstrakurikuler scores in words. The parent response field and the manual rank are gone from the homeroom data and the report card update. Assessment items carry an optional date, the exam score list returns the student gender, and the Daftar Tugas, Butir Penilaian, Impor/Ekspor Nilai, Nilai Ekstrakurikuler and Nilai Ujian pages are one page with chained filters instead of a drill-down.

### Patch Changes

- @mts241alikhlash/nest-core@0.2.1

## 0.3.0

### Minor Changes

- 8a626b5: Use English page addresses and query names in the assessment app, and rename the report card endpoints to `/student-report-cards` and `/report-card-formats`. Subject predicates on the printed rapor follow the passing score, the conduct scale has four steps, and the print date uses the date picker.
- 8a626b5: Carry the exam period with every published score: exam-service sends eventId, eventName and examType, assessment-service stores them on exam_scores, and an ASTS import fills a UTS (MIDTERM) rapor column instead of UAS. Nilai Ujian drills Periode, Mapel, Tingkat, Kelas, then the class detail with Import ke Rapor, and replaces the Daftar Ujian and Butir Ujian pages.
- 8a626b5: Add extracurriculars: the academic app manages them with their coach, practice schedule and members, and the assessment app lets the coach grade each member with a predicate and a description that go into the rapor. Two new roles, Pembina Ekskul and Koordinator Ekskul, hold the permissions; the Guru role no longer grades extracurriculars.
- 8a626b5: Add Rapor › Nilai Akhir: GET /final-scores/classrooms lists the classes the caller may see, and GET /final-scores/classrooms/:id gives each subject's Harian, Tugas, UTS and UAS averages with the weighted final score, predicate and ketuntasan, computed like the Legger and rapor. Subject teachers see only their subjects, homeroom teachers their whole class, admins every class. Nilai Ujian links to the exam app's Nilai Offline page.
- 8a626b5: Data Rapor drills from grade to class to a page per student with the subject scores, a new kokurikuler description, extracurriculars, personality, absence and the homeroom note. A subject teacher can set a manual final score that replaces the calculated one. The passing score comes from the academic setting and defaults to 70. Exam scores flow into the rapor, score import and export move to their own menu pages, and the academic list pages use the standard card layout.
- 8a626b5: Rate personality on Ibadah, Akhlak and Kerajinan with their descriptions, add the parent response, and drop the Bidang Kajian column while keeping sub-groups. The subject order per grade moves to the academic app. The rapor is signed by the kepala madrasah and the homeroom teacher taken from identity, academic and HR data with their NIP or NUPTK; Pengaturan Rapor keeps only the print place, print date and predicate scales.
- 8a626b5: Record student achievements in the academic app with the competition field and level, and print the term's achievements on the rapor and Data Rapor. The extracurricular coordinator may manage them.

## 0.2.0

### Minor Changes

- c0097ea: Open Rapor Siswa and Rekap Presensi on Semua tingkat and Semua kelas instead of asking for a class first: GET /rapors accepts classroomIds to list a whole grade, and the attendance recap and its monthly trend combine every class in the filter.
- 76efd65: Cascading filters on every assessment list page. The web filter order is academic year, semester, grade, classroom, subject, then type where the page has one: assessment items and grading (already), weights, rapor, attendance input, attendance recap, exam scores, and the homeroom legger and rapor data pages, which previously took the classroom from the query string alone. `GET /exam-scores` takes `gradeId`, and `GET /homeroom/classrooms` lists the classes a caller is homeroom teacher of for a term.
  
  The rapor print format is no longer named after one school's template: `persis-rapor` is now `rapor-format` (`/rapor-format/*` endpoints, `rapor_format_*` tables, the `rapor-format` feature in assessment-web, and `/pengaturan/rapor` in the menu). The format is a school setting that may change, so the code names the layer rather than the template it currently prints.
- c0097ea: Carry each homeroom classroom's grade (gradeId, gradeName, gradeLevel) from academic-service through GET /homeroom/classrooms, so Legger and Data Rapor filter by Tahun Ajaran, Semester, Tingkat and Kelas, with Tingkat and Kelas on Semua by default and every matching class loaded together.

### Patch Changes

- c0097ea: Nilai ujian now drills from subject to exam, grade, class and student, and Bobot Penilaian drills from subject to grade to class. Both pages take their filters from the drill path, so only the front page keeps the term filter. The Butir Penilaian and Butir Ujian cards name only the level being viewed, the grading list gained a status filter and a row number, and Daftar Tugas/Ujian gained a Tingkat column.
  
  Pengaturan Rapor shows its sections as detail cards with an Ubah action per card, built from the shared UI components; the scale bands and the Bidang Kajian layout are DataTables, with the layout editable in place.
  
  The exam score list response now includes `gradeId`, which the drill needs; the contract and the generated client are regenerated.
- c0097ea: List every classroom of the term in the homeroom classroom picker for callers with homeroom-records.read-all, so admins can open the Legger and Data Rapor of any class.

## 0.1.7

### Patch Changes

- 83e3bb9: Sign the Persis rapor and the report card PDF with each class's homeroom teacher instead of the school-wide homeroom setting.

## 0.1.6

### Patch Changes

- e3cf667: Teachers save scores, Chromium ships for rapor PDF, rapor counts untyped subjects equally and drops deleted items, items and weights limited to the teacher's classes, dashboard asks for at most 2000 enrollments, and final-exam scores can be pulled into a UAS item.
- 2e4e6ea: Bound each service's Postgres pool with DATABASE_POOL_MAX and DATABASE_POOL_TIMEOUT_MS (3 s for identity, student, academic and hr; 4 s otherwise) instead of queueing forever. A pool wait timeout now answers 503 with a retry message instead of 500.
- de9ad46: Store the homeroom teacher's rapor data per student (extracurriculars, personality grades, absences, catatan, kenaikan) with GET and PUT endpoints for a class, limited to its homeroom teacher or admin, and the homeroom-records permissions.
- 12474d3: Add the Persis rapor ("Laporan Hasil Pendidikan Santri"): school-wide settings, Bidang Kajian placement per grade, predicate scales and signatories, and per-student or whole-class PDF for the wali kelas. The existing rapor PDF now prints the class average, rank, the school address from settings and the signer names.
- Updated dependencies [2e4e6ea]
  - @mts241alikhlash/nest-core@0.2.1

## 0.1.5

### Patch Changes

- 9d66ce9: Assessment UI refresh: the assessment item, grading, weight, attendance, rapor and dashboard views are reworked, with a weight list page, score notes and an academic period filter; assessment items filter by several teaching assignments and carry graded and student counts; enrollment summaries carry NISN and gender; exam grading shows the participant number.
- 2746853: RDM Excel bridge, service part: assessment items gain materi and KKTP and unique names per class and subject; a teacher fills RDM's sumatif and SAS templates from assessment scores, downloads an RDM-layout workbook for any subject and imports it back with a preview; RDM settings choose which assessment types go to sumatif and SAS; enrollment summaries carry NISN; new permissions `assessment-items.rdm`, `assessment-settings.read` and `assessment-settings.update`.

## 0.1.4

### Patch Changes

- be1132e: Add DataTable row-click support, exam score recap documents, exam-api updates, and skip throttling on internal controllers.

## 0.1.3

### Patch Changes

- Updated dependencies [6d04832]
  - @mts241alikhlash/nest-core@0.2.0

## 0.1.2

### Patch Changes

- 7110781: Lint runs one type-aware ESLint config; `lint:strict` and `eslint.typecheck.config.mjs` are gone.
- Updated dependencies [7110781]
  - @mts241alikhlash/nest-core@0.1.2

## 0.1.1

### Patch Changes

- b3dcff7: Add the school-wide dashboard endpoint.
- 3650159: Derive today, the weekday and the dashboard day in the school time zone.
- ba5a860: Let the OpenAPI emit script run without a dev env file.
- Updated dependencies [a6602e2]
  - @mts241alikhlash/nest-core@0.1.1
