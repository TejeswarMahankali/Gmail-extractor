package com.quickapply.controller;

import com.quickapply.model.User;
import com.quickapply.model.EmailTemplate;
import com.quickapply.repository.UserRepository;
import com.quickapply.repository.EmailTemplateRepository;
import com.quickapply.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/user")
public class UserProfileController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailTemplateRepository emailTemplateRepository;

    @Autowired
    private JwtUtils jwtUtils;

    @GetMapping("/profile")
    public ResponseEntity<?> getUserProfile(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = getUserIdFromHeader(authHeader);
        if (userId == null) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Unauthorized access. Invalid or missing token.");
            return ResponseEntity.status(401).body(err);
        }

        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Optional<EmailTemplate> templateOpt = emailTemplateRepository.findByUserIdAndIsDefaultTrue(userId);

        Map<String, Object> response = new HashMap<>();
        response.put("user", userOpt.get());
        response.put("template", templateOpt.orElse(null));

        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateUserProfile(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                                @RequestBody Map<String, String> request) {
        Long userId = getUserIdFromHeader(authHeader);
        if (userId == null) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Unauthorized access. Invalid or missing token.");
            return ResponseEntity.status(401).body(err);
        }

        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();
        if (request.containsKey("fullName") && request.get("fullName") != null) {
            user.setFullName(request.get("fullName").trim());
        }
        if (request.containsKey("phone")) {
            user.setPhone(request.get("phone").trim());
        }
        if (request.containsKey("resumeUrl")) {
            user.setResumeUrl(request.get("resumeUrl").trim());
        }

        User updatedUser = userRepository.save(user);

        // Also update template if included in profile payload
        if (request.containsKey("subjectPattern") || request.containsKey("bodyTemplate")) {
            saveOrUpdateTemplate(userId, request.get("subjectPattern"), request.get("bodyTemplate"));
        }

        Optional<EmailTemplate> templateOpt = emailTemplateRepository.findByUserIdAndIsDefaultTrue(userId);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Profile updated successfully");
        response.put("user", updatedUser);
        response.put("template", templateOpt.orElse(null));

        return ResponseEntity.ok(response);
    }

    @GetMapping("/template")
    public ResponseEntity<?> getTemplate(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = getUserIdFromHeader(authHeader);
        if (userId == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        Optional<EmailTemplate> templateOpt = emailTemplateRepository.findByUserIdAndIsDefaultTrue(userId);
        return ResponseEntity.ok(templateOpt.orElse(null));
    }

    @PostMapping("/template")
    public ResponseEntity<?> saveTemplatePost(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                               @RequestBody Map<String, String> request) {
        return saveTemplateInternal(authHeader, request);
    }

    @PutMapping("/template")
    public ResponseEntity<?> saveTemplatePut(@RequestHeader(value = "Authorization", required = false) String authHeader,
                                              @RequestBody Map<String, String> request) {
        return saveTemplateInternal(authHeader, request);
    }

    private ResponseEntity<?> saveTemplateInternal(String authHeader, Map<String, String> request) {
        Long userId = getUserIdFromHeader(authHeader);
        if (userId == null) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        String subjectPattern = request.get("subjectPattern");
        String bodyTemplate = request.get("bodyTemplate");

        EmailTemplate saved = saveOrUpdateTemplate(userId, subjectPattern, bodyTemplate);
        return ResponseEntity.ok(saved);
    }

    private EmailTemplate saveOrUpdateTemplate(Long userId, String subjectPattern, String bodyTemplate) {
        Optional<EmailTemplate> templateOpt = emailTemplateRepository.findByUserIdAndIsDefaultTrue(userId);
        EmailTemplate template;
        if (templateOpt.isPresent()) {
            template = templateOpt.get();
            if (subjectPattern != null) template.setSubjectPattern(subjectPattern);
            if (bodyTemplate != null) template.setBodyTemplate(bodyTemplate);
        } else {
            String defaultSub = subjectPattern != null ? subjectPattern : "Application for {role} - {user_name}";
            String defaultBody = bodyTemplate != null ? bodyTemplate : "Dear Hiring team,\n\nI am writing to apply for {role} position at {company}.";
            template = new EmailTemplate(userId, defaultSub, defaultBody);
        }
        return emailTemplateRepository.save(template);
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
