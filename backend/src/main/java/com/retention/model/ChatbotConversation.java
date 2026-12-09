package com.retention.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "chatbot_conversations")
public class ChatbotConversation {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String tenantId;
    private String sessionId;
    private String conversationTitle;

    @Convert(converter = MessageListConverter.class)
    @Column(columnDefinition = "TEXT")
    private List<Message> messages;
    private String context; // DASHBOARD, CUSTOMER, ALERT, etc.
    private String contextId; // customerId, alertId, etc.
    private boolean isActive = true;
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    @Converter
    public static class MessageListConverter implements AttributeConverter<List<Message>, String> {
        private final static com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper().registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());

        @Override
        public String convertToDatabaseColumn(List<Message> attribute) {
            try {
                return mapper.writeValueAsString(attribute);
            } catch (Exception e) {
                return "[]";
            }
        }

        @Override
        public List<Message> convertToEntityAttribute(String dbData) {
            if (dbData == null || dbData.isEmpty()) {
                return new java.util.ArrayList<>();
            }
            try {
                return mapper.readValue(dbData, new com.fasterxml.jackson.core.type.TypeReference<List<Message>>() {});
            } catch (Exception e) {
                return new java.util.ArrayList<>();
            }
        }
    }

    public ChatbotConversation() {}

    public static class Message {
        public String role; // USER, ASSISTANT
        public String content;
        public LocalDateTime timestamp = LocalDateTime.now();
        public java.util.Map<String, Object> metadata;

        public Message() {}

        public Message(String role, String content) {
            this.role = role;
            this.content = content;
        }

        // Getters and Setters
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
        
        public LocalDateTime getTimestamp() { return timestamp; }
        public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
        
        public java.util.Map<String, Object> getMetadata() { return metadata; }
        public void setMetadata(java.util.Map<String, Object> metadata) { this.metadata = metadata; }
    }

    public static Builder builder() { return new Builder(); }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }
    
    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }
    
    public String getConversationTitle() { return conversationTitle; }
    public void setConversationTitle(String conversationTitle) { this.conversationTitle = conversationTitle; }
    
    public List<Message> getMessages() { return messages; }
    public void setMessages(List<Message> messages) { this.messages = messages; }
    
    public String getContext() { return context; }
    public void setContext(String context) { this.context = context; }
    
    public String getContextId() { return contextId; }
    public void setContextId(String contextId) { this.contextId = contextId; }
    
    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    // Builder pattern
    public static class Builder {
        private final ChatbotConversation c = new ChatbotConversation();
        public Builder tenantId(String v) { c.tenantId = v; return this; }
        public Builder sessionId(String v) { c.sessionId = v; return this; }
        public Builder conversationTitle(String v) { c.conversationTitle = v; return this; }
        public Builder messages(List<Message> v) { c.messages = v; return this; }
        public Builder context(String v) { c.context = v; return this; }
        public Builder contextId(String v) { c.contextId = v; return this; }
        public ChatbotConversation build() { return c; }
    }
}
