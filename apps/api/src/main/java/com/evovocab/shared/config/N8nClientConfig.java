package com.evovocab.shared.config;

import com.evovocab.shared.properties.N8nProperties;
import com.evovocab.shared.services.N8nWorkflowClient;
import java.net.http.HttpClient;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;

@Configuration
@RequiredArgsConstructor
public class N8nClientConfig {

    private final N8nProperties properties;

    @Bean
    public N8nWorkflowClient n8nWebhookClient() {
        String baseUrl = properties.getBaseUrl();
        String secret = properties.getWebhookSecret();
        Duration connectionTimeout = properties.getConnectionTimeout();
        Duration readTimeout = properties.getReadTimeout();

        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(
            HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(connectionTimeout).build()
        );
        requestFactory.setReadTimeout(readTimeout);

        RestClient restClient = RestClient.builder()
            .baseUrl(baseUrl)
            .requestFactory(requestFactory)
            .defaultHeader("X-N8N-API-KEY", secret)
            .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
            .build();

        HttpServiceProxyFactory factory = HttpServiceProxyFactory.builderFor(
            RestClientAdapter.create(restClient)
        ).build();

        return factory.createClient(N8nWorkflowClient.class);
    }
}
