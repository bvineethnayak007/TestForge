package com.testforge.backend.Service;

import com.testforge.backend.dto.BackgroundTask;
import com.testforge.backend.dto.TestRequestDto;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class BackgroundTaskManager {

    private final AsyncTaskWorker asyncTaskWorker;
    private final TestCacheService cacheService;
    private final Map<String, BackgroundTask> taskRegistry = new ConcurrentHashMap<>();

    public BackgroundTaskManager(AsyncTaskWorker asyncTaskWorker, TestCacheService cacheService) {
        this.asyncTaskWorker = asyncTaskWorker;
        this.cacheService = cacheService;
    }

    public BackgroundTask enqueueTask(TestRequestDto requestDto) {
        String reportId = "RPT-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        String startedAt = LocalTime.now().format(DateTimeFormatter.ofPattern("hh:mm a"));
        String name = requestDto.getTestName() != null ? requestDto.getTestName() : "API Test Execution";

        BackgroundTask task = new BackgroundTask(reportId, name, startedAt);
        taskRegistry.put(reportId, task);

        asyncTaskWorker.runInBackground(reportId, requestDto, task);

        return task;
    }

    public List<BackgroundTask> getAllTasks() {
        List<BackgroundTask> list = new ArrayList<>(taskRegistry.values());
        Collections.reverse(list);
        return list;
    }

    public int refreshAndClearCache() {
        taskRegistry.clear();
        return cacheService.clearCache();
    }


}