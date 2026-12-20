package com.evovocab.notebook.application.service;

import com.evovocab.notebook.infrastructure.adapter.in.web.dto.NotebookLevelStatResponse;
import com.evovocab.notebook.infrastructure.adapter.in.web.dto.NotebookStatisticsResponse;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookLevelCount;
import com.evovocab.notebook.infrastructure.adapter.out.persistence.NotebookVocabBankRepository;
import com.evovocab.user.application.port.out.UserFacadePort;
import com.evovocab.user.domain.exception.UserIdentityNotFoundException;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class GetNotebookStatisticsService {

    private static final int MIN_LEVEL = 1;
    private static final int MAX_LEVEL = 5;

    private final UserFacadePort userFacade;
    private final NotebookVocabBankRepository notebookVocabBankRepository;

    @Transactional(readOnly = true)
    public NotebookStatisticsResponse getStatistics(String accountEmail) {
        UUID accountId = userFacade.findAccountIdByEmail(accountEmail).orElseThrow(UserIdentityNotFoundException::new);
        Map<Integer, Long> countsByLevel = notebookVocabBankRepository
            .countActiveEntriesByLevel(accountId)
            .stream()
            .collect(Collectors.toMap(NotebookLevelCount::getLevel, NotebookLevelCount::getCount));

        List<NotebookLevelStatResponse> levels = IntStream
            .rangeClosed(MIN_LEVEL, MAX_LEVEL) // tạo map từ 1 đến 5 1=>?
            .mapToObj((level) ->
                new NotebookLevelStatResponse(level, "Cấp " + level, countsByLevel.getOrDefault(level, 0L))
            )
            .toList();
        int totalWords = countsByLevel.values().stream().mapToInt(Long::intValue).sum();

        return new NotebookStatisticsResponse(totalWords, levels);
    }
}
