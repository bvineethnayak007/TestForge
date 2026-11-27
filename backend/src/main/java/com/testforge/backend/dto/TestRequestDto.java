package com.testforge.backend.dto;

import jakarta.validation.constraints.NotBlank;

import java.util.List;
import java.util.Map;

public class TestRequestDto  {

    @NotBlank(message = "Test Name is required")
    private String testName;

    @NotBlank(message = "Test Type is required")
    private String testType; // e.g., Functional Testing

    private String description;

    @NotBlank(message = "Target URL is required")
    private String targetUrl;

    @NotBlank(message = "Request Method is required")
    private String method;

    private Map<String, String> headers;
    private Map<String, String> queryParameters;
    private Object requestBody;
    private int timeout = 5000;


    public record DeleteReportsRequest(List<Long> ids) {}

    public String getTestName() {
        return testName;
    }

    public void setTestName(String testName) {
        this.testName = testName;
    }

    public String getTestType() {
        return testType;
    }

    public void setTestType(String testType) {
        this.testType = testType;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getTargetUrl() {
        return targetUrl;
    }

    public void setTargetUrl(String targetUrl) {
        this.targetUrl = targetUrl;
    }

    public Map<String, String> getHeaders() {
        return headers;
    }

    public void setHeaders(Map<String, String> headers) {
        this.headers = headers;
    }

    public Map<String, String> getQueryParameters() {
        return queryParameters;
    }

    public void setQueryParameters(Map<String, String> queryParameters) {
        this.queryParameters = queryParameters;
    }

    public Object getRequestBody() {
        return requestBody;
    }

    public void setRequestBody(Object requestBody) {
        this.requestBody = requestBody;
    }

    public int getTimeout() {
        return timeout;
    }

    public void setTimeout(int timeout) {
        this.timeout = timeout;
    }

    public String getMethod() {
        return method;
    }

    public void setMethod(String method) {
        this.method = method;
    }
}
