package com.testforge.backend.Service;

import com.testforge.backend.dto.TestRequestDto;
import com.testforge.backend.entity.TestReport;
import com.testforge.backend.Repository.TestRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class TestRunnerService {

    private final RestClient restClient;
    private final TestRepository reportRepository;

    public TestRunnerService(TestRepository reportRepository) {
        this.restClient = RestClient.create();
        this.reportRepository = reportRepository;
    }

    public TestReport executeTest(TestRequestDto requestDto) {
        String reportId = "RPT-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return executeTestWithReportId(reportId, requestDto);
    }

    public TestReport executeTestWithReportId(String reportId,TestRequestDto requestDto) {
        try {
            Thread.sleep(20000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        int statusCode = 500;
        String responseBodyStr;
        String testStatus = "Failed";

        String httpMethod = requestDto.getMethod() != null ? requestDto.getMethod().toUpperCase() : "GET";

        try {
            ResponseEntity<String> response;

            // Dynamically build and execute the request based on method[cite: 7, 8]
            switch (httpMethod) {
                case "GET":
                    response = restClient.get()
                            .uri(requestDto.getTargetUrl())
                            .headers(h -> setHeaders(h, requestDto))
                            .retrieve()
                            .toEntity(String.class);
                    break;

                case "POST":
                    response = restClient.post()
                            .uri(requestDto.getTargetUrl())
                            .headers(h -> setHeaders(h, requestDto))
                            .body(requestDto.getRequestBody() != null ? requestDto.getRequestBody() : "")
                            .retrieve()
                            .toEntity(String.class);
                    break;

                case "PUT":
                    response = restClient.put()
                            .uri(requestDto.getTargetUrl())
                            .headers(h -> setHeaders(h, requestDto))
                            .body(requestDto.getRequestBody() != null ? requestDto.getRequestBody() : "")
                            .retrieve()
                            .toEntity(String.class);
                    break;

                case "PATCH":
                    response = restClient.patch()
                            .uri(requestDto.getTargetUrl())
                            .headers(h -> setHeaders(h, requestDto))
                            .body(requestDto.getRequestBody() != null ? requestDto.getRequestBody() : "")
                            .retrieve()
                            .toEntity(String.class);
                    break;

                case "DELETE":
                    response = restClient.delete()
                            .uri(requestDto.getTargetUrl())
                            .headers(h -> setHeaders(h, requestDto))
                            .retrieve()
                            .toEntity(String.class);
                    break;

                default:
                    throw new IllegalArgumentException("Unsupported HTTP method: " + httpMethod);
            }

            statusCode = response.getStatusCode().value();
            responseBodyStr = response.getBody();

            if (statusCode >= 200 && statusCode < 300 || statusCode == 302) {
                testStatus = "Passed";
            }
        } catch (Exception e) {
            responseBodyStr = "Error executing request: " + e.getMessage();
        }

        //String reportId = "RPT-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        TestReport report = new TestReport(
                reportId,
                requestDto.getTestName(),
                requestDto.getTestType(),
                httpMethod,
                requestDto.getTargetUrl(),
                LocalDate.now(),
                testStatus,
                responseBodyStr,
                statusCode
        );

        return reportRepository.save(report);
    }

    private void setHeaders(org.springframework.http.HttpHeaders headers, TestRequestDto requestDto) {
        if (requestDto.getHeaders() != null) {
            requestDto.getHeaders().forEach(headers::set);
        }
    }

    public List<TestReport> getAllReports() {
        return reportRepository.findAll();
    }
}