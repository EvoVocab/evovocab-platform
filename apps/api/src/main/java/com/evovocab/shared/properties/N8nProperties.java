package com.evovocab.shared.properties;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.time.Duration;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.convert.DurationFormat;
import org.springframework.boot.convert.DurationStyle;
import org.springframework.validation.annotation.Validated;

@Getter
@Setter
@ConfigurationProperties(prefix = "integration.n8n")
@Validated
public class N8nProperties {

    @NotBlank(message = "N8n baseUrl must not be blank")
    @Pattern(
        regexp = "^https?://[^\\s]+$",
        message = "N8n baseUrl must be a valid URL starting with http:// or https:// and must not contain whitespace"
    )
    private String baseUrl;

    @NotBlank(message = "N8n webhookSecret must not be blank")
    private String webhookSecret;

    @NotNull(message = "N8n connectionTimeout must not be null")
    @DurationFormat(DurationStyle.SIMPLE)
    private Duration connectionTimeout;

    @NotNull(message = "N8n readTimeout must not be null")
    @DurationFormat(DurationStyle.SIMPLE)
    private Duration readTimeout;
}
