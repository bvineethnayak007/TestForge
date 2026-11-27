package com.testforge.backend.dto;

public class BackgroundTask {
    private String reportId;
    private String testName;
    private String startedAt;
    private String status;
    private int progress;
    private boolean cached;

    public BackgroundTask(String reportId, String testName, String startedAt) {
        this.reportId = reportId;
        this.testName = testName;
        this.startedAt = startedAt;
        this.status = "Pending";
        this.progress = 0;
        this.cached = false;
    }

    public String getReportId() {
        return reportId;
    }

    public void setReportId(String reportId) {
        this.reportId = reportId;
    }

    public String getTestName() {
        return testName;
    }

    public void setTestName(String testName) {
        this.testName = testName;
    }

    public String getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(String startedAt) {
        this.startedAt = startedAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public int getProgress() {
        return progress;
    }

    public void setProgress(int progress) {
        this.progress = progress;
    }

    public boolean isCached() {
        return cached;
    }

    public void setCached(boolean cached) {
        this.cached = cached;
    }
}
