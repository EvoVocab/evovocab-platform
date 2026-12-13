package com.evovocab.auth.infrastructure.adapter.in.web.deserializers;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;
import java.io.IOException;

public class EmailDeserializer extends StdDeserializer<String> {

    public EmailDeserializer() {
        super(String.class);
    }

    @Override
    public String deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
        String value = p.getValueAsString();
        if (value == null) {
            return null;
        }
        String lowerCaseEmail = value.toLowerCase();
        String trimmed = lowerCaseEmail.trim();
        if (trimmed.isEmpty()) {
            return trimmed;
        }

        return trimmed;
    }
}
