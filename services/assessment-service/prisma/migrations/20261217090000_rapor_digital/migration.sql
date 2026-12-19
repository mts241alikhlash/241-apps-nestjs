CREATE TABLE "rapor_digital_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "subject_mapping" JSONB NOT NULL,
    "band_descriptions" JSONB NOT NULL,
    "daurah_mt" INTEGER NOT NULL DEFAULT 85,
    "daurah_st" INTEGER NOT NULL DEFAULT 70,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rapor_digital_settings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "rapor_digital_packages" (
    "id" UUID NOT NULL,
    "classroom_id" UUID NOT NULL,
    "semester_id" UUID NOT NULL,
    "package_code" VARCHAR(32) NOT NULL,
    "archive" BYTEA NOT NULL,
    "uploaded_by_user_id" UUID NOT NULL,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rapor_digital_packages_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "rapor_digital_packages_classroom_id_semester_id_key" ON "rapor_digital_packages"("classroom_id", "semester_id");
