package com.testforge.backend.Service;

import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.stereotype.Service;

import jakarta.annotation.PreDestroy;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class CacheScheduleService {

    private final BackgroundTaskManager backgroundTaskManager;
    private final ThreadPoolTaskScheduler taskScheduler;

    private final AtomicInteger intervalMinutes = new AtomicInteger(5);
    private final AtomicReference<String> lastClearedAt = new AtomicReference<>("Never");
    private final AtomicInteger lastClearedCount = new AtomicInteger(0);
    private volatile boolean enabled = true;
    private ScheduledFuture<?> currentTask;

    public CacheScheduleService(BackgroundTaskManager backgroundTaskManager) {
        this.backgroundTaskManager = backgroundTaskManager;

        this.taskScheduler = new ThreadPoolTaskScheduler();
        this.taskScheduler.setPoolSize(2);
        this.taskScheduler.setThreadNamePrefix("cache-evict-sched-");
        this.taskScheduler.initialize();

        reschedule(this.intervalMinutes.get(), this.enabled);
    }

    public synchronized CacheScheduleStatus updateSchedule(int minutes, boolean isEnabled) {
        int clampedMinutes = Math.max(1, Math.min(1440, minutes));
        this.intervalMinutes.set(clampedMinutes);
        this.enabled = isEnabled;
        reschedule(clampedMinutes, isEnabled);
        return getStatus();
    }

    public synchronized CacheScheduleStatus getStatus() {
        return new CacheScheduleStatus(
                intervalMinutes.get(),
                enabled,
                lastClearedAt.get(),
                lastClearedCount.get()
        );
    }

    private synchronized void reschedule(int minutes, boolean isEnabled) {
        if (currentTask != null) {
            currentTask.cancel(false);
            currentTask = null;
        }

        if (!isEnabled) {
            return;
        }

        Duration period = Duration.ofMinutes(minutes);
        currentTask = taskScheduler.scheduleAtFixedRate(() -> {
            int cleared = backgroundTaskManager.refreshAndClearCache();
            lastClearedCount.set(cleared);
            lastClearedAt.set(LocalDateTime.now().toString());
            System.out.println("Scheduled auto-clear ran (" + minutes + " min): evicted " + cleared + " cache items and cleared background tasks.");
        }, period);
    }

    @PreDestroy
    public void shutdown() {
        if (currentTask != null) {
            currentTask.cancel(false);
        }
        taskScheduler.shutdown();
    }

    public record CacheScheduleStatus(
            int intervalMinutes,
            boolean enabled,
            String lastClearedAt,
            int lastClearedCount
    ) {}

    public record UpdateCacheScheduleRequest(
            int intervalMinutes,
            boolean enabled
    ) {}
}