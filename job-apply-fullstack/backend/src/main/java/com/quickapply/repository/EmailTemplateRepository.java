package com.quickapply.repository;

import com.quickapply.model.EmailTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface EmailTemplateRepository extends JpaRepository<EmailTemplate, Long> {
    List<EmailTemplate> findByUserId(Long userId);
    Optional<EmailTemplate> findByUserIdAndIsDefaultTrue(Long userId);
}
