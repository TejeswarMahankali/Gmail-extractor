package com.quickapply.controller;

import com.quickapply.model.JobApplication;
import com.quickapply.repository.JobApplicationRepository;
import com.quickapply.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/applications")
public class JobApplicationController {

    @Autowired
    private JobApplicationRepository jobApplicationRepository;

    @Autowired
    private JwtUtils jwtUtils;

    @PostMapping
    public ResponseEntity<?> logApplication(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                           @RequestBody Map<String, String> request) {
        Long userId = getUserIdFromHeader(authHeader);
        if (userId == null) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Unauthorized access. Invalid or missing token.");
            return ResponseEntity.status(401).body(err);
        }

        String companyName = request.get("companyName");
        String roleName = request.get("roleName");
        String recipientEmail = request.get("recipientEmail");
        String pageUrl = request.get("pageUrl");

        if (companyName == null || roleName == null || recipientEmail == null) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Company name, role name, and recipient email are required.");
            return ResponseEntity.badRequest().body(err);
        }

        JobApplication application = new JobApplication(userId, companyName.trim(), roleName.trim(), recipientEmail.trim(), pageUrl);
        JobApplication saved = jobApplicationRepository.save(application);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Job application logged to MySQL successfully!");
        response.put("application", saved);

        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<?> getApplicationsHistory(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = getUserIdFromHeader(authHeader);
        if (userId == null) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Unauthorized access. Invalid or missing token.");
            return ResponseEntity.status(401).body(err);
        }

        List<JobApplication> history = jobApplicationRepository.findByUserIdOrderByAppliedAtDesc(userId);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/check")
    public ResponseEntity<?> checkDuplicate(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                            @RequestParam(required = false) String company,
                                            @RequestParam(required = false) String role,
                                            @RequestParam(required = false) String recipientEmail) {
        Long userId = getUserIdFromHeader(authHeader);
        if (userId == null) {
            Map<String, Object> response = new HashMap<>();
            response.put("alreadyApplied", false);
            return ResponseEntity.ok(response);
        }

        Optional<JobApplication> existing = Optional.empty();

        if (company != null && role != null && !company.isBlank() && !role.isBlank()) {
            existing = jobApplicationRepository.findFirstByUserIdAndCompanyNameIgnoreCaseAndRoleNameIgnoreCase(userId, company.trim(), role.trim());
        }

        if (existing.isEmpty() && recipientEmail != null && !recipientEmail.isBlank()) {
            existing = jobApplicationRepository.findFirstByUserIdAndRecipientEmailIgnoreCase(userId, recipientEmail.trim());
        }

        Map<String, Object> response = new HashMap<>();
        if (existing.isPresent()) {
            response.put("alreadyApplied", true);
            response.put("application", existing.get());
        } else {
            response.put("alreadyApplied", false);
            response.put("application", null);
        }

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteApplication(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                               @PathVariable Long id) {
        Long userId = getUserIdFromHeader(authHeader);
        if (userId == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        Optional<JobApplication> appOpt = jobApplicationRepository.findById(id);
        if (appOpt.isEmpty() || !appOpt.get().getUserId().equals(userId)) {
            return ResponseEntity.notFound().build();
        }

        jobApplicationRepository.deleteById(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Job application deleted successfully");
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                           @PathVariable Long id,
                                           @RequestBody Map<String, String> request) {
        Long userId = getUserIdFromHeader(authHeader);
        if (userId == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        Optional<JobApplication> appOpt = jobApplicationRepository.findById(id);
        if (appOpt.isEmpty() || !appOpt.get().getUserId().equals(userId)) {
            return ResponseEntity.notFound().build();
        }

        JobApplication app = appOpt.get();
        if (request.containsKey("status")) {
            app.setStatus(request.get("status").trim().toUpperCase());
        }

        JobApplication updated = jobApplicationRepository.save(app);
        return ResponseEntity.ok(updated);
    }

    private Long getUserIdFromHeader(String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            if (jwtUtils.validateToken(token)) {
                return jwtUtils.getUserIdFromToken(token);
            }
        }
        return null;
    }
}
