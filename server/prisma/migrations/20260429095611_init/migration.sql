-- CreateTable
CREATE TABLE "Area" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "cageCount" INTEGER NOT NULL,
    "species" TEXT NOT NULL,
    "fishStock" INTEGER NOT NULL,
    "location" TEXT NOT NULL,
    "waterBody" REAL NOT NULL DEFAULT 0,
    "feedPoints" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Device" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "areaId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "battery" INTEGER NOT NULL,
    "depth" REAL,
    "latitude" REAL NOT NULL,
    "longitude" REAL NOT NULL,
    "lastUpdate" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Device_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WaterQualityRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "areaId" TEXT NOT NULL,
    "temperature" REAL NOT NULL,
    "salinity" REAL NOT NULL,
    "dissolvedOxygen" REAL NOT NULL,
    "ph" REAL NOT NULL,
    "turbidity" REAL NOT NULL,
    "status" TEXT NOT NULL,
    "recordedAt" DATETIME NOT NULL,
    CONSTRAINT "WaterQualityRecord_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Alarm" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "time" DATETIME NOT NULL,
    "areaId" TEXT NOT NULL,
    "deviceId" TEXT,
    "content" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "handledAt" DATETIME,
    "handler" TEXT,
    "remark" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Alarm_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Alarm_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VideoSource" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "areaId" TEXT NOT NULL,
    "streamUrl" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "VideoSource_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "VideoSource_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WeatherRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "weather" TEXT NOT NULL,
    "temperature" REAL NOT NULL,
    "humidity" REAL NOT NULL,
    "windSpeed" REAL NOT NULL,
    "windDirection" TEXT NOT NULL,
    "waveHeight" REAL NOT NULL,
    "tideLevel" REAL NOT NULL,
    "currentDirection" REAL NOT NULL,
    "currentSpeed" REAL NOT NULL,
    "visibility" REAL NOT NULL,
    "recordedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AnalysisRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "areaId" TEXT NOT NULL,
    "fishActivity" INTEGER NOT NULL,
    "estimatedYield" REAL NOT NULL,
    "averageWeight" REAL NOT NULL,
    "feedingAmount" REAL NOT NULL,
    "feedingTimes" INTEGER NOT NULL,
    "abnormalBehaviorCount" INTEGER NOT NULL,
    "deathCount" INTEGER NOT NULL,
    "diseaseRisk" TEXT NOT NULL,
    "recordedAt" DATETIME NOT NULL,
    CONSTRAINT "AnalysisRecord_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PatrolTask" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "areaId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "plannedTime" DATETIME NOT NULL,
    "status" TEXT NOT NULL,
    "executor" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PatrolTask_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "WaterQualityRecord_areaId_recordedAt_idx" ON "WaterQualityRecord"("areaId", "recordedAt");

-- CreateIndex
CREATE INDEX "Alarm_areaId_status_level_idx" ON "Alarm"("areaId", "status", "level");

-- CreateIndex
CREATE INDEX "WeatherRecord_recordedAt_idx" ON "WeatherRecord"("recordedAt");

-- CreateIndex
CREATE INDEX "AnalysisRecord_areaId_recordedAt_idx" ON "AnalysisRecord"("areaId", "recordedAt");
