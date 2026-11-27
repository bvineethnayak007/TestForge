package com.testforge.backend.controller;
import com.testforge.backend.Service.BackgroundTaskManager;
import com.testforge.backend.Service.CacheScheduleService;
import com.testforge.backend.Service.ReportEmailService;
import com.testforge.backend.dto.BackgroundTask;
import com.testforge.backend.dto.EmailReportsRequest;
import com.testforge.backend.dto.TestRequestDto;
import com.testforge.backend.entity.TestReport;
import com.testforge.backend.Service.TestRunnerService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/tests")
@CrossOrigin(origins = "*")
public class TestController {




        private final TestRunnerService testRunnerService;
        private final BackgroundTaskManager backgroundTaskManager;
        private final CacheScheduleService cacheScheduleService;
        private final ReportEmailService reportEmailService;

        public TestController(TestRunnerService testRunnerService, BackgroundTaskManager backgroundTaskManager, CacheScheduleService cacheScheduleService, ReportEmailService reportEmailService) {
            this.testRunnerService = testRunnerService;
            this.backgroundTaskManager = backgroundTaskManager;
            this.cacheScheduleService = cacheScheduleService;
            this.reportEmailService = reportEmailService;
        }


        @PostMapping("/run")
        public ResponseEntity<TestReport> runTest(@Valid @RequestBody TestRequestDto requestDto) {
            TestReport report = testRunnerService.executeTest(requestDto);
            return ResponseEntity.ok(report);
        }


        @GetMapping("/reports")
        public ResponseEntity<List<TestReport>> getReports() {
            List<TestReport> reports = testRunnerService.getAllReports();
            return ResponseEntity.ok(reports);
        }

        @PostMapping("/run-async")
        public ResponseEntity<BackgroundTask> runAsync(@RequestBody TestRequestDto requestDto) {
            return ResponseEntity.accepted().body(backgroundTaskManager.enqueueTask(requestDto));
        }

        @GetMapping("/tasks")
        public ResponseEntity<List<BackgroundTask>> getTasks() {
            return ResponseEntity.ok(backgroundTaskManager.getAllTasks());
        }

        @PostMapping("/cache/clear")
        public ResponseEntity<String> clearCache() {
            int cleared = backgroundTaskManager.refreshAndClearCache();
            return ResponseEntity.ok("Cleared " + cleared + " cached items");
        }
        @GetMapping("/cache-schedule")
        public ResponseEntity<CacheScheduleService.CacheScheduleStatus> getCacheSchedule() {
            return ResponseEntity.ok(cacheScheduleService.getStatus());
        }

        @PostMapping("/cache-schedule")
        public ResponseEntity<CacheScheduleService.CacheScheduleStatus> updateCacheSchedule(
                @RequestBody CacheScheduleService.UpdateCacheScheduleRequest request
        ) {
            return ResponseEntity.ok(
                    cacheScheduleService.updateSchedule(request.intervalMinutes(), request.enabled())
            );
        }

    @PostMapping("/reports/email")
    public ResponseEntity<String> emailSelectedReports(@RequestBody EmailReportsRequest request) {
        if (request == null || request.getRecipientEmail() == null || request.getRecipientEmail().isBlank()) {
            return ResponseEntity.badRequest().body("Please enter a valid recipient email address.");
        }
        if (request.getIds() == null || request.getIds().isEmpty()) {
            return ResponseEntity.badRequest().body("Please select at least one report to send.");
        }

        try {
            int sentCount = reportEmailService.sendSelectedReports(request.getRecipientEmail().trim(), request.getIds());
            if (sentCount == 0) {
                return ResponseEntity.badRequest().body("No matching reports found for the selected IDs.");
            }
            return ResponseEntity.ok("Sent " + sentCount + " selected report(s) to " + request.getRecipientEmail().trim() + ".");
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body("Failed to send email: " + ex.getMessage());
        }
    }


}
