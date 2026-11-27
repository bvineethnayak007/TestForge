package com.testforge.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "test_reports")
public class TestReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String reportId;

    @Column(nullable = false)
    private String testName;

    @Column(nullable = false)
    private String type; // Functional, Performance, Integration

    @Column(nullable = false)
    private String method; // GET, POST, PUT, PATCH, DELETE

    @Column(nullable = false, length = 1000)
    private String url;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private String status; // Passed, Failed

    @Column(columnDefinition = "TEXT")
    private String responseBody;

    private int responseStatus;

    public TestReport() {}

    public TestReport(String reportId, String testName, String type, String method, String url, LocalDate date, String status, String responseBody, int responseStatus) {
        this.reportId = reportId;
        this.testName = testName;
        this.type = type;
        this.method = method;
        this.url = url;
        this.date = date;
        this.status = status;
        this.responseBody = responseBody;
        this.responseStatus = responseStatus;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getMethod() {
        return method;
    }

    public void setMethod(String method) {
        this.method = method;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getResponseBody() {
        return responseBody;
    }

    public void setResponseBody(String responseBody) {
        this.responseBody = responseBody;
    }

    public int getResponseStatus() {
        return responseStatus;
    }

    public void setResponseStatus(int responseStatus) {
        this.responseStatus = responseStatus;
    }

    public boolean isPassed() {
        return "Passed".equalsIgnoreCase(this.status);
    }

    public TestReport copyWithNewId(String newReportId, String newTestName, String newTestType) {
        return new TestReport(
                newReportId,
                newTestName != null ? newTestName : this.testName,
                newTestType != null ? newTestType : this.type,
                this.method,
                this.url,
                LocalDate.now(),
                this.status,
                this.responseBody,
                this.responseStatus
        );
    }
}