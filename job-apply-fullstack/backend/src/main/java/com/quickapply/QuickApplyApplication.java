package com.quickapply;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class QuickApplyApplication {
    public static void main(String[] args) {
        SpringApplication.run(QuickApplyApplication.class, args);
        System.out.println("🚀 QuickApply Spring Boot Backend API started on http://localhost:8080");
    }
}
