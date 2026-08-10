package com.quickapply.repository;

import com.quickapply.model.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByUserIdOrderByAppliedAtDesc(Long userId);
    Optional<JobApplication> findFirstByUserIdAndCompanyNameIgnoreCaseAndRoleNameIgnoreCase(Long userId, String companyName, String roleName);
    Optional<JobApplication> findFirstByUserIdAndRecipientEmailIgnoreCase(Long userId, String recipientEmail);
    Boolean existsByUserIdAndRecipientEmailAndCompanyName(Long userId, String recipientEmail, String companyName);
}
