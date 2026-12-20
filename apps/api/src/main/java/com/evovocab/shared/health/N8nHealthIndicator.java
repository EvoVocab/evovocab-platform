package com.evovocab.shared.health;

import com.evovocab.shared.properties.N8nProperties;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.actuate.health.Health;
import org.springframework.boot.actuate.health.HealthIndicator;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Slf4j
@Component("n8n")
public class N8nHealthIndicator implements HealthIndicator {

    private final RestClient healthRestClient;
    private final String baseUrl;

    public N8nHealthIndicator(N8nProperties properties) {
        this.baseUrl = properties.getBaseUrl();

        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(
            HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(3)).build()
        );
        requestFactory.setReadTimeout(Duration.ofSeconds(5));

        this.healthRestClient = RestClient.builder().baseUrl(this.baseUrl).requestFactory(requestFactory).build();
    }

    @Override
    public Health health() {
        try {
            Map<String, Object> body = healthRestClient
                .get()
                .uri("/healthz/readiness")
                .retrieve()
                .body(new ParameterizedTypeReference<>() {});

            return Health.up()
                .withDetail("baseUrl", baseUrl)
                .withDetail("response", body != null ? body : "OK")
                .build();
        } catch (Exception ex) {
            return Health.down(ex).withDetail("baseUrl", baseUrl).build();
        }
    }

    @EventListener(ApplicationReadyEvent.class)
    public void verifyConnectionOnStartup() {
        Health status = health();
        if (org.springframework.boot.actuate.health.Status.UP.equals(status.getStatus())) {
            log.info("Connected to n8n successfully at {}", baseUrl);
        } else {
            log.warn("n8n is unreachable at {} during startup: {}", baseUrl, status.getDetails());
        }
    }
}
