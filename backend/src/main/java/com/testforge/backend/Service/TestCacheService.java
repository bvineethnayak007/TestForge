package com.testforge.backend.Service;

import org.springframework.stereotype.Service;
import com.testforge.backend.dto.TestRequestDto;
import com.testforge.backend.entity.TestReport;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class TestCacheService {
    // Thread-safe HashMap storing completed test results for millisecond responses
    private final Map<String, TestReport> cache = new ConcurrentHashMap<>();


    public String generateKey(TestRequestDto dto) {
        String method = dto.getMethod() != null ? dto.getMethod().toUpperCase() : "GET";
        String url = dto.getTargetUrl() != null ? dto.getTargetUrl().trim() : "";
        String body = dto.getRequestBody() != null ? String.valueOf(dto.getRequestBody()).trim() : "";
        return method + "::" + url + "::" + body;
    }

    public TestReport getFromCache(String key) {
        return cache.get(key);
    }

    public void saveToCache(String key, TestReport report) {
        cache.put(key, report);
    }

    public int clearCache() {
        int count = cache.size();
        cache.clear();
        return count;
    }



}
