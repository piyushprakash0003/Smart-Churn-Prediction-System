package com.retention.repository;

import com.retention.model.ChatbotConversation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChatbotConversationRepository extends JpaRepository<ChatbotConversation, String> {
    List<ChatbotConversation> findByTenantIdAndIsActiveOrderByUpdatedAtDesc(String tenantId, boolean isActive);
    List<ChatbotConversation> findByTenantIdOrderByUpdatedAtDesc(String tenantId);
    Optional<ChatbotConversation> findByTenantIdAndSessionId(String tenantId, String sessionId);
    List<ChatbotConversation> findByTenantIdAndContextAndContextId(String tenantId, String context, String contextId);
}
