package com.evovocab.shared.dto.responses;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class N8nResponse<T> {

    private boolean success;
    private String finishReason;
    private T data;
    private String error;

    public boolean isCompleted() {
        return success && "STOP".equalsIgnoreCase(finishReason) && data != null;
    }
}
