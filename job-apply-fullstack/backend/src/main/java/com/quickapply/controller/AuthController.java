package com.quickapply.controller;

import com.quickapply.model.User;
import com.quickapply.model.EmailTemplate;
import com.quickapply.repository.UserRepository;
import com.quickapply.repository.EmailTemplateRepository;
import com.quickapply.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailTemplateRepository emailTemplateRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String password = request.get("password");
        String fullName = request.get("fullName");
        String phone = request.get("phone");
        String resumeUrl = request.get("resumeUrl");

        if (userRepository.existsByEmail(email)) {
            Map<String, Object> err = new HashMap<>();
            err.put("error", "Email is already registered!");
            return ResponseEntity.badRequest().body(err);
        }

        User user = new User(email, passwordEncoder.encode(password), fullName, phone, resumeUrl);
        User savedUser = userRepository.save(user);

        // Save default initial template
        String defaultSubject = "Application for {role} - " + fullName;
        String defaultBody = "Dear Hiring team,\n\nI hope you are doing well.\n\nI am writing to apply for the {role} position at {company}.\n\nPlease find my resume attached: {applicant_resume}\n\nSincerely,\n{applicant_name}\n{applicant_phone}";
        
        EmailTemplate template = new EmailTemplate(savedUser.getId(), defaultSubject, defaultBody);
        emailTemplateRepository.save(template);

        String token = jwtUtils.generateToken(savedUser.getEmail(), savedUser.getId());

        Map<String, Object> response = new HashMap<>();
        response.put("message", "User registered successfully!");
        response.put("token", token);
        response.put("user", savedUser);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String password = request.get("password");

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty() || !passwordEncoder.matches(password, userOpt.get().getPassword())) {
            Map<String, Object> err = new HashMap<>();
            err.put("error", "Invalid email or password!");
            return ResponseEntity.badRequest().body(err);
        }

        User user = userOpt.get();
        String token = jwtUtils.generateToken(user.getEmail(), user.getId());

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Login successful!");
        response.put("token", token);
        response.put("user", user);

        return ResponseEntity.ok(response);
    }
}
