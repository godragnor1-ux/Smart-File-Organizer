package com.organizer.controller;

import com.organizer.dto.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class BaseController {

    @Value("${spring.application.name:Smart File Organizer Backend}")
    private String appName;

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getHealthStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("appName", appName);
        status.put("status", "UP");
        status.put("serverTime", LocalDateTime.now());
        status.put("version", "2.0.0");
        status.put("database", "MongoDB Connected (or Graceful Fallback Mode)");

        return ResponseEntity.ok(ApiResponse.ok(status, "System health operational"));
    }
}
