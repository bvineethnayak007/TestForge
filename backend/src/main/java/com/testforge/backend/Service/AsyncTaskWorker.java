package com.testforge.backend.Service;

import com.testforge.backend.Repository.TestRepository;
import com.testforge.backend.dto.BackgroundTask;
import com.testforge.backend.dto.TestRequestDto;
import com.testforge.backend.entity.TestReport;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class AsyncTaskWorker {

    private final TestRunnerService testRunnerService;
    private final TestCacheService cacheService;
    private final TestRepository reportRepository;

    public AsyncTaskWorker(TestRunnerService testRunnerService,
                           TestCacheService cacheService,
                           TestRepository reportRepository) {
        this.testRunnerService = testRunnerService;
        this.cacheService = cacheService;
        this.reportRepository = reportRepository;
    }

    @Async
    public void runInBackground(String reportId, TestRequestDto requestDto, BackgroundTask task) {
        String cacheKey = cacheService.generateKey(requestDto);

        try {
            // 1. Check HashMap cache first for instant millisecond response
            TestReport cachedReport = cacheService.getFromCache(cacheKey);
            if (cachedReport != null) {
                TestReport instantReport = cachedReport.copyWithNewId(
                        reportId,
                        requestDto.getTestName(),
                        requestDto.getTestType()
                );
                reportRepository.save(instantReport);

                task.setStatus("Completed");
                task.setProgress(100);
                task.setCached(true);
                return;
            }

            // 2. Cache miss: execute live HTTP request in background thread
            task.setStatus("Running");
            task.setProgress(45);

            TestReport liveReport = testRunnerService.executeTestWithReportId(reportId, requestDto);

            if (liveReport.isPassed()) {
                cacheService.saveToCache(cacheKey, liveReport);
                task.setStatus("Completed");
                task.setProgress(100);
            } else {
                task.setStatus("Failed");
                task.setProgress(40);
            }
        } catch (Exception e) {
            task.setStatus("Failed");
            task.setProgress(40);
        }
    }
}