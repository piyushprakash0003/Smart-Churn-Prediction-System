package com.retention;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class RetentionApplication {
    public static void main(String[] args) {
        SpringApplication.run(RetentionApplication.class, args);
    }
}
