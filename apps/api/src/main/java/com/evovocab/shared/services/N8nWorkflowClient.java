package com.evovocab.shared.services;

import com.evovocab.shared.dto.requests.ChatAiRequest;
import com.evovocab.shared.dto.requests.PersonalizedExampleRequest;
import com.evovocab.shared.dto.responses.ChatAiResponse;
import com.evovocab.shared.dto.responses.N8nResponse;
import com.evovocab.shared.dto.responses.PersonalizedExampleResponse;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.service.annotation.HttpExchange;
import org.springframework.web.service.annotation.PostExchange;

@HttpExchange("/webhook")
public interface N8nWorkflowClient {
    @PostExchange("/chat-with-ai")
    N8nResponse<ChatAiResponse> chatWithAi(@RequestBody ChatAiRequest request);

    @PostExchange("/personalized-example")
    N8nResponse<PersonalizedExampleResponse> generatePersonalizedExample(
        @RequestBody PersonalizedExampleRequest request
    );
}
